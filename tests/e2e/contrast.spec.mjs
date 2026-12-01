/*
 * Measures the contrast of the white text over the hero photograph: the
 * browser renders the hero without its text, and for every text element in
 * the hero the lightest background pixel behind it is compared with white
 * text, as WCAG contrast ratios. The minimum for normal text is 4.5. Runs in
 * both locales and at phone and desktop widths.
 */

import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const external = process.env.TEST_BASE_URL;
const server = external ? null : await startServer(Number(process.env.PORT ?? 4173));
const base = external ?? `http://localhost:${server.address().port}`;
const browser = await chromium.launch();
let failed = 0;

const luminance = ([r, g, b]) => {
  const lin = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};

for (const [path, width, height] of [
  ['/', 1440, 900],
  ['/en/', 1440, 900],
  ['/', 390, 844],
  ['/en/', 360, 740],
]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForSelector('h1');
  await page.waitForTimeout(800);
  const boxes = await page.evaluate(() => {
    const hero = document.querySelector('section.hero');
    const out = [];
    for (const el of hero.querySelectorAll('.hero__eyebrow, h1, .hero__sub, .hero__credit')) {
      if (getComputedStyle(el).color !== 'rgb(255, 255, 255)' && !el.closest('.hero__credit'))
        continue;
      const r = el.getBoundingClientRect();
      out.push({ x: r.x, y: r.y, w: r.width, h: r.height, name: el.className || el.tagName });
    }
    document.querySelectorAll('.hero__main, .hero__widgets, .hero__credit').forEach((e) => {
      e.style.visibility = 'hidden';
    });
    return out;
  });
  const shot = await page.screenshot({ fullPage: true });
  const { default: sharp } = await import('sharp');
  const image = sharp(shot);
  const meta = await image.metadata();
  for (const box of boxes) {
    const left = Math.max(0, Math.floor(box.x));
    const top = Math.max(0, Math.floor(box.y + (await page.evaluate(() => scrollY))));
    const region = await sharp(shot)
      .extract({
        left,
        top: Math.min(top, meta.height - 2),
        width: Math.max(1, Math.min(Math.floor(box.w), meta.width - left)),
        height: Math.max(1, Math.min(Math.floor(box.h), meta.height - top - 1)),
      })
      .raw()
      .toBuffer({ resolveWithObject: true });
    let lightest = 0;
    const { data, info } = region;
    for (let i = 0; i < data.length; i += info.channels) {
      lightest = Math.max(lightest, luminance([data[i], data[i + 1], data[i + 2]]));
    }
    const ratio = 1.05 / (lightest + 0.05);
    const ok = ratio >= 4.5;
    if (!ok) failed += 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} ${width}px ${box.name}: ${ratio.toFixed(2)}:1`);
  }
  await context.close();
}

await browser.close();
server?.close();
process.exit(failed ? 1 : 0);
