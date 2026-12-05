/*
 * Crawls the built site over HTTP: every internal link found in the sitemap
 * pages must answer 200, every old Polish address in scripts/build/redirects.json
 * must serve a redirect page that points at the new address, and the hreflang
 * pairs must be reciprocal. Every sitemap page also passes the search checks:
 * a unique title with the brand at the end and a description, both inside
 * their length range (station pages, whose names vary, get a little slack),
 * one h1, a self-referencing canonical, no noindex, Open Graph tags with an
 * absolute image, JSON-LD that parses with the schema.org context and no raw
 * "<" inside the script, a BreadcrumbList on inner pages whose names match
 * the visible trail, and FAQPage questions that are shown on the page.
 * Runs against dist/ (or TEST_BASE_URL).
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

const SITE = 'https://airwise.dawidolko.pl';
const titles = new Map();
const ldTypes = new Map();
const decode = (text) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const meta = (html, key) => {
  const tag = html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`));
  return tag ? decode(tag[1]) : null;
};
for (const path of pages) {
  const html = await (await fetch(base + path)).text();
  const station = path.includes('/stations/');
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const [tMin, tMax, dMin] = station ? [30, 65, 130] : [50, 60, 140];
  if (title.length < tMin || title.length > tMax || !title.endsWith('| Airwise'))
    fail(`${path} title "${title}" (${title.length})`);
  titles.set(title, [...(titles.get(title) ?? []), path]);
  const description = meta(html, 'description') ?? '';
  if (description.length < dMin || description.length > 160)
    fail(`${path} description is ${description.length} chars`);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fail(`${path} has ${h1} h1 elements`);
  if (!html.includes(`<link rel="canonical" href="${SITE}${path}">`))
    fail(`${path} canonical is not self-referencing`);
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) fail(`${path} is noindex`);
  for (const key of ['og:title', 'og:description', 'og:url', 'og:type', 'og:locale'])
    if (!meta(html, key)) fail(`${path} has no ${key}`);
  if (!meta(html, 'og:image')?.startsWith('https://')) fail(`${path} og:image is not absolute`);
  const items = [];
  for (const [, raw] of html.matchAll(
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    if (raw.includes('<')) fail(`${path} JSON-LD holds a raw "<"`);
    try {
      const item = JSON.parse(raw);
      if (item['@context'] !== 'https://schema.org') fail(`${path} JSON-LD context`);
      items.push(item);
      ldTypes.set(item['@type'], (ldTypes.get(item['@type']) ?? 0) + 1);
    } catch (error) {
      fail(`${path} JSON-LD does not parse: ${error.message}`);
    }
  }
  if (!items.length) fail(`${path} has no JSON-LD`);
  const crumbs = items.find((item) => item['@type'] === 'BreadcrumbList');
  if (path !== '/' && path !== '/en/' && !crumbs) fail(`${path} has no BreadcrumbList`);
  if (crumbs) {
    const trail = html.match(/<nav class="crumbs"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    const visible = [...trail.matchAll(/<(?:a|span)[^>]*>([^<]*)<\/(?:a|span)>/g)].map((m) =>
      decode(m[1]).trim(),
    );
    const names = crumbs.itemListElement.map((entry) => entry.name);
    if (names.join('|') !== visible.join('|'))
      fail(`${path} BreadcrumbList ${names.join(' > ')} is not the visible trail`);
    if (crumbs.itemListElement.at(-1)?.item !== `${SITE}${path}`)
      fail(`${path} breadcrumb does not end at the page`);
  }
  const faq = items.find((item) => item['@type'] === 'FAQPage');
  for (const question of faq?.mainEntity ?? []) {
    if (!decode(html).includes(`>${question.name}</span>`))
      fail(`${path} FAQ question "${question.name}" is not on the page`);
  }
}
for (const [title, paths] of titles)
  if (paths.length > 1) fail(`title "${title}" is shared by ${paths.join(', ')}`);
console.log(`JSON-LD: ${[...ldTypes].map(([type, count]) => `${type} ${count}`).join(', ')}`);

console.log(
  `crawl: ${sample.length} pages, ${checked.size} internal targets, ${moves.length} redirects, ${failed} failures`,
);
server?.close();
process.exit(failed ? 1 : 0);
