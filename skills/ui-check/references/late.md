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
- **Look too.** It doesn't see movement made with `transform`, things inside another site's frame, or what is off the screen. Record a video and watch it once.
- **Fix the cause:** the size is known before the content is there. A picture has its ratio, a banner its room, a skeleton the size of what comes, a message its line, a number `tabular-nums`, and the fallback font the same measures
  (`size-adjust`). Hiding the page until it is ready, or fading the jump, only covers it.
- Run it again the same way and compare.
