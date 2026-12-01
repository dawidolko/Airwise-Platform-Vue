/*
 * Shared helpers for the browser tests: the pages to visit, a server that
 * mimics GitHub Pages (started unless TEST_BASE_URL points at a running one)
 * and a launcher that collects console errors and failed requests.
 */

import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

export const PAGES = [
  '/',
  '/en/',
  '/mapa/',
  '/en/map/',
  '/alerty/',
  '/en/alerts/',
  '/o-danych/',
  '/en/about/',
  '/wsparcie/',
  '/en/support/',
  '/stacje/__STATION__/',
  '/en/stations/__STATION__/',
  '/404.html',
];

export async function withSite(run) {
  const external = process.env.TEST_BASE_URL;
  const server = external ? null : await startServer(Number(process.env.PORT ?? 4173));
  const base = external ?? `http://localhost:${server.address().port}`;
  const browser = await chromium.launch();
  const station = await firstStation(base);
  const paths = PAGES.map((path) => path.replaceAll('__STATION__', station));
  let failed = 0;
  try {
    failed = await run({ browser, base, paths });
  } finally {
    await browser.close();
    server?.close();
  }
  process.exit(failed > 0 ? 1 : 0);
}

async function firstStation(base) {
  const xml = await (await fetch(`${base}/sitemap.xml`)).text();
  const match = /\/stacje\/([^/<]+)\//.exec(xml);
  if (!match) throw new Error('No station page in sitemap.xml');
  return match[1];
}

export async function openPage(context, base, path, errors) {
  const page = await context.newPage();
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${path}: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`${path}: ${error.message}`));
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForSelector('h1');
  await page.waitForTimeout(600);
  return page;
}
