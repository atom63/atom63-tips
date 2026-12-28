import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { installStaleChunkReload } from '@atom63/ui-react/inform/updates'
import { RouterProvider } from '@tanstack/react-router'

import { router } from './router'
import './styles.css'

// A tab from before a deploy can ask for a chunk that is gone. It reloads once.
installStaleChunkReload()

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
