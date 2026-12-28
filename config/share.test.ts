import { expect, it } from 'vitest'

import { pageHtml } from './share.ts'

const html = '<head><title>x</title><meta name="description" content="" /></head><body></body>'

it('gives a tip its own title, description and address', () => {
  const page = pageHtml(html, { id: 'one', title: 'Say "no" & go', line: 'A <b> line.' })
  expect(page).toContain('<title>Say &quot;no&quot; &amp; go | Tips by ATOM63</title>')
  expect(page).toContain('name="description" content="A &lt;b> line."')
  expect(page).toContain('<link rel="canonical" href="https://tips.atom63.io/one" />')
})

it('shows the picture of a tip that has one', () => {
  const tip = { id: 'one', title: 'One', line: 'Two' }
  expect(pageHtml(html, tip, 'share/one.png')).toContain(
    'content="https://tips.atom63.io/share/one.png"'
  )
  expect(pageHtml(html, tip)).not.toContain('og:image')
})

it('describes the site on the home page', () => {
  expect(pageHtml(html)).toContain('<title>Tips by ATOM63</title>')
  expect(pageHtml(html)).toContain('href="https://tips.atom63.io/"')
})
