import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5173 },
  build: {
    outDir: 'dist-toronto-v2',
    rollupOptions: {
      input: resolve(import.meta.dirname, 'index-toronto-v2.html'),
    },
  },
});
