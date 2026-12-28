import fs from 'node:fs'
import path from 'node:path'
import { type Plugin, type ResolvedConfig, runnerImport } from 'vite'

import type { Piece } from '../src/content/pieces.ts'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from './site.ts'

/*
 * What a link shows where it is shared, and what a search engine reads. Neither runs the site's code, so a build
 * writes an HTML file for the home page, each tip, each piece of Explore and the 404 page, all the same app with their own head.
 */

const escaped = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

export function pageHtml(
  html: string,
  tip?: Pick<Piece, 'id' | 'title' | 'line'>,
  /** Its picture, as a path from the root of the site. */
  picture?: string
): string {
  const title = tip?.title ?? SITE_NAME
  const description = tip?.line ?? SITE_DESCRIPTION
  const url = `${SITE_URL}/${tip?.id ?? ''}`
  const tags = [
    ['og:site_name', SITE_NAME],
    ['og:type', tip ? 'article' : 'website'],
    ['og:title', title],
    ['og:description', description],
    ['og:url', url],
    ...(tip && picture ? [['og:image', `${SITE_URL}/${picture}`]] : []),
  ].map(([name = '', text = '']) => `<meta property="${name}" content="${escaped(text)}" />`)
  if (tip && picture) tags.push('<meta name="twitter:card" content="summary_large_image" />')
  return html
    .replace(/<title>[^<]*/, () => `<title>${escaped(tip ? `${title} | ${SITE_NAME}` : SITE_NAME)}`)
    .replace(
      /(name="description"\s+content=")[^"]*/,
      (_, start: string) => start + escaped(description)
    )
    .replace(
      '</head>',
      () => `  ${tags.join('\n    ')}\n    <link rel="canonical" href="${url}" />\n  </head>`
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
      const { module } = await runnerImport<typeof import('../src/content/pieces.ts')>(
        '/src/content/pieces.ts',
        { configFile: false, logLevel: 'error', resolve: { alias } }
      )
      const pieces = module.visiblePieces(drafts)
      write('index.html', pageHtml(html))
      for (const piece of pieces) {
        // Work is its own picture. A tip has one made for it.
        const picture = module.isExplore(piece) ? module.pictureOf(piece) : `share/${piece.id}.png`
        const made = fs.existsSync(path.join(dir, picture))
        write(`${piece.id}.html`, pageHtml(html, piece, made ? picture : undefined))
      }
      // Vercel answers an address that leads nowhere with this, and with the status 404.
      write(
        '404.html',
        html
          .replace(/<title>[^<]*/, `<title>Page not found | ${SITE_NAME}`)
          .replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>')
      )
      const urls = ['', ...pieces.map(piece => piece.id)].map(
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
