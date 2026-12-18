import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const testsDir = fileURLToPath(new URL('../../tests/client', import.meta.url))

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    dir: testsDir,
    setupFiles: [`${testsDir}/setup.js`],
  },
})