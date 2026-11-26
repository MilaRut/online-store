import { fileURLToPath, URL } from 'node:url';

import svgSpritemap from '@spiriit/vite-plugin-svg-spritemap';
import { imagetools } from 'vite-imagetools';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  root: 'src',
  cacheDir: '../node_modules/.vite',
  publicDir: '../public',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  appType: 'spa',
  base: mode === 'production' ? '/online-store/' : '/',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    assetsInlineLimit: 0,
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true,
  },
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
    coverage: {
      reporter: ['text', 'html'],
    },
  },
  plugins: [
    imagetools({
      removeMetadata: true,
      defaultDirectives: (url) => {
        url.searchParams.set('format', 'webp');
        url.searchParams.set('quality', '80');
        return url.searchParams;
      },
    }),
    svgSpritemap('assets/icons/*.svg', {
      output: {
        hrefAttribute: 'href',
      },
    }),
  ],
}));
