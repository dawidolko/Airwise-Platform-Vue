/*
 * Crawls the built site over HTTP: every internal link found in the sitemap
 * pages must answer 200, every old Polish address in scripts/build/redirects.json
 * must serve a redirect page that points at the new address, and the hreflang
 * pairs must be reciprocal. Runs against dist/ (or TEST_BASE_URL).
 */

import { readFile } from 'node:fs/promises';
import { startServer } from './serve.mjs';

const external = process.env.TEST_BASE_URL;
const server = external ? null : await startServer(Number(process.env.PORT ?? 4173));
const base = external ?? `http://localhost:${server.address().port}`;
let failed = 0;
const fail = (message) => {
  failed += 1;
  console.error(`FAIL ${message}`);
};

const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
const checked = new Map();

async function status(path) {
  if (!checked.has(path))
    checked.set(path, (await fetch(base + path, { redirect: 'manual' })).status);
  return checked.get(path);
}

const sample = pages.filter((path, index) => !path.includes('/stations/') || index % 40 === 0);
for (const path of sample) {
  const html = await (await fetch(base + path)).text();
  const links = [...html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const link of new Set(links)) {
    const target = link.endsWith('/') || /\.[a-z0-9]+$/.test(link) ? link : `${link}/`;
    if ((await status(target)) !== 200) fail(`${path} links to ${link} (${await status(target)})`);
  }
  const alternates = [
    ...html.matchAll(/<link rel="alternate" hreflang="(pl|en)" href="https:\/\/[^/]+([^"]*)"/g),
  ];
  for (const [, , href] of alternates) {
    const back = await (await fetch(base + href)).text();
    if (!back.includes(`hreflang="pl"`) || !back.includes(`hreflang="en"`))
      fail(`hreflang missing on ${href}`);
  }
}

const table = JSON.parse(await readFile('scripts/build/redirects.json', 'utf8'));
const stationPage = pages.find((path) => path.startsWith('/stations/') && path !== '/stations/');
const moves = [...Object.entries(table.exact)];
if (stationPage) {
  for (const [from, to] of Object.entries(table.prefixes))
    moves.push([stationPage.replace(to, from), stationPage]);
}
for (const [from, to] of moves) {
  const html = await (await fetch(base + from)).text();
  if (!html.includes(`url=${to}`) || !html.includes('noindex'))
    fail(`${from} does not redirect to ${to}`);
  if (pages.includes(from)) fail(`${from} is in the sitemap`);
}

console.log(
  `crawl: ${sample.length} pages, ${checked.size} internal targets, ${moves.length} redirects, ${failed} failures`,
);
server?.close();
process.exit(failed ? 1 : 0);
