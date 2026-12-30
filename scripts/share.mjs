/*
 * Makes what a tip needs to be shared, from its own card:
 * - public/share/<id>.png, 1200×630, which links show. Commit it.
 * - share/<id>/post.png and post.mp4, 1080×1350, to post: before, after and where the prompt is. Not in Git.
 *
 * Usage: pnpm share <id>...   every approved tip without a picture when no id is given. Needs ffmpeg.
 *        pnpm share home      only the home page's picture: the top of the wall, without its controls.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import process from 'node:process'
import { chromium } from 'playwright'
import { build, preview, runnerImport } from 'vite'

const FPS = 30

const { module } = await runnerImport('/src/content/tips.ts', {
  configFile: false,
  logLevel: 'error',
  resolve: { alias: { '@': `${process.cwd()}/src` } },
})
const all = module.visibleTips(true)
const asked = process.argv.slice(2)
const ids =
  asked.length > 0
    ? asked
    : all
        .filter(tip => tip.approved && !existsSync(`public/share/${tip.id}.png`))
        .map(tip => tip.id)
const unknown = ids.filter(id => id !== 'home' && !all.some(tip => tip.id === id))
if (unknown.length > 0) {
  console.error(`No such tip: ${unknown.join(', ')}`)
  process.exit(1)
}
if (ids.includes('home') && ids.length > 1) {
  console.error('Make the home page’s picture on its own: pnpm share home')
  process.exit(1)
}

const outDir = 'node_modules/.share-dist'
// The home page is pictured as visitors see it.
if (!ids.includes('home')) process.env.TIPS_DRAFTS = '1'
await build({ logLevel: 'warn', build: { outDir, emptyOutDir: true } })
const server = await preview({ build: { outDir }, preview: { port: 4350 } })
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
)

const open = async (id, picture, width, height, deviceScaleFactor, before = () => {}) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor })
  await before(page)
  await page.goto(`http://localhost:4350/${id}?picture=${picture}`)
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function photograph(id) {
  const page = await open(id, true, 800, 420, 1.5)
  await page.waitForTimeout(500)
  await page.screenshot({ path: `public/share/${id}.png` })
  await page.close()
}

/** The top of the wall. What can be pressed on the page can't be in a picture, so it's left out. */
async function photographHome() {
  const page = await browser.newPage({
    viewport: { width: 800, height: 420 },
    deviceScaleFactor: 1.5,
    reducedMotion: 'reduce',
  })
  await page.goto('http://localhost:4350/')
  await page.addStyleTag({
    content: '.bar-end, .filter { visibility: hidden } .wall-head h1 { font-size: 2.5rem }',
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'public/share/home.png' })
}

/** Steps the page's clock a frame at a time, so the film is smooth however long a picture takes. */
async function film(id) {
  const out = `share/${id}`
  const frames = `${out}/frames`
  mkdirSync(frames, { recursive: true })
  const page = await open(id, 'film', 540, 675, 2, async page => {
    await page.clock.install({ time: 0 })
    // Stopped from the start, so the film begins at its beginning however long the page takes to load.
    await page.clock.pauseAt(1)
    // Without it Motion animates by the page's clock. The browser's own runs on while a picture is taken.
    await page.addInitScript(() => delete Element.prototype.animate)
  })
  await page.clock.runFor(100)
  const length = await page.locator('.film-page').getAttribute('data-length')
  await page.screenshot({ path: `${out}/post.png` })
  for (let frame = 0; frame < (length / 1000) * FPS; frame++) {
    await page.clock.runFor(frame % 3 ? 33 : 34)
    await page.evaluate(step => {
      window.seen ??= new WeakMap()
      for (const run of document.getAnimations()) {
        const next = (window.seen.get(run) ?? 0) + step
        window.seen.set(run, next)
        run.pause()
        if (next >= run.effect.getComputedTiming().endTime) run.finish()
        else run.currentTime = next
      }
    }, 1000 / FPS)
    await page.screenshot({
      path: `${frames}/${String(frame).padStart(4, '0')}.jpg`,
      type: 'jpeg',
      quality: 95,
    })
  }
  await page.close()
  execFileSync('ffmpeg', [
    ...['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${frames}/%04d.jpg`],
    ...['-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'],
    `${out}/post.mp4`,
  ])
  rmSync(frames, { recursive: true })
}

mkdirSync('public/share', { recursive: true })
// Three at a time: each film keeps a browser page and a core busy.
const left = [...ids]
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let id = left.shift(); id; id = left.shift()) {
      if (id === 'home') {
        await photographHome()
        console.log('✓ public/share/home.png')
        continue
      }
      await photograph(id)
      await film(id)
      console.log(`✓ public/share/${id}.png, share/${id}/post.png, share/${id}/post.mp4`)
    }
  })
)
await browser.close()
await server.close()
