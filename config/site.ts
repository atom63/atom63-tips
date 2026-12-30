/** The site's address. Canonical links, the sitemap and robots.txt take it from here. */
export const SITE_URL = 'https://tips.atom63.io'
export const SITE_NAME = 'Tips by ATOM63'
/** The home page's title, which has to say what the site is to someone who only sees it in a list of results. */
export const HOME_TITLE = `${SITE_NAME}: designing UI with AI agents`
export const SITE_HEADLINE = ['What I ask agents for,', 'and what I make with them'] as const
export const SITE_CONTENTS = 'UI tips with a demo and a prompt, and small interface experiments.'
export const SITE_DESCRIPTION = `${SITE_HEADLINE.join(' ')}. ${SITE_CONTENTS}`
export const AUTHOR = {
  name: 'You Zhang',
  url: 'https://atom63.io',
  x: 'https://x.com/atom63_',
} as const
