/*
 * Open-Meteo job: the hourly air quality forecast for the 18 Polish
 * voivodeship capitals, for the next 72 hours.
 *
 * Source: the Open-Meteo Air Quality API (air-quality-api.open-meteo.com, no
 * key, CC BY 4.0, free for non-commercial use under 10,000 calls a day). All
 * cities go in one request, so a run costs one call. The forecast for a
 * visitor's own place is not fetched here: the browser asks Open-Meteo for it
 * directly. The result is data/open-meteo/cities.json, which gives the home page
 * and the city overview real numbers before anyone picks a place.
 * parseForecast: Cuts one Open-Meteo location (requested with timezone=GMT) down to the hours from `fromIso`
 * on, at most `hours` long, with ISO UTC timestamps.
 */

import { getJson, logger, round1, writeSnapshot } from './lib.mjs';

const API = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const OUTPUT = 'data/open-meteo/cities.json';
const HOURS = 72;
const log = logger('open-meteo');

export const CITIES = [
  { slug: 'warszawa', name: 'Warszawa', lat: 52.2297, lon: 21.0122 },
  { slug: 'krakow', name: 'Kraków', lat: 50.0647, lon: 19.945 },
  { slug: 'lodz', name: 'Łódź', lat: 51.7592, lon: 19.456 },
  { slug: 'wroclaw', name: 'Wrocław', lat: 51.1079, lon: 17.0385 },
  { slug: 'poznan', name: 'Poznań', lat: 52.4064, lon: 16.9252 },
  { slug: 'gdansk', name: 'Gdańsk', lat: 54.352, lon: 18.6466 },
  { slug: 'szczecin', name: 'Szczecin', lat: 53.4285, lon: 14.5528 },
  { slug: 'bydgoszcz', name: 'Bydgoszcz', lat: 53.1235, lon: 18.0084 },
  { slug: 'torun', name: 'Toruń', lat: 53.0138, lon: 18.5984 },
  { slug: 'lublin', name: 'Lublin', lat: 51.2465, lon: 22.5684 },
  { slug: 'bialystok', name: 'Białystok', lat: 53.1325, lon: 23.1688 },
  { slug: 'katowice', name: 'Katowice', lat: 50.2649, lon: 19.0238 },
  { slug: 'gorzow-wielkopolski', name: 'Gorzów Wielkopolski', lat: 52.7368, lon: 15.2288 },
  { slug: 'zielona-gora', name: 'Zielona Góra', lat: 51.9356, lon: 15.5062 },
  { slug: 'kielce', name: 'Kielce', lat: 50.8661, lon: 20.6286 },
  { slug: 'olsztyn', name: 'Olsztyn', lat: 53.7784, lon: 20.4801 },
  { slug: 'opole', name: 'Opole', lat: 50.6751, lon: 17.9213 },
  { slug: 'rzeszow', name: 'Rzeszów', lat: 50.0412, lon: 21.9991 },
];

export const VARIABLES = {
  european_aqi: 'eaqi',
  pm2_5: 'pm25',
  pm10: 'pm10',
  nitrogen_dioxide: 'no2',
  ozone: 'o3',
};

export function parseForecast(location, fromIso, hours = HOURS) {
  const hourly = location?.hourly;
  if (!hourly || !Array.isArray(hourly.time))
    throw new Error('Open-Meteo response has no hourly.time; the API shape changed');
  for (const variable of Object.keys(VARIABLES)) {
    if (!Array.isArray(hourly[variable]))
      throw new Error(`Open-Meteo response has no hourly.${variable}; the API shape changed`);
  }
  const times = hourly.time.map((time) => `${time}:00Z`);
  const first = Math.max(
    0,
    times.findIndex((time) => time >= fromIso),
  );
  const slice = (list) => list.slice(first, first + hours);
  const result = { time: slice(times) };
  for (const [variable, key] of Object.entries(VARIABLES)) {
    result[key] = slice(hourly[variable]).map((value) =>
      key === 'eaqi' ? (value == null ? null : Math.round(value)) : round1(value),
    );
  }
  return result;
}

async function run() {
  const now = new Date();
  now.setUTCMinutes(0, 0, 0);
  const fromIso = now.toISOString().replace('.000Z', 'Z');
  const params = new URLSearchParams({
    latitude: CITIES.map((city) => city.lat).join(','),
    longitude: CITIES.map((city) => city.lon).join(','),
    hourly: Object.keys(VARIABLES).join(','),
    timezone: 'GMT',
    forecast_days: '4',
  });
  const payload = await getJson(`${API}?${params}`);
  const locations = Array.isArray(payload) ? payload : [payload];
  if (locations.length !== CITIES.length)
    throw new Error(`expected ${CITIES.length} locations, got ${locations.length}`);
  const cities = CITIES.map((city, index) => ({
    ...city,
    forecast: parseForecast(locations[index], fromIso),
  }));
  const target = await writeSnapshot(OUTPUT, {
    source: 'Open-Meteo Air Quality API (CAMS European air quality forecast)',
    sourceUrl: 'https://open-meteo.com/en/docs/air-quality-api',
    licence: 'CC BY 4.0',
    fetchedAt: new Date().toISOString(),
    cities,
  });
  log(`wrote ${target}: ${cities.length} cities, ${cities[0].forecast.time.length} hours each`);
}

if (import.meta.main) {
  run().catch((error) => {
    console.error(`[open-meteo] failed: ${error.message}`);
    process.exit(1);
  });
}
