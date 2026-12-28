import { Button, Toaster } from '@atom63/ui-react'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'

import { ThemeProvider } from '@/lib/theme'
import { PageScrollbar } from '@/wall/page-scrollbar'
import { Message } from '@/components/message'

export const Route = createRootRoute({
  component: () => (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Button className="skip-link" render={<a href="#main">Skip to the content</a>} />
        <Outlet />
        <PageScrollbar />
        <Toaster position="top-center" visibleToasts={1} />
      </MotionConfig>
    </ThemeProvider>
  ),
  errorComponent: () => (
    <Message title="This page failed to load">Reload it, or go back to the tips.</Message>
  ),
  notFoundComponent: () => (
    <Message title="There’s no tip here">The address may have a typo in it.</Message>
  ),
})
