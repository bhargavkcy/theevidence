import { defineConfig } from 'tsup';

export default defineConfig({
  // server.ts runs anywhere with `node dist/server.js`; vercel.ts is what backend/index.ts serves.
  entry: ['src/server.ts', 'src/vercel.ts'],
  format: ['esm'],
  target: 'node22',
  platform: 'node',
  clean: true,
  sourcemap: true,
  // Workspace packages ship TypeScript source, so bundle them into the output.
  noExternal: [/^@evidence\//],
});
