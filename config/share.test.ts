import { expect, it } from 'vitest'

import { pageHtml, patternHtml } from './share.ts'

const html =
  '<head><title>x</title><meta name="description" content="" /></head><body><div id="root"></div></body>'
const tip = {
  id: 'one',
  field: 'product' as const,
  kind: 'Tip' as const,
  title: 'Say "no" & go',
  line: 'A <b> line.',
  why: 'Because.',
  prompt: 'Do </script> this.',
}
const work = {
  id: 'two',
  field: 'product' as const,
  kind: 'Explore' as const,
  title: 'Two',
  line: 'A film.',
  prompt: 'Make it.',
  page: { name: 'two', label: 'Open it' },
}
const pieces = [tip, work]
const field = { id: 'product', name: 'Product', view: 'A "view".' }

it('gives a tip its own title, description and address', () => {
  const page = pageHtml(html, { pieces, piece: tip })
  expect(page).toContain('<title>Say &quot;no&quot; &amp; go | Tips by ATOM63</title>')
  expect(page).toContain('name="description" content="A &lt;b> line. With a demo')
  expect(page).toContain('<link rel="canonical" href="https://tips.atom63.io/one" />')
})

it('has the words of a page for a reader without JavaScript', () => {
  const page = pageHtml(html, { pieces, piece: tip })
  expect(page).toContain('<h1>Say &quot;no&quot; &amp; go</h1>')
  expect(page).toContain('<p>Because.</p>')
  expect(page).toContain('<pre>Do &lt;/script> this.</pre>')
  expect(page).toContain('<a href="/two">Two</a>')
  expect(page).not.toContain('<a href="/one">')
  expect(pageHtml(html, { pieces, piece: work })).toContain('<a href="/play/two">Open it</a>')
  const home = pageHtml(html, { pieces, fields: [field] })
  expect(home).toContain('<a href="/product">')
  for (const { id } of pieces) expect(home).toContain(`<a href="/${id}">`)
})

it('says what each page is, and never when', () => {
  const dataOf = (page: string) =>
    JSON.parse(/ld\+json">(.*?)<\/script>/.exec(page)?.[1] ?? '') as Record<string, unknown>
  expect(dataOf(pageHtml(html, { pieces, piece: tip }))).toMatchObject({
    '@type': 'Article',
    headline: tip.title,
    url: 'https://tips.atom63.io/one',
  })
  expect(dataOf(pageHtml(html, { pieces, piece: work }))['@type']).toBe('CreativeWork')
  expect(dataOf(pageHtml(html, { pieces }))['@type']).toBe('WebSite')
  expect(pageHtml(html, { pieces, piece: tip })).not.toMatch(/date(Published|Modified)/)
})

it('shows the picture of a page that has one', () => {
  expect(pageHtml(html, { pieces, piece: tip, picture: 'share/one.png' })).toContain(
    'content="https://tips.atom63.io/share/one.png"'
  )
  expect(pageHtml(html, { pieces, piece: tip })).not.toContain('og:image')
})

it('gives a field its own page, with the view of it and only its own pieces', () => {
  const other = { ...tip, id: 'other', field: 'agents' as const }
  const page = pageHtml(html, { pieces: [...pieces, other], field })
  expect(page).toContain('<title>Product | Tips by ATOM63</title>')
  expect(page).toContain('rel="canonical" href="https://tips.atom63.io/product"')
  expect(page).toContain('<p>A &quot;view&quot;.</p>')
  expect(page).toContain('<a href="/one">')
  expect(page).not.toContain('<a href="/other">')
})

it('links a piece to its field', () => {
  expect(pageHtml(html, { pieces, piece: tip, field })).toContain('<a href="/product">Product</a>')
})

it('describes the site on the home page', () => {
  expect(pageHtml(html, { pieces })).toContain('<title>Tips by ATOM63: ')
  expect(pageHtml(html, { pieces })).toContain('rel="canonical" href="https://tips.atom63.io/"')
})

it('gives a page of its own its title, address and words', () => {
  const own = { id: 'skills', title: 'With and without', line: 'The same prompt.' }
  const page = pageHtml(html, { pieces, own })
  expect(page).toContain('<title>With and without | Tips by ATOM63</title>')
  expect(page).toContain('<link rel="canonical" href="https://tips.atom63.io/skills" />')
  expect(page).toContain('<p>The same prompt.</p>')
})

it('gives a pattern its own head and every entry in words', () => {
  const words = (en: string) => ({ en, zh: '' })
  const way = {
    id: 'hard',
    name: words('Smash <cut>'),
    when: words('A jolt'),
    carries: words('One shape'),
    how: words('Cut.'),
    fails: words('It slows.'),
  }
  const page = patternHtml(html, {
    title: 'Ways',
    line: 'All of them.',
    address: 'play/ways',
    picture: 'play/ways/share.jpg',
    ways: [way],
  })
  expect(page).toContain('<title>Ways | Tips by ATOM63</title>')
  expect(page).toContain('<link rel="canonical" href="https://tips.atom63.io/play/ways" />')
  expect(page).toContain('type="text/markdown" href="https://tips.atom63.io/play/ways/ways.md"')
  expect(page).toContain('<h2 id="hard">Smash &lt;cut></h2>')
  expect(page).not.toMatch(/date(Published|Modified)/)
})
