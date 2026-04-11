import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
  },
  resolve: {
    alias: [
      { find: '@/lib', replacement: path.join(root, 'lib') },
      { find: /^@\/(.+)$/, replacement: path.join(root, 'src/$1') },
    ],
  },
})
