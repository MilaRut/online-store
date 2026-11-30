import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

import svgSpritemap from '@spiriit/vite-plugin-svg-spritemap';
import { imagetools } from 'vite-imagetools';
import { defineConfig } from 'vitest/config';

// Статические маршруты из src/router/routes.ts, для которых нужен отдельный index.html.
const staticRoutes = ['home', 'catalog'];

function githubPagesSpaFallback() {
  let outDir = '';

  return {
    name: 'github-pages-spa-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexHtml = resolve(outDir, 'index.html');

      copyFileSync(indexHtml, resolve(outDir, '404.html'));

      for (const route of staticRoutes) {
        const routeDir = resolve(outDir, route);

        mkdirSync(routeDir, { recursive: true });
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'));
      }
    },
  };
}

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
    githubPagesSpaFallback(),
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
