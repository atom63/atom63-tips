# What moves when things come late

On a fast machine with everything in the cache nothing jumps. Test it as a stranger gets it: cache off, slow network, on a phone's width and a desktop's.

```js
// Playwright, Chromium. `url` is the page. Run it twice: wide = false, then true.
const context = await browser.newContext(wide ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      window.__shifts.push({
        at: Math.round(e.startTime), score: +e.value.toFixed(4), afterInput: e.hadRecentInput,
        what: e.sources.map((s) => [s.node?.id || s.node?.className || s.node?.nodeName, Math.round(s.previousRect.y), Math.round(s.currentRect.y)]),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 560, downloadThroughput: 180000, uploadThroughput: 84000 });
await page.goto(url, { waitUntil: 'load' });
await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {}); // some pages are never idle
await page.waitForTimeout(3000); // what comes last
console.log(JSON.stringify(await page.evaluate(() => window.__shifts), null, 1));
```

- **Then use the page** and read the list again: leave a wrong field, copy, save, filter. Load it once more with `waitUntil: 'commit'` and press things while the rest
  still comes in. Those shifts make people press the wrong thing. `afterInput` is true for half a second
  after a press, so an entry with it may be what the person asked for (a section they opened) or a label that pushes its neighbour. Look which.
- **Look too.** It doesn't see movement made with `transform`, things inside another site's frame, what is off the screen, or something that changes its own size and pushes nothing. Record a video and watch it once.
- **Something that can be pressed and moves comes first.** People press the wrong thing.
- **Fix the cause,** which is rarely the thing that moved: [still.md](../../ui-interaction/references/still.md) in `ui-interaction`.
- Run it again the same way and compare.

## Does the frame stand still?

The list above leaves out a button that gets wider in place, and doesn't say what moved first. This one follows the frame itself, every drawn frame, and prints each change with its time. The first time is when it started; the cause is what changed size above or beside it at that moment. Add it beside the other `addInitScript`.

```js
await page.addInitScript(() => {
  window.__frame = [];
  const last = new Map();
  const name = (el) => el.tagName.toLowerCase() + (el.id && `#${el.id}`) + (el.classList[0] ? `.${el.classList[0]}` : '');
  const say = (el, was, now) => window.__frame.push([Math.round(performance.now()), name(el), was, now].join(' | '));
  (function look() {
    const begun = last.size > 0;
    for (const el of document.querySelectorAll('body > *, header *, nav *, aside *, main, h1, th, [role=tab], a, button, input')) {
      const r = el.getBoundingClientRect();
      const now = [r.x + scrollX, r.y + scrollY, r.width, r.height].map(Math.round).join(' ');
      const frame = el.matches('body > *, header *, nav *, aside *, h1, th, [role=tab]');
      if (last.has(el) ? last.get(el) !== now : begun && frame) say(el, last.get(el) ?? 'not there', now);
      last.set(el, now);
    }
    for (const [el, was] of last) if (!el.isConnected) { say(el, was, 'gone'); last.delete(el); }
    requestAnimationFrame(look);
  })();
});
// after the page has settled:
console.log((await page.evaluate(() => window.__frame)).join('\n'));
```

- Each line is time, element, and x, y, width, height before and after. `main` may grow with its content. The bar, the menu, the title, the tabs and the column headings print nothing.
- Read it before you scroll: a sticky bar then counts as moved.
- Run it signed in, with the sidebar folded and the theme that isn't the default: that is where the first frame is wrong.
- A page still arriving from the server prints its own parts as `not there`. Lines after the first content is readable are what counts.
