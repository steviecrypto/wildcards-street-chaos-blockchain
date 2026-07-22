import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5199,
    strictPort: true,
    headers: { 'Cache-Control': 'no-store' },
  },
  build: {
    outDir: 'dist-newest-v9',
    rollupOptions: {
      input: resolve(import.meta.dirname, 'index-newest-v9.html'),
    },
  },
});
