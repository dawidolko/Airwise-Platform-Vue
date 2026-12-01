/*
 * Takes the README screenshots from the built site (dist/), served locally:
 * the home page and the map on desktop and mobile, in light and dark, into
 * docs/screenshots/ as WebP. The place choice is set from the first city so
 * the home page shows the answers, not only the picker.
 *
 *   npm run build && npm run screenshots
 */

import { mkdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { startServer } from '../../tests/e2e/serve.mjs';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = join(ROOT, 'docs', 'screenshots');
await mkdir(OUT, { recursive: true });

const server = await startServer(4191);
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch();

const SHOTS = [
  { name: 'home-light', path: '/', theme: 'light', size: [1440, 900] },
  { name: 'home-dark', path: '/', theme: 'dark', size: [1440, 900] },
  { name: 'forecast', path: '/', theme: 'light', size: [1440, 1500], choose: true },
  { name: 'map', path: '/map/', theme: 'light', size: [1440, 900], wait: 3500, loadMap: true },
  { name: 'about', path: '/about/', theme: 'light', size: [1440, 900] },
  { name: 'mobile-light', path: '/', theme: 'light', size: [390, 844] },
  { name: 'mobile-dark', path: '/', theme: 'dark', size: [390, 844], choose: true },
];

for (const shot of SHOTS) {
  const context = await browser.newContext({
    colorScheme: shot.theme,
    viewport: { width: shot.size[0], height: shot.size[1] },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(base + shot.path, { waitUntil: 'load' });
  await page.waitForSelector('h1');
  if (shot.loadMap) await page.getByRole('button', { name: /interaktywną mapę/ }).click();
  if (shot.choose) {
    await page.getByRole('button', { name: 'Warszawa' }).first().click();
    await page.waitForSelector('#hourly-title');
  }
  await page.waitForTimeout(shot.wait ?? 1500);
  const png = await page.screenshot();
  await sharp(png)
    .webp({ quality: 82 })
    .toFile(join(OUT, `${shot.name}.webp`));
  await context.close();
}

await browser.close();
server.close();
await rm(join(OUT, '.tmp'), { recursive: true, force: true });
console.log(`Screenshots written to ${OUT}`);
