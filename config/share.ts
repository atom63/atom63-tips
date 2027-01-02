import fs from 'node:fs'
import path from 'node:path'
import { type Plugin, type ResolvedConfig, runnerImport } from 'vite'

import type { COMPARISON as Head } from '../src/content/comparison-head.ts'
import type { Field } from '../src/content/fields.ts'
import type { Piece } from '../src/content/pieces.ts'
import type { Way } from '../src/content/transitions.ts'
import type { Tool } from '../src/content/tools.ts'
import {
  AUTHOR,
  HOME_TITLE,
  SITE_DESCRIPTION,
  SITE_HEADLINE,
  SITE_NAME,
  SITE_URL,
  SITE_CONTENTS,
} from './site.ts'

/*
 * What a link shows where it is shared, and what a search engine reads. Most of them don't run the site's code, so a
 * build writes an HTML file for the home page, each field, each piece and the 404 page, all the same app with
 * their own head, and their own words for a reader without JavaScript.
 *
 * No dates: the site doesn't show when it last changed, and a search result shouldn't either.
 */

type Shown = Pick<Piece, 'id' | 'field' | 'title' | 'line' | 'prompt'> & {
  why?: string
  page?: { name: string; label: string }
}

const escaped = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

const PERSON = { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url, sameAs: [AUTHOR.x] }

/** The words of a page, which the site's code draws for everyone else. */
function wordsOf({ pieces, piece, field, fields = [], tools = [], own }: Page): string {
  if (own)
    return `<noscript><main class="words"><h1>${escaped(own.title)}</h1><p>${escaped(own.line)}</p><p><a href="/tools">Tools</a></p></main></noscript>`
  const text = piece
    ? [
        `<h1>${escaped(piece.title)}</h1>`,
        `<p>${escaped(piece.line)}</p>`,
        ...(piece.why ? [`<p>${escaped(piece.why)}</p>`] : []),
        ...(piece.page
          ? [`<p><a href="/play/${piece.page.name}">${escaped(piece.page.label)}</a></p>`]
          : []),
        '<h2>The prompt</h2>',
        `<pre>${escaped(piece.prompt)}</pre>`,
        ...(field ? [`<h2><a href="/${field.id}">${field.name}</a></h2>`] : []),
      ]
    : field
      ? [`<h1>${field.name}</h1>`, `<p>${escaped(field.view)}</p>`]
      : [`<h1>${SITE_HEADLINE.join(' ')}</h1>`, `<p>${SITE_CONTENTS}</p>`]
  const links = pieces
    .filter(one => one.id !== piece?.id && (!field || one.field === field.id))
    .map(
      ({ id, title, line }) =>
        `<li><a href="/${id}">${escaped(title)}</a>${piece ? '' : `: ${escaped(line)}`}</li>`
    )
  links.unshift(
    ...fields.map(
      ({ id, name, view }) => `<li><a href="/${id}">${escaped(name)}</a>: ${escaped(view)}</li>`
    )
  )
  for (const { name, line, url } of tools)
    links.push(`<li><a href="${url}">${escaped(name)}</a>: ${escaped(line)}</li>`)
  return `<noscript><main class="words">${[...text, `<ul>${links.join('')}</ul>`].join('\n')}</main></noscript>`
}

interface Page {
  pieces: Shown[]
  piece?: Shown
  /** The page's own, or the one its piece is in. */
  field?: Field
  /** All of them, on the home page. */
  fields?: readonly Field[]
  tools?: Tool[]
  /** A page that is neither a field nor a piece. */
  own?: typeof Head
}

export function pageHtml(
  html: string,
  page: Page & { /** From the root of the site. */ picture?: string }
): string {
  const { piece, field, picture, own } = page
  const title = piece?.title ?? field?.name ?? own?.title
  const url = `${SITE_URL}/${piece?.id ?? field?.id ?? own?.id ?? ''}`
  const image = picture && `${SITE_URL}/${picture}`
  const line = piece?.line ?? field?.view ?? own?.line ?? SITE_DESCRIPTION
  const tip = piece?.why !== undefined
  const description = piece
    ? `${line} ${tip ? 'With a demo to try and a prompt to copy.' : 'With the prompt behind it.'}`
    : field
      ? `${line} ${field.name}, by ${AUTHOR.name}.`
      : line
  const tags = [
    ['property', 'og:site_name', SITE_NAME],
    ['property', 'og:type', piece || own ? 'article' : 'website'],
    ['property', 'og:title', title ?? SITE_NAME],
    ['property', 'og:description', line],
    ['property', 'og:url', url],
    ...(image
      ? [
          ['property', 'og:image', image],
          ['property', 'og:image:alt', title ?? SITE_HEADLINE.join(' ')],
          ['name', 'twitter:card', 'summary_large_image'],
        ]
      : []),
    ['name', 'twitter:site', '@atom63_'],
  ].map(
    ([key = '', name = '', text = '']) => `<meta ${key}="${name}" content="${escaped(text)}" />`
  )
  const site = { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` }
  const data = {
    '@context': 'https://schema.org',
    ...(piece
      ? { '@type': tip ? 'Article' : 'CreativeWork', headline: piece.title, isPartOf: site }
      : field
        ? { '@type': 'CollectionPage', name: field.name, isPartOf: site }
        : own
          ? { '@type': 'Article', headline: own.title, isPartOf: site }
          : site),
    description: line,
    url,
    ...(image ? { image } : {}),
    inLanguage: 'en',
    author: PERSON,
  }
  tags.push(
    `<link rel="canonical" href="${url}" />`,
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`
  )
  return html
    .replace(
      /<title>[^<]*/,
      () => `<title>${escaped(title ? `${title} | ${SITE_NAME}` : HOME_TITLE)}`
    )
    .replace(
      /(name="description"\s+content=")[^"]*/,
      (_, start: string) => start + escaped(description)
    )
    .replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`)
    .replace('</body>', () => `  ${wordsOf(page)}\n  </body>`)
}

/** A pattern's own page, with all its entries for a reader without JavaScript. */
export function patternHtml(
  html: string,
  {
    title,
    line,
    address,
    picture,
    ways,
  }: {
    title: string
    line: string
    address: string
    picture: string
    ways: Pick<Way, 'id' | 'name' | 'when' | 'carries' | 'how' | 'fails'>[]
  }
): string {
  const url = `${SITE_URL}/${address}`
  const image = `${SITE_URL}/${picture}`
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
    description: line,
    url,
    image,
    inLanguage: 'en',
    author: PERSON,
  }
  const words = ways.map(
    ({ id, name, when, carries, how, fails }) =>
      `<h2 id="${id}">${escaped(name.en)}</h2><p>Use it when: ${escaped(when.en)}. Carries over: ${escaped(carries.en)}.</p><p>${escaped(how.en)}</p><p>Fails when: ${escaped(fails.en)}</p>`
  )
  const head = [
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    '<meta property="og:type" content="article" />',
    `<meta property="og:title" content="${escaped(title)}" />`,
    `<meta property="og:description" content="${escaped(line)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:alt" content="${escaped(title)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:site" content="@atom63_" />',
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" type="text/markdown" href="${url}/${address.replace(/^.*\//, '')}.md" />`,
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`,
  ]
  return html
    .replace(/<title>[^<]*/, () => `<title>${escaped(title)} | ${SITE_NAME}`)
    .replace(/(name="description"\s+content=")[^"]*/, (_, start: string) => start + escaped(line))
    .replace('</head>', () => `  ${head.join('\n    ')}\n  </head>`)
    .replace(
      '</body>',
      () =>
        `  <noscript><main class="words"><h1>${escaped(title)}</h1>${words.join('\n')}</main></noscript>\n  </body>`
    )
}

export function sharePlugin(drafts: boolean): Plugin {
  let alias: ResolvedConfig['resolve']['alias']
  return {
    name: 'share',
    apply: 'build',
    configResolved(config) {
      alias = config.resolve.alias
    },
    async writeBundle({ dir = 'dist' }) {
      const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
      const write = (name: string, text: string) => fs.writeFileSync(path.join(dir, name), text)
      // The pieces are components, so they're read the way the site reads them.
      const read = async <Module>(file: string) =>
        (
          await runnerImport<Module>(file, {
            configFile: false,
            logLevel: 'error',
            resolve: { alias },
          })
        ).module
      const module = await read<typeof import('../src/content/pieces.ts')>('/src/content/pieces.ts')
      const { FIELDS, fieldOf } =
        await read<typeof import('../src/content/fields.ts')>('/src/content/fields.ts')
      const { TOOLS } =
        await read<typeof import('../src/content/tools.ts')>('/src/content/tools.ts')
      const pieces = module.visiblePieces(drafts)
      // A picture that isn't made yet is left out.
      const made = (picture: string) =>
        fs.existsSync(path.join(dir, picture)) ? picture : undefined
      const home = made('share/home.png')
      write('index.html', pageHtml(html, { pieces, fields: FIELDS, tools: TOOLS, picture: home }))
      for (const field of FIELDS) {
        const tools = field.id === 'tools' ? TOOLS : []
        write(`${field.id}.html`, pageHtml(html, { pieces, field, tools, picture: home }))
      }
      const { COMPARISON } = await read<typeof import('../src/content/comparison-head.ts')>(
        '/src/content/comparison-head.ts'
      )
      write(`${COMPARISON.id}.html`, pageHtml(html, { pieces, own: COMPARISON, picture: home }))
      for (const piece of pieces) {
        // Work is its own picture. A tip has one made for it.
        const picture = module.isExplore(piece) ? module.pictureOf(piece) : `share/${piece.id}.png`
        write(
          `${piece.id}.html`,
          pageHtml(html, { pieces, piece, field: fieldOf(piece.field), picture: made(picture) })
        )
      }
      // Vercel answers an address that leads nowhere with this, and with the status 404.
      write(
        '404.html',
        html
          .replace(/<title>[^<]*/, `<title>Page not found | ${SITE_NAME}`)
          .replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>')
      )
      const { WAYS } = await read<typeof import('../src/content/transitions.ts')>(
        '/src/content/transitions.ts'
      )
      for (const piece of pieces) {
        if (!module.isExplore(piece) || !piece.page) continue
        const address = module.pagePath(piece.page)
        fs.mkdirSync(path.join(dir, path.dirname(address)), { recursive: true })
        write(
          `${address}.html`,
          patternHtml(html, {
            title: piece.title,
            line: 'Seventeen transitions on one scene, each with a film, when to use it, how to do it and how it fails. With a Markdown file for agents.',
            address,
            picture: `${address}/share.jpg`,
            ways: WAYS,
          })
        )
      }
      const pages = pieces.flatMap(piece =>
        module.isExplore(piece) && piece.page ? [module.pagePath(piece.page)] : []
      )
      const urls = ['', ...[...FIELDS, COMPARISON, ...pieces].map(({ id }) => id), ...pages].map(
        address => `  <url><loc>${SITE_URL}/${address}</loc></url>`
      )
      write(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
      )
      write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
    },
  }
}
