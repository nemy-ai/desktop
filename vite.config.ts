import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      include: '**/*.{jsx,tsx}',
    }),
  ],
  root: 'renderer',
  base: './',
  build: {
    outDir: '../dist/renderer',
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './renderer'),
      '@/components': path.resolve(__dirname, './renderer/components'),
      '@/lib': path.resolve(__dirname, './renderer/lib'),
      '@/hooks': path.resolve(__dirname, './renderer/hooks'),
      '@/stores': path.resolve(__dirname, './renderer/stores'),
      '@/types': path.resolve(__dirname, './shared/types'),
    },
  },
  server: {
    port: 5176,
    strictPort: true,
  },
});
