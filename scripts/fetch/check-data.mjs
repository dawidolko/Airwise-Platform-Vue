/*
 * Checks the committed snapshots in data/ before they are built into the site:
 * the GIOŚ file must list at least 100 stations with ids and coordinates, the
 * Open-Meteo file must hold 18 cities with aligned hourly series, and the
 * optional OpenAQ file, when present, must have readings with coordinates.
 * A source that changes its shape fails here, not on the live site.
 *
 *   npm run check:data
 */

import { readSnapshot } from './lib.mjs';

const problems = [];
const fail = (message) => problems.push(message);

const gios = await readSnapshot('data/gios/current.json');
if (!gios) fail('data/gios/current.json is missing');
else {
  if (!Array.isArray(gios.stations) || gios.stations.length < 100)
    fail('GIOŚ: fewer than 100 stations');
  for (const station of gios.stations ?? []) {
    if (
      !Number.isInteger(station.id) ||
      typeof station.lat !== 'number' ||
      typeof station.lon !== 'number'
    ) {
      fail(`GIOŚ: station without id or coordinates (${JSON.stringify(station).slice(0, 80)})`);
      break;
    }
    if (station.lat < 48 || station.lat > 55.5 || station.lon < 13.5 || station.lon > 24.5) {
      fail(`GIOŚ: station ${station.id} lies outside Poland`);
      break;
    }
    if (typeof station.readings !== 'object' || station.readings === null) {
      fail(`GIOŚ: station ${station.id} has no readings object`);
      break;
    }
  }
  const withData = (gios.stations ?? []).filter(
    (s) => s.index?.level != null || Object.keys(s.readings ?? {}).length,
  );
  if (withData.length < 50) fail(`GIOŚ: only ${withData.length} stations have data`);
  if (Number.isNaN(Date.parse(gios.fetchedAt))) fail('GIOŚ: fetchedAt is not a date');
}

const cities = await readSnapshot('data/open-meteo/cities.json');
if (!cities) fail('data/open-meteo/cities.json is missing');
else {
  if (!Array.isArray(cities.cities) || cities.cities.length !== 18)
    fail('Open-Meteo: expected 18 cities');
  for (const city of cities.cities ?? []) {
    const series = city.forecast ?? {};
    const length = series.time?.length ?? 0;
    if (length < 24) fail(`Open-Meteo: ${city.slug} has only ${length} hours`);
    for (const key of ['eaqi', 'pm25', 'pm10', 'no2', 'o3']) {
      if (series[key]?.length !== length)
        fail(`Open-Meteo: ${city.slug} ${key} does not match the hours`);
    }
  }
}

const openaq = await readSnapshot('data/openaq/latest.json');
if (openaq) {
  if (!Array.isArray(openaq.readings)) fail('OpenAQ: readings is not a list');
  else if (openaq.readings.some((r) => typeof r.lat !== 'number' || typeof r.lon !== 'number')) {
    fail('OpenAQ: a reading has no coordinates');
  }
}

if (problems.length) {
  console.error(`Data check failed:\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(
  `Data check passed: ${gios.stations.length} GIOŚ stations, ${cities.cities.length} cities${openaq ? `, ${openaq.readings.length} OpenAQ readings` : ', OpenAQ not connected'}.`,
);
