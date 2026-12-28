import { Button, toast, Toaster } from '@atom63/ui-react'
import { APP_UPDATE_TOAST_ID, useAppUpdate } from '@atom63/ui-react/inform/react'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'

import { ThemeProvider } from '@/lib/theme'
import { PageScrollbar } from '@/wall/page-scrollbar'
import { Message } from '@/components/message'

/** It stays until it is answered, so it can be closed, and it keeps clear of the top of the wall. */
const offerUpdate = () => {
  toast.info('A new version is available', {
    id: APP_UPDATE_TOAST_ID,
    // No second line: the button already says what to do.
    action: { label: 'Refresh', onClick: () => window.location.reload() },
    closeButton: true,
    duration: Number.POSITIVE_INFINITY,
    position: 'bottom-center',
  })
}

function Root() {
  // An open tab hears of a new deploy, and its reader chooses when to load it.
  useAppUpdate({
    buildId: import.meta.env.A63_BUILD_ID,
    enabled: import.meta.env.PROD,
    onUpdate: offerUpdate,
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
