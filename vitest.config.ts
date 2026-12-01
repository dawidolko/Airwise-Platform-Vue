/*
 * Vitest configuration: unit tests for the advice logic, the air quality
 * scales, the language files and the parsers of the data jobs. They run in
 * Node without a browser; the browser checks live in tests/e2e.
 */

import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@data': fileURLToPath(new URL('./data', import.meta.url)),
      '@lang': fileURLToPath(new URL('./lang', import.meta.url)),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
