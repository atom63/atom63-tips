import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { buildManifest } from '@atom63/ui-react/inform/vite'
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { sharePlugin } from './config/share.ts'
import { skillsPlugin } from './config/skills.ts'

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ command, isPreview }) => {
  // Tips without an approval date show under `pnpm dev` and in a build with TIPS_DRAFTS=1, never on the live site.
  const drafts = (command === 'serve' && !isPreview) || process.env.TIPS_DRAFTS === '1'
  return {
    define: { __DRAFTS__: JSON.stringify(drafts) },
    resolve: { alias: { '@': path.join(root, 'src') } },
    plugins: [
      TanStackRouterVite({ quoteStyle: 'single', autoCodeSplitting: true }),
      sharePlugin(drafts),
      skillsPlugin(),
      react(),
      tailwindcss(),
      buildManifest(),
    ],
    server: { port: 6320 },
  }
})
