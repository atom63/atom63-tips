/*
 * Makes what a tip needs to be shared, from its own card:
 * - public/share/<id>.png, 1200×630, which links show. Commit it.
 * - share/<id>/post.png and post.mp4, 1080×1350, to post: the problem, then the flip. Not in Git.
 *
 * Usage: pnpm share <id>...   every approved tip without a picture when no id is given. Needs ffmpeg.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import process from 'node:process'
import { chromium } from 'playwright'
import { build, preview, runnerImport } from 'vite'

const FPS = 30
/** Seconds: when the card starts to turn, how long it takes, and the end. */
const FLIP = 3.7
const TURN = 0.8
const END = 6.5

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
const unknown = ids.filter(id => !all.some(tip => tip.id === id))
if (unknown.length > 0) {
  console.error(`No such tip: ${unknown.join(', ')}`)
  process.exit(1)
}

const outDir = 'node_modules/.share-dist'
process.env.TIPS_DRAFTS = '1'
await build({ logLevel: 'warn', build: { outDir, emptyOutDir: true } })
const server = await preview({ build: { outDir }, preview: { port: 4350 } })
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
)

const open = async (id, width, height, deviceScaleFactor, before = () => {}) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor })
  await before(page)
  await page.goto(`http://localhost:4350/${id}?picture=true`)
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function photograph(id) {
  const page = await open(id, 800, 420, 1.5)
  await page.waitForTimeout(500)
  await page.screenshot({ path: `public/share/${id}.png` })
  await page.close()
}

/** Steps the page's clock a frame at a time, so the film is smooth however long a picture takes. */
async function film(id) {
  const out = `share/${id}`
  const frames = `${out}/frames`
  mkdirSync(frames, { recursive: true })
  const page = await open(id, 540, 675, 2, async page => {
    await page.clock.install({ time: 0 })
    // Motion starts its animations by the page's clock, but they run on the browser's: they'd be over at once.
    await page.addInitScript(() =>
      Object.defineProperty(Animation.prototype, 'startTime', { get: () => null, set() {} })
    )
  })
  await page.clock.runFor(100)
  await page.clock.pauseAt(1000)
  await page.screenshot({ path: `${out}/post.png` })
  for (let frame = 0; frame < END * FPS; frame++) {
    const t = Math.min(1, Math.max(0, (frame / FPS - FLIP) / TURN))
    const angle = 180 * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)
    await page.clock.runFor(frame % 3 ? 33 : 34)
    await page.evaluate(
      ([angle, step]) => {
        document.querySelector('.card').style.rotate = `y ${angle}deg`
        window.seen ??= new WeakMap()
        for (const run of document.getAnimations()) {
          const next = (window.seen.get(run) ?? 0) + step
          window.seen.set(run, next)
          run.pause()
          if (next >= run.effect.getComputedTiming().endTime) run.finish()
          else run.currentTime = next
        }
      },
      [angle, 1000 / FPS]
    )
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
for (const id of ids) {
  await Promise.all([photograph(id), film(id)])
  console.log(`✓ public/share/${id}.png, share/${id}/post.png, share/${id}/post.mp4`)
}
await browser.close()
await server.close()
