import { Button, Toaster } from '@atom63/ui-react'
import { useAppUpdate } from '@atom63/ui-react/inform/react'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'

import { ThemeProvider } from '@/lib/theme'
import { PageScrollbar } from '@/pages/page-scrollbar'
import { Message } from '@/components/message'

function Root() {
  // An open tab hears of a new deploy, and its reader chooses when to load it.
  useAppUpdate({
    buildId: import.meta.env.A63_BUILD_ID,
    enabled: import.meta.env.PROD,
    // No second line: the button already says what to do.
    description: '',
    // Clear of the top of the wall, where Follow is.
    position: 'bottom-center',
  })

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Button className="skip-link" render={<a href="#main">Skip to the content</a>} />
        <Outlet />
        <PageScrollbar />
        <Toaster position="top-center" visibleToasts={1} />
      </MotionConfig>
    </ThemeProvider>
  )
}

export const Route = createRootRoute({
  component: Root,
  errorComponent: () => (
    <Message title="This page failed to load">Reload it, or go back to the tips.</Message>
  ),
  notFoundComponent: () => (
    <Message title="There’s no tip here">The address may have a typo in it.</Message>
  ),
})
