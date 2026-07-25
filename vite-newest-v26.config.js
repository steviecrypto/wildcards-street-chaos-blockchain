import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5216,
    strictPort: true,
    headers: { 'Cache-Control': 'no-store' },
  },
  build: {
    outDir: 'dist-newest-v26',
    rollupOptions: {
      input: resolve(import.meta.dirname, 'index-newest-v26.html'),
    },
  },
});

