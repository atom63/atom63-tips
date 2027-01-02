import { createRouter } from '@tanstack/react-router'

import { COMPARISON } from './content/comparison-head'
import { fieldOf } from './content/fields'
import { routeTree } from './routeTree.gen'

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  // A browser that doesn't know the types would run it for everything.
  defaultViewTransition: CSS.supports('selector(:active-view-transition-type(a))') && {
    // From page to page. A piece grows out of its row, and has a transition of its own.
    types: ({ fromLocation, toLocation }) => {
      const pages = [fromLocation, toLocation].map(at => at?.pathname.slice(1) ?? '')
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      return !calm &&
        fromLocation &&
        pages.every(page => !page || fieldOf(page) || page === COMPARISON.id)
        ? ['page']
        : false
    },
  },
})

// Going on before a transition has run skips it, and the router leaves that unhandled. The page has changed all the same.
addEventListener('unhandledrejection', event => {
  const { reason } = event as { reason: unknown }
  if (
    reason instanceof DOMException &&
    reason.name === 'AbortError' &&
    reason.message.startsWith('Transition was skipped')
  )
    event.preventDefault()
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
