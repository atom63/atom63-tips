/*
 * Opens every page, drafts included, at phone, tablet and desktop width in light and dark. Fails when a page throws,
 * logs an error or scrolls sideways, when a control doesn't answer the pointer, or when a demo doesn't show what its
 * tip says. Screenshots go to page-shots/.
 *
 * Usage: pnpm check:pages
 */
import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import process from 'node:process'
import { chromium } from 'playwright'
import { build, preview } from 'vite'

const outDir = 'node_modules/.pages-dist'
const shots = 'page-shots'
const AT_ONCE = 6
const SIZES = [
  { name: 'phone-light', width: 390, dark: false },
  { name: 'phone-dark', width: 360, dark: true },
  { name: 'tablet-light', width: 768, dark: false },
  { name: 'desktop-light', width: 1280, dark: false },
  { name: 'desktop-dark', width: 1280, dark: true },
]

process.env.TIPS_DRAFTS = '1'
await build({ logLevel: 'warn', build: { outDir, emptyOutDir: true } })
const server = await preview({ build: { outDir }, preview: { port: 4340 } })
const origin = 'http://localhost:4340'
const browser = await chromium.launch({
  // Playwright hides scrollbars, and this looks at what they do to the page.
  ignoreDefaultArgs: ['--hide-scrollbars'],
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
})
rmSync(shots, { recursive: true, force: true })
mkdirSync(shots)

const problems = []
const expect = (ok, message) => ok || problems.push(message)

/** Whether something comes true. Waiting for it, not for a fixed time, is what a busy machine needs. */
async function until(holds, most = 5000) {
  const end = Date.now() + most
  while (!(await holds())) {
    if (Date.now() > end) return false
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  return true
}

/** Runs the checks a few at a time: with all of them at once, each new tip slows every other one down. */
async function inTurn(checks) {
  const left = [...checks]
  const next = async () => {
    for (let check = left.shift(); check; check = left.shift()) await check()
  }
  await Promise.all(Array.from({ length: AT_ONCE }, next))
}

async function open(options, name) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', error => problems.push(`${name} ${page.url()}: ${error.message}`))
  page.on('console', message => {
    // Requests a check stops itself are not the page’s errors.
    if (message.type() === 'error' && !message.text().endsWith('net::ERR_FAILED'))
      problems.push(`${name} ${page.url()}: ${message.text()}`)
  })
  return page
}

/* ---------- Every control answers the pointer ---------- */

/** The look of an element and all it holds, to compare before and under the pointer. */
const look = el =>
  [el, ...el.querySelectorAll('*')]
    .flatMap(part =>
      [null, '::before', '::after'].map(pseudo => {
        const s = getComputedStyle(part, pseudo)
        return [
          s.backgroundColor,
          s.color,
          s.borderColor,
          s.textDecorationColor,
          s.boxShadow,
          s.opacity,
          s.textDecorationLine,
        ]
      })
    )
    .join()

/**
 * What is wrong with the shape of the backplate under the pointer, if anything. A plate has the shape of the surface it
 * covers, or sits inside it with corners that follow the surface's: its radius less the gap. Edge to edge with corners
 * of its own, it looks like a second box dropped into the first. A plate far inside only needs the smaller radius.
 */
const plateFault = el => {
  const NEAR = 9
  const clear = colour => /^rgba\(.*, 0\)$|^transparent$|\/ 0\)$/.test(colour)
  const round = s => parseFloat(s.borderTopLeftRadius) || 0
  const box = el.getBoundingClientRect()
  const before = getComputedStyle(el, '::before')
  const own = getComputedStyle(el)
  let plate = null
  if (before.content !== 'none' && !clear(before.backgroundColor)) {
    const x = box.left + parseFloat(before.left)
    const y = box.top + parseFloat(before.top)
    plate = {
      left: x,
      top: y,
      right: x + parseFloat(before.width),
      bottom: y + parseFloat(before.height),
      radius: round(before),
    }
  } else if (!clear(own.backgroundColor)) {
    const { left, top, right, bottom } = box
    plate = { left, top, right, bottom, radius: round(own) }
  }
  if (!plate) return null
  let around = el.parentElement
  while (
    around &&
    (round(getComputedStyle(around)) === 0 || clear(getComputedStyle(around).backgroundColor))
  ) {
    around = around.parentElement
  }
  if (!around) return null
  const outer = around.getBoundingClientRect()
  const radius = round(getComputedStyle(around))
  const gaps = [
    plate.left - outer.left,
    plate.top - outer.top,
    outer.right - plate.right,
    outer.bottom - plate.bottom,
  ]
  const nearest = Math.min(...gaps)
  if (gaps.every(gap => Math.abs(gap) < 1.5) && Math.abs(plate.radius - radius) < 1.5) return null
  const said = `a ${plate.radius}px plate, ${Math.round(nearest)}px inside a ${radius}px surface`
  if (nearest < 2) return `${said}: it needs a gap`
  const follows = Math.max(0, radius - nearest)
  // Beside a straight edge there is no corner to follow.
  const [left, top, right, bottom] = gaps
  const cornered = Math.min(left, right) <= NEAR && Math.min(top, bottom) <= NEAR
  if (cornered && Math.abs(plate.radius - follows) > 2)
    return `${said}: its corners should be ${follows}px`
  return plate.radius > radius ? `${said}: it is rounder than what holds it` : null
}

async function checkPlate(control, name) {
  await control.hover()
  await control.page().waitForTimeout(250)
  const fault = await control.evaluate(plateFault)
  expect(!fault, `${name}: ${fault}`)
}

async function checkHover(route) {
  // Behind an open piece the list is inert.
  const page = await open({}, 'hover')
  await page.goto(origin + route, { waitUntil: 'networkidle' })
  // A demo that plays by itself changes with no pointer on it, so only the door around it counts.
  await page.addStyleTag({ content: '.mini > div { display: none }' })
  const controls = page.locator(':is(a, button, [role="radio"]):visible:not(.skip-link)')
  for (const control of await controls.all()) {
    // The chosen segment and the page you are on have nothing left to answer.
    if (
      await control.evaluate(
        el => el.closest('[inert], [data-checked], [aria-current="page"]') !== null
      )
    )
      continue
    await control.scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    await page.waitForTimeout(250)
    const before = await control.evaluate(look)
    await control.hover({ force: true })
    // It fades in, which takes longer on a busy machine.
    let after = before
    for (let wait = 0; wait < 8 && after === before; wait++) {
      await page.waitForTimeout(250)
      after = await control.evaluate(look)
    }
    if (after === before) {
      problems.push(`${route}: no hover on “${(await control.innerText()).trim().slice(0, 40)}”`)
    }
    const fault = await control.evaluate(plateFault)
    expect(!fault, `${route}: “${(await control.innerText()).trim().slice(0, 40)}” has ${fault}`)
  }
  await page.context().close()
}

/* ---------- What each demo has to show, for the tips that have a check ---------- */

// The rows behind an open tip draw the same demos, small, so each check looks inside the open one.
const DEMOS = {
  async toast(page) {
    const readout = page.locator('.opened .readout')
    const says = async text => {
      await readout.getByText(text).waitFor()
    }
    await says('2px')
    await page.getByRole('radio', { name: 'After' }).click()
    await says('0px')
    await page.getByRole('radio', { name: 'Long' }).click()
    await says('2 lines')
    // Once the first toast has left, the demo still has to measure the second.
    await page.waitForFunction(() => document.querySelectorAll('.opened .toast-demo').length === 1)
    await page.getByRole('radio', { name: 'Before' }).click()
    await says('3 lines')
  },
  async 'both-ways'(page) {
    const opacity = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('.opened .pane-view')].map(el =>
          Number(getComputedStyle(el).opacity)
        )
      )
    await page.getByRole('radio', { name: 'Slow' }).click()
    await page.getByRole('button', { name: /Mina/ }).click()
    await page.waitForTimeout(250)
    expect((await opacity()).length === 2, 'both-ways: the way in is a cut')
    await page.waitForTimeout(1500)
    expect(
      await page.evaluate(() => document.activeElement?.hasAttribute('data-back')),
      'both-ways: the focus is lost on the way in'
    )
    await page.getByRole('button', { name: 'Back' }).click()
    await page.waitForTimeout(100)
    expect((await opacity()).length === 1, 'both-ways: “One way” should cut on the way back')
    await page.getByRole('radio', { name: 'Both ways' }).click()
    await page.getByRole('button', { name: /Theo/ }).click()
    await page.waitForTimeout(1500)
    await page.getByRole('button', { name: 'Back' }).click()
    await page.waitForTimeout(200)
    expect((await opacity()).length === 2, 'both-ways: “Both ways” cuts on the way back')
  },
  async 'three-ideas'(page) {
    await page.getByRole('radio', { name: 'Three ideas' }).click()
    await page.getByText('Charger is in your bag').waitFor()
  },
  async 'hit-area'(page) {
    const box = await page.getByRole('button', { name: 'Add' }).boundingBox()
    for (const [target, says] of [
      ['32px', '1 missed'],
      ['44px', '1 hit'],
    ]) {
      await page.getByRole('radio', { name: target }).click()
      await page.waitForTimeout(500)
      await page.mouse.click(box.x - 5, box.y + 10)
      await page.locator('.opened .readout').getByText(says).waitFor()
    }
  },
  async 'readable-tint'(page) {
    const slider = page.locator('.opened .demo-slider input')
    await page.locator('.opened .readout').getByText('under 4.5').waitFor()
    await slider.focus()
    await page.keyboard.press('End')
    await page.locator('.opened .readout').getByText('Both pass').waitFor()
  },
  async 'one-surface'(page) {
    await page.getByRole('radio', { name: 'One surface' }).click()
    const button = page.getByRole('button', { name: 'Display' })
    await button.click()
    await page.waitForTimeout(500)
    expect(
      (await page.locator('.opened .surface-body').count()) === 0,
      'one-surface: doesn’t close'
    )
    await button.click()
    await page.waitForTimeout(600)
    const height = await page.locator('.opened .surface').evaluate(el => el.offsetHeight)
    expect(height === 178, `one-surface: opens to ${height}px`)
    await checkPlate(button, 'one-surface, open')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)
    expect(
      (await page.locator('.opened .surface-body').count()) === 0,
      'one-surface: Escape doesn’t close it'
    )
  },
  async 'nested-corners'(page) {
    const measure = () =>
      page.locator('.opened .nest').evaluate(el => {
        const { borderRadius, padding } = getComputedStyle(el)
        return [borderRadius, padding, getComputedStyle(el.children[0]).borderRadius].map(
          parseFloat
        )
      })
    await page.getByRole('radio', { name: 'Less the gap' }).click()
    await until(async () => {
      const [outer, gap, inner] = await measure()
      return inner === outer - gap
    })
    const [outer, gap, inner] = await measure()
    expect(inner === outer - gap, `nested-corners: ${outer} - ${gap} came to ${inner}`)
  },
  async 'every-hover'(page) {
    const row = page.locator('.opened .press-row')
    const fill = () => row.evaluate(el => getComputedStyle(el).backgroundColor)
    const rest = await fill()
    await row.hover()
    await page.waitForTimeout(300)
    expect((await fill()) === rest, 'every-hover: the row left alone answers')
    await page.getByRole('radio', { name: 'Asked for' }).click()
    await row.hover()
    expect(await until(async () => (await fill()) !== rest), 'every-hover: the row doesn’t answer')
  },
  async 'copy-answer'(page) {
    const copy = page.getByRole('button', { name: 'Copy the link' })
    await copy.click()
    await page.getByText('It copied. Could you tell?').waitFor()
    await page.getByRole('radio', { name: 'Answered' }).click()
    await copy.click()
    await page.locator('.opened .copy-toast').waitFor()
    await page.locator('.opened .copy-toast').waitFor({ state: 'detached' })
  },
  async 'second-mode'(page) {
    const contrast = async () =>
      Number.parseFloat(await page.locator('.opened .measured').innerText())
    await page.getByRole('radio', { name: 'Dark' }).click()
    expect(await until(async () => (await contrast()) < 1.5), 'second-mode: the lines show on dark')
    await page.getByRole('radio', { name: 'Coffee' }).click()
    expect(
      await until(async () => (await contrast()) > 7),
      'second-mode: the lines don’t show on coffee'
    )
  },
  async 'shape-not-texture'(page) {
    await page.getByRole('radio', { name: 'Shape' }).click()
    // It fades out, which takes longer on a busy machine.
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.opened .ticket-grain')).opacity === '0'
    )
  },
  async 'link-preview'(page) {
    const card = page.locator('.opened .link-card')
    await page.getByRole('link', { name: 'becoming a design engineer' }).hover()
    await page.waitForTimeout(500)
    expect((await card.count()) === 0, 'link-preview: a plain link opens it')
    await page.getByRole('radio', { name: 'Preview' }).click()
    await page.getByRole('button', { name: 'Point at it' }).click()
    await card.waitFor()
    await card.waitFor({ state: 'detached' })
  },
  async 'floating-scrollbar'(page) {
    const price = page.locator('.opened .spend-area b').first()
    const right = () => price.evaluate(el => el.getBoundingClientRect().right)
    const before = await right()
    await page.getByRole('radio', { name: '9 rows' }).click()
    expect(
      await until(async () => (await right()) < before),
      'floating-scrollbar: a track takes no width'
    )
    await page.getByRole('radio', { name: 'Floats' }).click()
    expect(
      await until(async () => (await right()) === before),
      'floating-scrollbar: a floating bar moves the amounts'
    )
  },
  async 'pick-by-number'(page) {
    await page.getByRole('radio', { name: 'Show a board' }).click()
    await page.getByRole('button', { name: '5, Crayon' }).click()
    await page.locator('.opened .readout').getByText('My whole reply: 5').waitFor()
  },
  async outlines(page) {
    await page.getByRole('radio', { name: 'outline' }).click()
    await page.waitForTimeout(400)
    await page.locator('.opened .readout').getByText('0px', { exact: true }).waitFor()
    await page.getByRole('radio', { name: 'border' }).click()
    const grew = async () =>
      Number.parseInt(await page.locator('.opened .measured').innerText(), 10)
    expect(await until(async () => (await grew()) > 0), 'outlines: a border doesn’t move anything')
  },
}

async function checkDemo(id) {
  // A click may copy in a real browser. The headless one refuses unless it's told.
  const page = await open({ permissions: ['clipboard-write'] }, id)
  await page.goto(`${origin}/${id}`, { waitUntil: 'networkidle' })
  try {
    await DEMOS[id](page)
  } catch (error) {
    problems.push(`${id}: ${error.message.split('\n')[0]}`)
  }
  await page.context().close()
}

const ids = readdirSync('src/tips').map(file => file.replace('.tsx', ''))
const work = readdirSync('src/explore').map(file => file.replace('.ts', ''))
const fields = ['motion', 'product', 'agents', 'tools']
const pages = ['/', ...fields.map(id => `/${id}`), '/skills']
const count = ids.length + work.length

/* ---------- Every page at every size ---------- */

await Promise.all(
  SIZES.map(async ({ name, width, dark }) => {
    const page = await open(
      {
        viewport: { width, height: 900 },
        colorScheme: dark ? 'dark' : 'light',
        reducedMotion: 'reduce',
      },
      name
    )
    const links = [...ids, ...work].map(id => `/${id}`)
    const listed = []
    for (const route of [...pages, ...links, '/no-such-page']) {
      await page.goto(origin + route, { waitUntil: 'networkidle' })
      if (pages.includes(route)) {
        const rows = page.locator('.row[data-tip]')
        listed.push(...(await rows.evaluateAll(all => all.map(row => row.dataset.tip))))
        // What kind of piece a row is only says something in a list that holds more than one.
        const forms = await rows.locator('.row-form').allTextContents()
        expect(
          forms.length === 0 || new Set(forms).size > 1,
          `${name} ${route}: every row says ${forms[0]}`
        )
      }
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      )
      expect(over <= 0, `${name} ${route}: scrolls ${over}px sideways`)
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('.opened, .opened .side, .door, .row-words')]
          .filter(el => el.scrollWidth > el.clientWidth)
          .map(el => el.className)
      )
      expect(cut.length === 0, `${name} ${route}: content wider than ${cut.join(', ')}`)
      const titles = await page.locator('.opened h2:visible').count()
      expect(titles === (links.includes(route) ? 1 : 0), `${name} ${route}: ${titles} titles`)
      const file = route === '/' ? 'home' : route.slice(1)
      // Bring in what loads only near the screen, so the picture has it.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      await page.waitForLoadState('networkidle')
      await page.waitForTimeout(200)
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({
        path: `${shots}/${file}-${name}.png`,
        fullPage: pages.includes(route),
      })
    }
    expect(
      listed.sort().join() === [...ids, ...work].sort().join(),
      `${name}: not every piece is in one list: ${listed.join(', ')}`
    )
    await page.context().close()
  })
)

/* ---------- Scrollbars lie over the page ---------- */

/** What scrolls and gives a strip of its width to its scrollbar. */
const strips = page =>
  page.evaluate(() => {
    const root = document.documentElement
    const all = [...document.querySelectorAll('body *')].filter(el => {
      const { overflowY, borderInlineStartWidth, borderInlineEndWidth } = getComputedStyle(el)
      const borders =
        Number.parseFloat(borderInlineStartWidth) + Number.parseFloat(borderInlineEndWidth)
      return /auto|scroll/.test(overflowY) && el.offsetWidth - el.clientWidth > borders
    })
    return [...(innerWidth > root.clientWidth ? ['the page'] : []), ...all.map(el => el.className)]
  })

async function checkTheme() {
  const page = await open({ colorScheme: 'light' }, 'theme')
  const isDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'))
  const press = name => page.getByRole('button', { name }).click()
  // The theme at the first paint, before the app has run.
  await page.addInitScript(() => {
    new MutationObserver((_, watch) => {
      if (!document.body) return
      window.firstTheme = document.documentElement.className
      watch.disconnect()
    }).observe(document, { childList: true, subtree: true })
  })
  await page.goto(origin, { waitUntil: 'networkidle' })
  expect(!(await isDark()), 'the theme doesn’t follow a light system')
  await press('Switch to dark mode')
  expect(await until(isDark), 'the toggle doesn’t turn the page dark')
  await page.reload({ waitUntil: 'networkidle' })
  expect(
    (await page.evaluate(() => window.firstTheme)) === 'dark',
    'a picked theme isn’t there at the first paint'
  )
  await page.getByRole('button', { name: 'Switch to light mode' }).waitFor()
  await press('Switch to light mode')
  expect(await until(async () => !(await isDark())), 'the toggle doesn’t turn the page light')
  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await until(isDark), 'back on the system’s theme, the page doesn’t follow it')
  await page.context().close()
}

async function checkScrollbars() {
  // Short, so that the page, the tip and its prompt all scroll.
  const page = await open({ viewport: { width: 1280, height: 480 } }, 'scrollbars')
  await page.goto(`${origin}/product`, { waitUntil: 'networkidle' })
  const bar = () =>
    page.locator('.page-scrollbar').evaluate(el => Number(getComputedStyle(el).opacity))
  const title = () => page.locator('h1').evaluate(el => el.getBoundingClientRect().x)
  const before = await title()
  expect((await strips(page)).length === 0, `a scrollbar takes width: ${await strips(page)}`)
  expect((await bar()) === 0, 'the page’s scrollbar shows at rest')
  await page.mouse.move(600, 300)
  await page.mouse.wheel(0, 120)
  // It fades in, which takes longer on a busy machine, and goes a second after the last scroll.
  const shown = await page
    .waitForFunction(
      () => getComputedStyle(document.querySelector('.page-scrollbar')).opacity === '1',
      null,
      { timeout: 2000 }
    )
    .then(() => true)
    .catch(() => false)
  expect(shown, 'the page’s scrollbar doesn’t show while it scrolls')
  await page.waitForTimeout(1300)
  expect((await bar()) === 0, 'the page’s scrollbar stays after scrolling')
  await page.mouse.move(1276, 300)
  await page.waitForTimeout(400)
  expect((await bar()) === 1, 'the page’s scrollbar doesn’t show under the pointer')
  const thumb = await page.locator('.page-scrollbar > div').boundingBox()
  await page.mouse.move(1274, thumb.y + thumb.height / 2)
  await page.mouse.down()
  await page.mouse.move(1274, 479, { steps: 4 })
  await page.mouse.up()
  const left = await page.evaluate(
    () => document.documentElement.scrollHeight - innerHeight - scrollY
  )
  expect(left < 2, `dragging the scrollbar to the end leaves ${left}px`)

  await page.locator('.row').last().click()
  await page.waitForTimeout(700)
  expect((await strips(page)).length === 0, `a scrollbar takes width: ${await strips(page)}`)
  expect((await title()) === before, 'opening a tip moves the page sideways')
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    const out = await page.evaluate(
      () => !document.activeElement.closest('.opened') && document.activeElement !== document.body
    )
    if (out) problems.push('Tab leaves an open tip for the page behind it')
  }
  await page.keyboard.press('Escape')
  await page.waitForTimeout(700)
  expect((await title()) === before, 'closing a tip moves the page sideways')
  await page.context().close()
}

/* ---------- The way through the site ---------- */

async function checkWay() {
  const page = await open({ permissions: ['clipboard-read', 'clipboard-write'] }, 'way')
  await page.goto(origin, { waitUntil: 'networkidle' })
  const opened = page.locator('.opened')
  const address = () => new URL(page.url()).pathname
  const isOn = name =>
    page.getByRole('heading', { level: 1, name: new RegExp(`^${name}: `) }).waitFor()

  // In by a door, out by Back, and from one field to the next, each time from the top.
  await page.locator('.door').last().scrollIntoViewIfNeeded()
  await page.locator('.door', { hasText: 'Motion' }).click()
  await isOn('Motion')
  expect(address() === '/motion', `the door of Motion leads to ${address()}`)
  expect(
    await until(async () => (await page.evaluate(() => scrollY)) === 0),
    'a field opens scrolled'
  )
  await page.goBack()
  await page.locator('.door').first().waitFor()
  await page.goForward()
  await isOn('Motion')
  await page.getByRole('navigation').getByRole('link', { name: 'Product' }).click()
  await isOn('Product')
  expect(address() === '/product', `Product leads to ${address()}`)
  expect(
    await until(() => page.evaluate(() => document.activeElement?.id === 'main')),
    'the focus isn’t on the title of a new page'
  )
  await page.waitForTimeout(600)

  // On before the last transition has run. An error on the page is a problem by itself.
  await page.evaluate(async () => {
    for (const name of ['Agents', 'Motion', 'Agents', 'Product']) {
      const tabs = [...document.querySelectorAll('.tab')]
      tabs.find(tab => tab.textContent === name).click()
      await new Promise(resolve => setTimeout(resolve))
    }
  })
  await isOn('Product')
  await page.waitForTimeout(600)

  // With the pointer, which doesn't reach what is in a snapshot: the tabs stay live, and their words out of the transition.
  // Not Agents, whose page is too short to scroll.
  await page.evaluate(() => scrollTo(0, 30))
  for (const name of ['Motion', 'Tools', 'Product']) {
    const { x, y, width, height } = await page.locator('.tab', { hasText: name }).boundingBox()
    await page.mouse.click(x + width / 2, y + height / 2)
    expect(await until(() => address() === `/${name.toLowerCase()}`), `a press on ${name} is lost`)
    expect(
      await page.evaluate(async () => {
        // From here it runs. Before, the browser takes its snapshots, and nothing can be pressed for a frame or two.
        await document.activeViewTransition?.ready.catch(() => undefined)
        return [...document.querySelectorAll('.tab')].every(tab => {
          const { x, y, width, height } = tab.getBoundingClientRect()
          return tab.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        })
      }),
      `the tabs can’t be pressed while ${name} comes in`
    )
    expect((await page.locator('.tab-plate').count()) === 1, 'more than one tab has a plate')
    expect((await page.evaluate(() => scrollY)) === 30, `pressing ${name} moves the page`)
  }
  await isOn('Product')
  expect(address() === '/product', `pressing tabs quickly leads to ${address()}`)
  await page.waitForTimeout(600)

  // From the end of the list, to see that it stays where it was.
  const tile = page.locator('.row').last()
  await tile.scrollIntoViewIfNeeded()
  const scrolled = await page.evaluate(() => scrollY)
  const id = await tile.getAttribute('data-tip')
  const isBack = async how => {
    await opened.waitFor({ state: 'detached' })
    expect(address() === '/product', `${how}: the address is still ${address()}`)
    expect((await page.evaluate(() => scrollY)) === scrolled, `${how}: the list moved`)
    expect(
      (await page.evaluate(() => document.activeElement?.getAttribute('data-tip'))) === id,
      `${how}: the focus isn’t back on the row`
    )
  }
  const press = async () => {
    await tile.click()
    await opened.waitFor()
    await page.waitForTimeout(600)
    expect(address() === `/${id}`, `a tip opens at ${address()}`)
  }
  await press()
  await page.getByRole('button', { name: 'Close' }).click()
  await isBack('Close')
  await press()
  await page.keyboard.press('Escape')
  await isBack('Escape')
  await press()
  await page.mouse.click(4, 450)
  await isBack('a press beside the tip')
  await press()
  await page.goBack()
  await isBack('the browser’s Back')
  await press()

  const copied = () => page.evaluate(() => navigator.clipboard.readText())
  await opened.getByRole('button', { name: 'Copy link' }).click()
  await page.getByText('Link copied').first().waitFor()
  expect((await copied()) === `https://tips.atom63.io/${id}`, 'the link copies wrong')
  await opened.getByRole('button', { name: 'Copy prompt' }).click()
  await opened.getByText('Want the next one?').waitFor()
  expect(
    (await copied()) === (await opened.locator('pre').textContent()),
    'the prompt copies wrong'
  )
  for (let count = 0; count < 20; count++) {
    await page.keyboard.press('Tab')
    const out = await page.evaluate(() => document.activeElement?.closest('[inert]') !== null)
    if (out) problems.push('the keyboard reaches the list behind an open tip')
  }
  await page.context().close()
}

/* ---------- A new deploy ---------- */

async function checkUpdate() {
  const page = await open({ viewport: { width: 390, height: 844 } }, 'update')
  let live = null
  await page.route('**/build-manifest.json*', route =>
    live ? route.fulfill({ json: { buildId: live } }) : route.continue()
  )
  const offer = page.locator('[data-sonner-toast]', { hasText: 'A new version is available' })
  const checked = () => page.waitForResponse('**/build-manifest.json*')
  await Promise.all([checked(), page.goto(origin)])
  await page.waitForTimeout(500)
  expect((await offer.count()) === 0, 'update: offered with no new deploy')

  live = 'a-newer-one'
  await Promise.all([checked(), page.reload()])
  await offer.waitFor()
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${shots}/update-phone-light.png` })
  await page.getByRole('button', { name: 'Close toast' }).focus()
  await page.keyboard.press('Enter')
  await offer.waitFor({ state: 'detached' })

  // Closed is an answer to that deploy, not to the next one.
  const back = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await Promise.all([checked(), back()])
  await page.waitForTimeout(500)
  expect((await offer.count()) === 0, 'update: the deploy it was closed on is offered again')
  live = 'the-one-after'
  await Promise.all([checked(), back()])
  await offer.waitFor()
  live = null
  const loaded = page.waitForEvent('load')
  await page.getByRole('button', { name: 'Refresh' }).click()
  await loaded
  expect((await offer.count()) === 0, 'update: still offered after the refresh')
  await page.context().close()
}

/* ---------- With reduced motion nothing plays by itself ---------- */

async function checkCalm() {
  const page = await open({ reducedMotion: 'reduce' }, 'calm')
  await page.goto(origin, { waitUntil: 'networkidle' })
  const still = () => page.locator('[data-ground] > .mini').first().innerHTML()
  const before = await still()
  await page.waitForTimeout(2600)
  expect(before === (await still()), 'with reduced motion a demo still plays by itself')
  await page.context().close()
}

/* ---------- Explore: films that play only where they are seen ---------- */

async function checkFilms() {
  const page = await open({ viewport: { width: 390, height: 844 } }, 'films')
  const films = () =>
    page.locator('video').evaluateAll(all =>
      all.map(video => {
        const { top, bottom } = video.getBoundingClientRect()
        return { plays: !video.paused, seen: top < innerHeight && bottom > 0 }
      })
    )
  await page.goto(origin, { waitUntil: 'networkidle' })
  await page.locator('.door video').first().scrollIntoViewIfNeeded()
  const right = all => all.some(film => film.seen) && all.every(film => film.plays === film.seen)
  await until(async () => right(await films()))
  const all = await films()
  expect(
    right(all),
    `films: the ones that play aren’t the ones on the screen: ${JSON.stringify(all)}`
  )

  await page.goto(`${origin}/motion`, { waitUntil: 'networkidle' })
  await page.locator('[data-tip="cuts-that-melt"]').click()
  const playing = async () => (await films()).filter(film => film.plays).length
  await page.locator('.opened').waitFor()
  await page.waitForTimeout(800)
  expect(await until(async () => (await playing()) === 1), 'films: only the open one should play')
  await page.getByRole('radio', { name: 'Heat' }).click()
  const source = () => page.locator('.opened video').last().getAttribute('src')
  await until(async () => (await source())?.endsWith('-heat.mp4'))
  expect((await source())?.endsWith('-heat.mp4'), `films: Heat shows ${await source()}`)
  // The film before it leaves first.
  await until(async () => (await page.locator('.opened video').count()) === 1)
  await page.getByRole('button', { name: 'Pause' }).click()
  expect(await until(async () => (await playing()) === 0), 'films: Pause doesn’t stop it')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload({ waitUntil: 'networkidle' })
  expect((await playing()) === 0, 'films: one plays by itself with reduced motion')
  await page.getByRole('button', { name: 'Play' }).click()
  expect(await until(async () => (await playing()) === 1), 'films: Play doesn’t start it')
  await page.context().close()
}

/** On a slow connection a door shows a blur of its picture, and says so, until the picture is there. */
async function checkLoading() {
  const page = await open({ viewport: { width: 390, height: 844 } }, 'loading')
  let arrive
  const slow = new Promise(resolve => {
    arrive = resolve
  })
  await page.route('**/explore/*', async route => {
    await slow
    await route.continue().catch(() => undefined)
  })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  const film = page.locator('.film').first()
  await film.waitFor()
  const blur = await film.locator('.film-blur').evaluate(el => el.naturalWidth)
  expect(blur > 0, 'loading: a picture on its way has no blur')
  expect(
    (await film.getAttribute('data-waiting')) !== null,
    'loading: a picture on its way isn’t shown as one'
  )
  arrive()
  await film.locator('img[data-ready]:not(.film-blur)').waitFor()
  expect(
    await until(async () => (await film.getAttribute('data-waiting')) === null),
    'loading: it still waits with the picture there'
  )
  await page.context().close()
}

/* ---------- The transitions, a catalog with a sheet for each ---------- */

async function checkCatalog() {
  for (const { name, width, dark } of SIZES) {
    const page = await open({ viewport: { width, height: 900 } }, `catalog ${name}`)
    page.on('response', answer => {
      if (answer.status() >= 400) problems.push(`catalog: ${answer.status()} ${answer.url()}`)
    })
    await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light' })
    const sideways = async where => {
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(over <= 0, `catalog ${name}: ${where} scrolls ${over}px sideways`)
    }
    await page.goto(`${origin}/motion`, { waitUntil: 'networkidle' })
    await page.locator('[data-tip="transitions"]').click()
    await page.waitForURL('**/play/transitions')
    await page.locator('.plate').first().waitFor()
    expect((await page.locator('.plate').count()) === 17, `catalog ${name}: not all 17 are there`)
    await sideways('the list')
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${shots}/catalog-${name}.png`, fullPage: true })

    // The last one is far down: going back returns to it, and not to the top.
    await page.locator('#plate-loop').click()
    await page.waitForURL('**/play/transitions#loop')
    const playing = () =>
      page.locator('.screen video').evaluateAll(all => all.some(v => v.readyState > 1 && !v.paused))
    expect(await until(playing), `catalog ${name}: a film doesn’t play`)
    await sideways('a sheet')
    expect(
      await until(() => page.evaluate(() => scrollY === 0)),
      `catalog ${name}: a sheet doesn’t open at its top`
    )
    await page.getByRole('button', { name: 'Next', exact: true }).click()
    await page.waitForURL('**/play/transitions#speed')
    await page.screenshot({ path: `${shots}/catalog-sheet-${name}.png`, fullPage: true })
    await page.goBack()
    await page.locator('#plate-speed:focus').waitFor()

    await page.locator('#plate-match').click()
    await page.getByRole('button', { name: 'Look closer' }).click()
    await page.getByRole('button', { name: 'Compare' }).click()
    await page.locator('.picker button').first().click()
    await page.locator('.versus').waitFor()
    expect((await page.locator('.reel').count()) === 2, `catalog ${name}: no two films to compare`)
    await sideways('a comparison')
    await page.getByRole('button', { name: 'All 17' }).click()
    await page.locator('.plate').first().waitFor()
    await page.context().close()
  }
  // An address that was shared before this was a catalog still opens its way.
  const page = await open({}, 'catalog address')
  await page.goto(`${origin}/play/transitions#sound`)
  await page.getByRole('heading', { name: 'Sound first' }).waitFor()
  // Sound turned on for one sheet doesn’t go on to the next.
  await page.getByRole('button', { name: 'Hear it' }).click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('heading', { name: 'Rewind' }).waitFor()
  expect(
    await until(() =>
      page.locator('.screen video').evaluateAll(all => all.length === 1 && all[0].muted)
    ),
    'catalog: the next sheet plays aloud'
  )
  await page.context().close()
}

/** Without a pointer the plate in the middle plays, one at a time, and none for who asked for less motion. */
async function checkCatalogCenter() {
  const touch = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
  const playing = page =>
    page
      .locator('.plate')
      .evaluateAll(all =>
        all
          .filter(one => [...one.querySelectorAll('video')].some(v => !v.paused))
          .map(one => one.id)
      )
  const page = await open(touch, 'catalog center')
  await page.goto(`${origin}/play/transitions`)
  for (const id of ['plate-take', 'plate-hard', 'plate-take']) {
    await page.locator(`#${id}`).evaluate(el => el.scrollIntoView({ block: 'center' }))
    expect(
      await until(async () => (await playing(page)).join() === id),
      `catalog: ${id} in the middle doesn’t play alone: ${(await playing(page)).join()}`
    )
  }
  expect(
    await until(async () => (await playing(page)).join() === 'plate-reveal', 8000),
    'catalog: its neighbour doesn’t play after it'
  )
  await page.context().close()
  const calm = await open({ ...touch, reducedMotion: 'reduce' }, 'catalog calm')
  await calm.goto(`${origin}/play/transitions`)
  await calm.locator('.plate').first().waitFor()
  await calm.waitForTimeout(900)
  expect((await playing(calm)).length === 0, 'catalog: a plate plays with reduced motion')
  await calm.context().close()
}

/** A picture or a film on its way is shown as one, and nothing waits once it is here. */
async function checkCatalogLoading() {
  const page = await open({ viewport: { width: 390, height: 844 } }, 'catalog loading')
  let arrive
  const slow = new Promise(resolve => {
    arrive = resolve
  })
  await page.route(/play\/transitions\/.*\.(jpg|mp4)$/, async route => {
    await slow
    await route.continue().catch(() => undefined)
  })
  await page.goto(`${origin}/play/transitions`, { waitUntil: 'domcontentloaded' })
  await page.locator('.splice[data-waiting]').first().waitFor()
  const blur = await page
    .locator('.splice i')
    .first()
    .evaluate(el => getComputedStyle(el).backgroundImage)
  expect(blur.startsWith('url("data:'), 'catalog: a plate on its way has no blur')
  await page.locator('#plate-match').click()
  await page.locator('.film[data-waiting]').waitFor()
  await page.locator('.strip[data-waiting]').waitFor()
  await page.locator('.on-its-way').waitFor()
  arrive()
  await page.locator('.film video[data-ready]').waitFor()
  expect(
    await until(async () => (await page.locator('[data-waiting], .on-its-way').count()) === 0),
    'catalog: something still waits with its film there'
  )
  await page.context().close()
}

/** The page's own code late or missing, and each film that fails says so for itself. */
async function checkCatalogLate() {
  const page = await open({ viewport: { width: 390, height: 844 } }, 'catalog late')
  let arrive
  const slow = new Promise(resolve => {
    arrive = resolve
  })
  await page.goto(`${origin}/motion`, { waitUntil: 'networkidle' })
  await page.route(/assets\/play.*\.js$/, async route => {
    await slow
    await route.continue().catch(() => undefined)
  })
  const top = () => page.locator('h1').evaluate(el => Math.round(el.getBoundingClientRect().top))
  await page.locator('[data-tip="transitions"]').click()
  await page.locator('.coming').waitFor()
  await page.waitForTimeout(400)
  const before = await top()
  arrive()
  await page.locator('.plate').first().waitFor()
  expect(
    await until(async () => (await top()) === before),
    `catalog: its title moves from ${before} to ${await top()} when its code is here`
  )

  let down = true
  await page.route(/way-.*\.mp4$/, route => (down ? route.abort() : route.continue()))
  await page.locator('#plate-loop').click()
  await page.locator('.failed').waitFor()
  await page.getByRole('button', { name: 'Look closer' }).click()
  await page.getByRole('button', { name: 'Compare' }).click()
  await page.locator('.picker button').nth(9).click()
  const failed = async () => await page.locator('.failed').count()
  expect(
    await until(async () => (await failed()) === 2),
    'catalog: two films fail, and not both say so'
  )
  await page.getByRole('button', { name: 'All 17' }).click()
  await page.getByText('Why cut at the fastest point').click()
  await page.locator('.why-film').scrollIntoViewIfNeeded()
  await page.locator('.why-film .failed').waitFor()
  down = false
  await page.locator('.why-film button').click()
  expect(
    await until(() => page.locator('.why video').evaluate(v => v.readyState > 1 && !v.paused)),
    'catalog: the film under Why doesn’t come back'
  )
  await page.context().close()
}

/** On a phone the film stays in sight, and one that doesn’t load says so and can be asked for again. */
async function checkCatalogPhone() {
  const page = await open({ viewport: { width: 390, height: 664 } }, 'catalog phone')
  const inSight = () =>
    page.locator('.reels').evaluate(box => {
      const { top, bottom } = box.getBoundingClientRect()
      return top >= 0 && bottom <= innerHeight
    })
  let down = true
  await page.route(/way-click\.mp4$/, route => (down ? route.abort() : route.continue()))
  await page.goto(`${origin}/play/transitions#click`)
  await page.getByText('The film did not load').waitFor()
  down = false
  await page.locator('.screen').click()
  expect(
    await until(() =>
      page.locator('.screen video').evaluateAll(all => all.some(v => v.readyState > 1 && !v.paused))
    ),
    'catalog: a film that failed doesn’t come back'
  )
  await page.locator('button.step').last().click()
  expect(await until(inSight), 'catalog: a pressed step plays a film out of sight')
  await page.getByRole('button', { name: 'Look closer' }).click()
  await page.getByRole('button', { name: 'Compare' }).click()
  await page.locator('.picker button').nth(12).click()
  expect(await until(inSight), 'catalog: picking changes a film out of sight')
  await page.getByRole('button', { name: 'Compare' }).click()
  await page.getByRole('heading', { name: 'Click and push' }).waitFor()
  await page.context().close()
}

/* ---------- With and without the skills ---------- */

/** The page stays where it was while its frames load, a play leaves the focus alone, and shows the widths it names. */
async function checkComparison() {
  const page = await open({}, 'skills')
  await page.goto(`${origin}/tools`, { waitUntil: 'networkidle' })
  await page.getByRole('link', { name: 'See what they change' }).click()
  await page.waitForURL(`${origin}/skills`)
  await page.waitForLoadState('networkidle')
  const at = await page.evaluate(() => scrollY)
  expect(at === 0, `skills: it opens ${at}px down the page`)
  // At rest the two sides of an example are as tall as each other and say the same, so that one thing differs.
  for (const example of await page.locator('.example').all()) {
    await example.scrollIntoViewIfNeeded()
    const sides = () =>
      example.locator('iframe').evaluateAll(frames =>
        frames.map(frame => {
          const shown = frame.contentDocument?.querySelector('[data-shown]')
          return shown ? `${shown.innerText} ${shown.offsetHeight}` : ''
        })
      )
    const same = async () => {
      const [one, other] = await sides()
      return Boolean(one) && one === other
    }
    expect(await until(same), `skills: the sides differ at rest: ${(await sides()).join(' / ')}`)
  }
  const part = page.locator('.parts > li', { hasText: 'The label changes' })
  const play = part.getByRole('button', { name: /^Play both/ })
  await play.scrollIntoViewIfNeeded()
  // Once by itself, and then again on a press.
  await page.waitForTimeout(3500)
  await play.press('Enter')
  const widths = [new Set(), new Set()]
  for (const end = Date.now() + 3200; Date.now() < end; await page.waitForTimeout(30)) {
    const now = await part.locator('iframe').evaluateAll(frames =>
      frames.map(frame => {
        const button = frame.contentDocument?.querySelector('#p3 button')
        return button ? Math.round(button.getBoundingClientRect().width) : 0
      })
    )
    now.forEach((width, side) => width && widths[side].add(width))
  }
  expect([...widths[0]].join() === '62,90', `skills: without, it is ${[...widths[0]].join()} wide`)
  expect([...widths[1]].join() === '160', `skills: with, it is ${[...widths[1]].join()} wide`)
  expect(
    await play.evaluate(el => el === document.activeElement),
    'skills: a play takes the focus away'
  )
  await page.getByRole('button', { name: 'Read the report' }).first().click()
  expect(
    await until(() => page.getByRole('region', { name: 'Report without' }).isVisible()),
    'skills: the report doesn’t open'
  )
  await page.context().close()
}

// Alone, because the bar shows for less than a second and a busy machine can miss it.
await checkScrollbars()
await inTurn([
  checkFilms,
  checkLoading,
  checkComparison,
  checkCatalog,
  checkCatalogCenter,
  checkCatalogLoading,
  checkCatalogLate,
  checkCatalogPhone,
  checkUpdate,
  checkWay,
  checkCalm,
  checkTheme,
  ...[...pages, '/play/transitions', '/play/transitions#click'].map(
    route => () => checkHover(route)
  ),
  ...Object.keys(DEMOS).map(id => () => checkDemo(id)),
  ...[...ids, ...work].map(id => () => checkHover(`/${id}`)),
])

await browser.close()
await server.close()
if (problems.length > 0) {
  console.error(problems.map(problem => `✗ ${problem}`).join('\n'))
  process.exit(1)
}
console.log(
  `✓ ${count + pages.length + 1} pages at ${SIZES.length} sizes. Screenshots are in ${shots}/.`
)
