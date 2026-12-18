import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const testsDir = fileURLToPath(new URL('../../tests/client', import.meta.url))

export default defineConfig({
  plugins: [react()],
  server: {
    // Geliştirmede /api isteklerini Express sunucusuna yönlendirir
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    dir: testsDir,
    setupFiles: [`${testsDir}/setup.js`],
  },
})