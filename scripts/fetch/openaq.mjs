/*
 * OpenAQ job: the latest PM2.5 readings from stations around the world.
 *
 * Source: OpenAQ API v3 (api.openaq.org). It needs a free key, read from the
 * OPENAQ_API_KEY environment variable (a GitHub Actions secret, never
 * committed). Without the key the job logs one line and exits cleanly, and the
 * site labels the worldwide layer as not connected yet. With the key it reads
 * up to five pages of the latest PM2.5 values (five calls, well inside the free
 * limit of 60 a minute), keeps readings from the last 24 hours and writes
 * data/openaq/latest.json. Each value keeps its OpenAQ location id, so the
 * licence of the original provider can be looked up on openaq.org.
 */

import { getJson, logger, round1, writeSnapshot } from './lib.mjs';

const API = 'https://api.openaq.org/v3';
const OUTPUT = 'data/openaq/latest.json';
const PM25_PARAMETER = 2;
const PAGES = 5;
const log = logger('openaq');

/** Keeps a latest-value row only when it has coordinates, a plausible value and is under a day old. */
export function parseLatest(rows, now = Date.now()) {
  if (!Array.isArray(rows))
    throw new Error('OpenAQ response has no results list; the API shape changed');
  const kept = [];
  for (const row of rows) {
    const at = row?.datetime?.utc;
    const lat = row?.coordinates?.latitude;
    const lon = row?.coordinates?.longitude;
    const value = row?.value;
    if (typeof at !== 'string' || typeof lat !== 'number' || typeof lon !== 'number') continue;
    if (typeof value !== 'number' || value < 0 || value > 1500) continue;
    if (now - Date.parse(at) > 86_400_000) continue;
    kept.push({
      location: row.locationsId ?? null,
      lat: Math.round(lat * 1e4) / 1e4,
      lon: Math.round(lon * 1e4) / 1e4,
      pm25: round1(value),
      at,
    });
  }
  return kept;
}

async function run() {
  const key = process.env.OPENAQ_API_KEY;
  if (!key) {
    log('OPENAQ_API_KEY is not set; skipping OpenAQ (the site shows it as not connected yet)');
    return;
  }
  const rows = [];
  for (let page = 1; page <= PAGES; page += 1) {
    const payload = await getJson(
      `${API}/parameters/${PM25_PARAMETER}/latest?limit=1000&page=${page}`,
      {
        headers: { 'X-API-Key': key },
      },
    );
    const parsed = parseLatest(payload?.results);
    rows.push(...parsed);
    if (!Array.isArray(payload?.results) || payload.results.length < 1000) break;
  }
  const unique = [
    ...new Map(rows.map((row) => [row.location ?? `${row.lat},${row.lon}`, row])).values(),
  ];
  const target = await writeSnapshot(OUTPUT, {
    source: 'OpenAQ',
    sourceUrl: 'https://openaq.org/',
    licence: 'Licence set by each data provider; see the location on openaq.org',
    fetchedAt: new Date().toISOString(),
    readings: unique,
  });
  log(`wrote ${target}: ${unique.length} locations`);
}

if (import.meta.main) {
  run().catch((error) => {
    console.error(`[openaq] failed: ${error.message}`);
    process.exit(1);
  });
}
