import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5174 },
  build: {
    outDir: 'dist-toronto-v3',
    rollupOptions: {
      input: resolve(import.meta.dirname, 'index-toronto-v3.html'),
    },
  },
});
