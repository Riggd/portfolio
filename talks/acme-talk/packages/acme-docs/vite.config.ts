import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Static docs site. base './' so the build works under any path (the portfolio serves it at /talks/acme-talk/playground/).
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@acme-src': resolve(__dirname, '../acme') } },
  build: { outDir: 'dist', emptyOutDir: true },
});
