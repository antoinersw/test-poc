import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import tsconfigPaths from 'vite-tsconfig-paths'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uiSrc = path.resolve(__dirname, '../../packages/ui/src')

const config = defineConfig({
  resolve: {
    alias: [
      { find: '@/lib', replacement: path.join(uiSrc, 'lib') },
      { find: '@/components', replacement: path.join(uiSrc, 'components') },
    ],
  },
  plugins: [
    devtools(),
    tsconfigPaths({ projects: ['./tsconfig.json'] }),
    tailwindcss(),
    tanstackStart({
      router: {
        routeFileIgnorePattern: String.raw`\.test\.(tsx|ts)$`,
      },
    }),
    viteReact(),
  ],
})

export default config
