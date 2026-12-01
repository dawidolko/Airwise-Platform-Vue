/*
 * Vite configuration for Airwise.
 *
 * The site is built by vite-ssg into static HTML: every route, including one
 * page per GIOŚ station in Polish and in English, is prerendered so it can be
 * served by GitHub Pages and read by search engines without JavaScript. The
 * station routes come from the committed snapshot in data/gios/current.json.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';
import type { ViteSSGOptions } from 'vite-ssg';
import { stationSlug } from './src/lib/slug';

interface SnapshotStation {
  id: number;
  name: string;
}

function stationPaths(): string[] {
  const file = fileURLToPath(new URL('./data/gios/current.json', import.meta.url));
  const snapshot = JSON.parse(readFileSync(file, 'utf8')) as { stations: SnapshotStation[] };
  return snapshot.stations.flatMap((station) => {
    const slug = stationSlug(station.id, station.name);
    return [`/stations/${slug}`, `/en/stations/${slug}`];
  });
}

const ssgOptions: ViteSSGOptions = {
  script: 'async',
  formatting: 'none',
  dirStyle: 'nested',
  concurrency: 8,
  beastiesOptions: false,
  includedRoutes(paths) {
    const staticPaths = paths.filter((path) => !path.includes(':') && !path.includes('*'));
    return [...staticPaths, ...stationPaths(), '/404'];
  },
};

const FIRST_PAINT_FONTS = /(fraunces|onest)-(latin|polish)-.*\.woff2$/;

function preloadFonts(): Plugin {
  return {
    name: 'airwise-preload-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(_html, context) {
        const files = Object.keys(context.bundle ?? {}).filter((name) =>
          FIRST_PAINT_FONTS.test(name),
        );
        return files.map((file) => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href: `/${file}`,
            crossorigin: '',
          },
          injectTo: 'head',
        }));
      },
    },
  };
}

export default defineConfig({
  plugins: [vue(), preloadFonts()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@data': fileURLToPath(new URL('./data', import.meta.url)),
      '@lang': fileURLToPath(new URL('./lang', import.meta.url)),
      '@public': fileURLToPath(new URL('./public', import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 1100,
  },
  ssgOptions,
});
