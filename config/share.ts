import fs from 'node:fs'
import path from 'node:path'
import { type Plugin, type ResolvedConfig, runnerImport } from 'vite'

import type { Piece } from '../src/content/pieces.ts'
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
 * build writes an HTML file for the home page, each tip, each piece of Explore and the 404 page, all the same app with
 * their own head, and their own words for a reader without JavaScript.
 *
 * No dates: the wall doesn't show when it last changed, and a search result shouldn't either.
 */

type Shown = Pick<Piece, 'id' | 'kind' | 'title' | 'line' | 'prompt'> & {
  why?: string
  page?: { name: string; label: string }
}

const escaped = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

const PERSON = { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url, sameAs: [AUTHOR.x] }

/** The words of a page, which the site's code draws for everyone else. */
function wordsOf(pieces: Shown[], piece?: Shown): string {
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
        `<h2><a href="/">More from ${SITE_NAME}</a></h2>`,
      ]
    : [`<h1>${SITE_HEADLINE.join(' ')}</h1>`, `<p>${SITE_CONTENTS}</p>`]
  const links = pieces
    .filter(({ id }) => id !== piece?.id)
    .map(
      ({ id, title, line }) =>
        `<li><a href="/${id}">${escaped(title)}</a>${piece ? '' : `: ${escaped(line)}`}</li>`
    )
  return `<noscript><main class="words">${[...text, `<ul>${links.join('')}</ul>`].join('\n')}</main></noscript>`
}

export function pageHtml(
  html: string,
  {
    pieces,
    piece,
    picture,
  }: { pieces: Shown[]; piece?: Shown; /** From the root of the site. */ picture?: string }
): string {
  const url = `${SITE_URL}/${piece?.id ?? ''}`
  const image = picture && `${SITE_URL}/${picture}`
  const line = piece?.line ?? SITE_DESCRIPTION
  const tip = piece?.why !== undefined
  const description = piece
    ? `${line} ${tip ? 'With a demo to try and a prompt to copy.' : 'With the prompt behind it.'}`
    : line
  const tags = [
    ['property', 'og:site_name', SITE_NAME],
    ['property', 'og:type', piece ? 'article' : 'website'],
    ['property', 'og:title', piece?.title ?? SITE_NAME],
    ['property', 'og:description', line],
    ['property', 'og:url', url],
    ...(image
      ? [
          ['property', 'og:image', image],
          ['property', 'og:image:alt', piece?.title ?? SITE_HEADLINE.join(' ')],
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
      () => `<title>${escaped(piece ? `${piece.title} | ${SITE_NAME}` : HOME_TITLE)}`
    )
    .replace(
      /(name="description"\s+content=")[^"]*/,
      (_, start: string) => start + escaped(description)
    )
    .replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`)
    .replace('</body>', () => `  ${wordsOf(pieces, piece)}\n  </body>`)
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
      const { module } = await runnerImport<typeof import('../src/content/pieces.ts')>(
        '/src/content/pieces.ts',
        { configFile: false, logLevel: 'error', resolve: { alias } }
      )
      const pieces = module.visiblePieces(drafts)
      // A picture that isn't made yet is left out.
      const made = (picture: string) =>
        fs.existsSync(path.join(dir, picture)) ? picture : undefined
      write('index.html', pageHtml(html, { pieces, picture: made('share/home.png') }))
      for (const piece of pieces) {
        // Work is its own picture. A tip has one made for it.
        const picture = module.isExplore(piece) ? module.pictureOf(piece) : `share/${piece.id}.png`
        write(`${piece.id}.html`, pageHtml(html, { pieces, piece, picture: made(picture) }))
      }
      // Vercel answers an address that leads nowhere with this, and with the status 404.
      write(
        '404.html',
        html
          .replace(/<title>[^<]*/, `<title>Page not found | ${SITE_NAME}`)
          .replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>')
      )
      const pages = pieces.flatMap(piece =>
        module.isExplore(piece) && piece.page ? [module.pagePath(piece.page)] : []
      )
      const urls = ['', ...pieces.map(piece => piece.id), ...pages].map(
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
