import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

const testsDir = fileURLToPath(new URL('../../tests/server', import.meta.url))

export default defineConfig({
  test: {
    environment: 'node',
    dir: testsDir,
  },
})