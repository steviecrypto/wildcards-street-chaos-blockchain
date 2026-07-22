import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5214,
    strictPort: true,
    headers: { 'Cache-Control': 'no-store' },
  },
  build: {
    outDir: 'dist-newest-v24',
    rollupOptions: {
      input: resolve(import.meta.dirname, 'index-newest-v24.html'),
    },
  },
});

