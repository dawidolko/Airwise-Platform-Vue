/*
 * Builds the site photographs in public/images from public/credits.json: it
 * downloads each file from Wikimedia Commons (the file names and licences are
 * recorded there), resizes it to three widths and writes AVIF, WebP and JPEG
 * versions, plus a tiny base-colour value used as the placeholder background.
 *
 *   node .tools/scripts/build-images.mjs
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = join(ROOT, 'public', 'images');
const WIDTHS = [640, 1024, 1600];
const AGENT = 'Airwise/1.0 (+https://github.com/dawidolko/Airwise-Platform-Vue)';

await mkdir(OUT, { recursive: true });
const credits = JSON.parse(await readFile(join(ROOT, 'public', 'credits.json'), 'utf8'));

for (const image of credits.images) {
  const name = image.file.replaceAll(' ', '_');
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=2000`;
  const response = await fetch(url, { headers: { 'User-Agent': AGENT } });
  if (!response.ok) throw new Error(`${image.id}: HTTP ${response.status}`);
  const source = Buffer.from(await response.arrayBuffer());
  const meta = await sharp(source).metadata();
  const ratio = (meta.height ?? 1) / (meta.width ?? 1);
  image.width = 1600;
  image.height = Math.round(1600 * ratio);
  for (const width of WIDTHS) {
    const base = sharp(source).resize({ width, withoutEnlargement: true });
    const stem = join(OUT, `${image.id}-${width}`);
    await base.clone().avif({ quality: 46, effort: 6 }).toFile(`${stem}.avif`);
    await base.clone().webp({ quality: 70, effort: 6 }).toFile(`${stem}.webp`);
    await base.clone().jpeg({ quality: 72, mozjpeg: true }).toFile(`${stem}.jpg`);
  }
  console.log(`${image.id}: ${image.width}x${image.height}`);
}

await writeFile(join(ROOT, 'public', 'credits.json'), `${JSON.stringify(credits, null, 2)}\n`);
