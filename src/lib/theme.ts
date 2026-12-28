import { flushSync } from 'react-dom'
import { createThemeProvider } from '@atom63/ui-react/theme'

/** index.html reads the same key, before the first paint. */
export const { ThemeProvider, useTheme } = createThemeProvider({
  storageKey: 'tips-theme',
  defaultTheme: 'system',
  modes: ['light', 'dark', 'system'],
})

/** Changes the page, and the new one fades in over the old. */
export function fade(update: () => void) {
  if (
    !('startViewTransition' in document) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update()
    return
  }
  const change = document.startViewTransition(() => flushSync(update))
  // Skipped, by a second press for one. The page has changed all the same.
  change.ready.catch(() => undefined)
}
