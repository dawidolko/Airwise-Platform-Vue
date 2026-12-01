/*
 * Generates the brand files from public/favicon.svg and the site's own fonts:
 * the PNG icons and favicon.ico, the 1200 x 630 sharing image
 * (public/og-default.png) and the README banner (docs/readme/banner.webp).
 * The ribbon on the sharing image and the banner is the real Open-Meteo
 * forecast for Warsaw from data/open-meteo/cities.json at the time of running.
 *
 *   npm run brand:assets
 */

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const PUBLIC = join(ROOT, 'public');
const FONTS = join(ROOT, 'node_modules', '@fontsource-variable');

const BAND_COLOURS = ['#2e8b68', '#74a53a', '#d0a01b', '#dc782b', '#bd4330', '#7c2a4c'];
const LIMITS = [20, 40, 60, 80, 100];

function band(eaqi) {
  if (typeof eaqi !== 'number') return null;
  const index = LIMITS.findIndex((limit) => eaqi <= limit);
  return index === -1 ? 5 : index;
}

async function icons() {
  const svg = await readFile(join(PUBLIC, 'favicon.svg'));
  const sizes = {
    'favicon-96.png': 96,
    'apple-touch-icon.png': 180,
    'icon-192.png': 192,
    'icon-512.png': 512,
  };
  for (const [name, size] of Object.entries(sizes)) {
    await sharp(svg, { density: 384 }).resize(size, size).png().toFile(join(PUBLIC, name));
  }
  const png = await sharp(svg, { density: 384 }).resize(48, 48).png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(48, 6);
  header.writeUInt8(48, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  await writeFile(join(PUBLIC, 'favicon.ico'), Buffer.concat([header, png]));
}

function page({ width, height, title, subtitle, caption, cells }) {
  const font = (pkg, file) => pathToFileURL(join(FONTS, pkg, 'files', file)).href;
  const ribbon = cells
    .map(
      (value) =>
        `<span style="background:${value === null ? '#9aa7ac' : BAND_COLOURS[value]}"></span>`,
    )
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(${font('fraunces', 'fraunces-latin-ext-soft-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-02BA}
@font-face{font-family:F;src:url(${font('fraunces', 'fraunces-latin-soft-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:O;src:url(${font('onest', 'onest-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-02BA}
@font-face{font-family:O;src:url(${font('onest', 'onest-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F}
*{box-sizing:border-box;margin:0}
body{width:${width}px;height:${height}px;overflow:hidden;font-family:O;color:#182a33;
background:linear-gradient(180deg,#a8d5ef 0%,#cfe5ef 55%,#f4f7f7 100%);padding:${Math.round(height * 0.1)}px ${Math.round(width * 0.06)}px;display:flex;flex-direction:column}
.mark{display:flex;align-items:center;gap:14px;font-family:F;font-variation-settings:'SOFT' 100;font-weight:620;font-size:${Math.round(height * 0.065)}px}
.mark svg{width:${Math.round(height * 0.075)}px;height:${Math.round(height * 0.075)}px}
h1{font-family:F;font-variation-settings:'SOFT' 100,'WONK' 0;font-weight:560;letter-spacing:-0.01em;line-height:1.04;font-size:${Math.round(height * 0.115)}px;margin-top:auto;max-width:${Math.round(width * 0.8)}px}
p{font-size:${Math.round(height * 0.042)}px;margin-top:${Math.round(height * 0.03)}px;color:#2e4049}
.ribbon{display:grid;grid-template-columns:repeat(${cells.length},1fr);height:${Math.round(height * 0.07)}px;border-radius:12px;overflow:hidden;margin-top:${Math.round(height * 0.06)}px}
.caption{display:flex;justify-content:space-between;font-size:${Math.round(height * 0.03)}px;margin-top:10px;color:#46585f}
</style></head><body>
<div class="mark"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#f4f7f7"/><path d="M1.5 19.5h29" stroke="#182a33" stroke-width="1.6" stroke-linecap="round"/><path d="M6 13.5c3-2.4 6.2-2.4 9.4 0s6.6 2.4 10.6 0" fill="none" stroke="#0b6670" stroke-width="2" stroke-linecap="round"/></svg>Airwise</div>
<h1>${title}</h1><p>${subtitle}</p>
<div class="ribbon">${ribbon}</div>
<div class="caption"><span>${caption}</span><span>airwise.dawidolko.pl</span></div>
</body></html>`;
}

async function render(browser, html, width, height) {
  const file = join(ROOT, '.tools', 'scripts', '.brand-temp.html');
  await writeFile(file, html);
  const tab = await browser.newPage({ viewport: { width, height } });
  await tab.goto(pathToFileURL(file).href);
  await tab.evaluate(() => document.fonts.ready);
  const buffer = await tab.screenshot({ type: 'png' });
  await tab.close();
  await rm(file, { force: true });
  return buffer;
}

async function main() {
  await icons();
  const cities = JSON.parse(
    await readFile(join(ROOT, 'data', 'open-meteo', 'cities.json'), 'utf8'),
  );
  const warsaw = cities.cities.find((city) => city.slug === 'warszawa');
  const cells = warsaw.forecast.eaqi.map(band);
  const browser = await chromium.launch();
  const og = await render(
    browser,
    page({
      width: 1200,
      height: 630,
      title: 'Czy możesz teraz otworzyć okno?',
      subtitle: 'Jakość powietrza godzina po godzinie, z prostą odpowiedzią.',
      caption: 'Warszawa: prognoza na 72 godziny',
      cells,
    }),
    1200,
    630,
  );
  await writeFile(join(PUBLIC, 'og-default.png'), og);
  const banner = await render(
    browser,
    page({
      width: 1600,
      height: 560,
      title: 'When is the air good enough to open the window',
      subtitle: 'Air quality where you are, hour by hour, with a plain answer.',
      caption: 'Warsaw: the 72-hour forecast',
      cells,
    }),
    1600,
    560,
  );
  await browser.close();
  await mkdir(join(ROOT, 'docs', 'readme'), { recursive: true });
  await sharp(banner)
    .webp({ quality: 88 })
    .toFile(join(ROOT, 'docs', 'readme', 'banner.webp'));
  console.log('Brand assets written: icons, favicon.ico, og-default.png, docs/readme/banner.webp');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
