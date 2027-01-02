import { createRouter } from '@tanstack/react-router'

import { COMPARISON } from './content/comparison-head'
import { Message } from './components/message'
import { fieldOf } from './content/fields'
import { routeTree } from './routeTree.gen'

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  // Here and not with a route, whose own views are loaded when they are needed: this one is for when nothing loads.
  defaultErrorComponent: () => (
    <Message title="This page failed to load">Reload it, or go back to the tips.</Message>
  ),
  // A browser that doesn't know the types would run it for everything.
  defaultViewTransition: CSS.supports('selector(:active-view-transition-type(a))') && {
    // From page to page. A piece grows out of its row, and has a transition of its own.
    types: ({ fromLocation, toLocation }) => {
      const pages = [fromLocation, toLocation].map(at => at?.pathname.slice(1) ?? '')
      // In a pattern, between its list and one of its sheets, which the address names after a #.
      const sheet =
        fromLocation?.pathname === toLocation.pathname &&
        toLocation.pathname.startsWith('/play/') &&
        Boolean(fromLocation.hash) !== Boolean(toLocation.hash)
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (calm || !fromLocation) return false
      if (sheet) return ['sheet']
      if (!pages.every(page => !page || fieldOf(page) || page === COMPARISON.id)) return false
      // Away from the home page they all have the same top.
      return pages.every(Boolean) ? ['tab'] : ['page']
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
