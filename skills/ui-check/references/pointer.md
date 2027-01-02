# What doesn't answer the pointer

Lists everything that can be clicked and looks the same under the pointer. Run it on each screen, and again with each menu and dialog open.

```js
// Playwright. `page` is open at a desktop width, on a device with a mouse.
const look = (el) => el.evaluate((x) => {
  const keys = ['backgroundColor', 'backgroundImage', 'color', 'opacity', 'transform', 'scale', 'boxShadow', 'borderColor', 'textDecoration', 'outline', 'filter', 'visibility'];
  return [x.parentElement, x, ...x.querySelectorAll('*')].flatMap((n) => [null, '::before', '::after'].map((p) => keys.map((k) => getComputedStyle(n, p)[k]).join())).join();
});
for (const el of await page.$$('a[href], button, select, summary, label:has(input), [role=button], [role=tab], [role^=menuitem], [role=option], [onclick]')) {
  if (!(await el.isVisible())) continue;
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  const before = await look(el);
  await el.hover({ force: true });
  await page.waitForTimeout(300);
  if ((await look(el)) === before) console.log(await el.evaluate((x) => x.outerHTML.slice(0, 120)));
}
```

- The place the person is already at, and a disabled control, may stay still. Everything else on the list is a finding.
- It sees that something changes, not that a person notices. Look at a few: a plate one shade off the page doesn't count.
- It can't find a clickable `<div>` whose handler was added in code. Those have no focus either: replace them (`ui-interaction`).
