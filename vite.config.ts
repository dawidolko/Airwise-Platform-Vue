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
import { defineConfig } from 'vite';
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
    return [`/stacje/${slug}`, `/en/stations/${slug}`];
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

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@data': fileURLToPath(new URL('./data', import.meta.url)),
      '@lang': fileURLToPath(new URL('./lang', import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 1100,
  },
  ssgOptions,
});
