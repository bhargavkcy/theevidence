import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    // The first run downloads a MongoDB binary for mongodb-memory-server; run files one at a
    // time so they share the cached binary instead of racing to download it.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 600_000,
  },
});
