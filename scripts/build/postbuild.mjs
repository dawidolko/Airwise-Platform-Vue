/*
 * Finishes the static build in dist/ for GitHub Pages: copies the CNAME with
 * the custom domain, adds .nojekyll, turns the prerendered /404 page into
 * 404.html, and writes sitemap.xml with Polish and English alternates for
 * every page that was rendered (including one page per station).
 */

import { copyFile, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const SITE = 'https://airwise.dawidolko.pl';

const PAIRS = [
  ['/', '/en/'],
  ['/mapa/', '/en/map/'],
  ['/alerty/', '/en/alerts/'],
  ['/o-danych/', '/en/about/'],
  ['/wsparcie/', '/en/support/'],
];

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(full);
      return entry.name === 'index.html' ? [full] : [];
    }),
  );
  return files.flat();
}

function twin(path) {
  for (const [pl, en] of PAIRS) {
    if (path === pl) return { pl, en };
    if (path === en) return { pl, en };
  }
  const station = /^\/(?:stacje|en\/stations)\/([^/]+)\/$/.exec(path);
  if (station) return { pl: `/stacje/${station[1]}/`, en: `/en/stations/${station[1]}/` };
  return null;
}

async function main() {
  await copyFile(join(ROOT, 'CNAME'), join(DIST, 'CNAME'));
  await writeFile(join(DIST, '.nojekyll'), '');

  const notFound = join(DIST, '404', 'index.html');
  await rename(notFound, join(DIST, '404.html'));
  await rm(join(DIST, '404'), { recursive: true, force: true });

  const snapshot = JSON.parse(await readFile(join(ROOT, 'data', 'gios', 'current.json'), 'utf8'));
  const lastmod = snapshot.fetchedAt;
  const files = await htmlFiles(DIST);
  const paths = files
    .map((file) => `/${relative(DIST, file).split(sep).slice(0, -1).join('/')}/`.replace('//', '/'))
    .sort();
  const seen = new Set();
  const urls = [];
  for (const path of paths) {
    const pair = twin(path);
    if (!pair || seen.has(path)) continue;
    for (const loc of [pair.pl, pair.en]) {
      seen.add(loc);
      const priority =
        loc === '/' || loc === '/en/'
          ? '1.0'
          : loc.includes('stac') || loc.includes('stations')
            ? '0.5'
            : '0.8';
      urls.push(
        [
          '<url>',
          `<loc>${SITE}${loc}</loc>`,
          `<xhtml:link rel="alternate" hreflang="pl" href="${SITE}${pair.pl}" />`,
          `<xhtml:link rel="alternate" hreflang="en" href="${SITE}${pair.en}" />`,
          `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${pair.pl}" />`,
          `<lastmod>${lastmod}</lastmod>`,
          '<changefreq>hourly</changefreq>',
          `<priority>${priority}</priority>`,
          '</url>',
        ].join('\n'),
      );
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  await writeFile(join(DIST, 'sitemap.xml'), xml);

  const size = (await stat(join(DIST, 'sitemap.xml'))).size;
  console.log(
    `postbuild: ${files.length} pages, ${urls.length} sitemap entries (${Math.round(size / 1024)} KB), CNAME and 404.html in place`,
  );
}

main().catch((error) => {
  console.error(`postbuild failed: ${error.message}`);
  process.exit(1);
});
