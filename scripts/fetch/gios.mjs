/*
 * GIOŚ job: current air quality at every Polish monitoring station.
 *
 * Source: the public API of the Chief Inspectorate of Environmental Protection
 * (api.gios.gov.pl, v1, no key). One run reads the station list, the sensors of
 * each station (cached for a week, since they rarely change), the Polish air
 * quality index of every station and the last 30 hourly readings of its PM2.5,
 * PM10, NO2 and O3 sensors. The index and data services allow 1500 requests a
 * minute; this job stays near 400. The result is data/gios/current.json.
 *
 * The data are current, unverified measurements, and GIOŚ asks that the source
 * is named clearly wherever they are shown.
 *
 * The job fails without writing when the API changes its shape or when fewer
 * than half of the stations could be read, so a bad run keeps the last good
 * snapshot in place.
 * listOf: Returns the list under `key`, or throws when the API no longer has it.
 * parseStation: Maps one station record from station/findAll to the snapshot's shape.
 * parseSensors: Keeps the sensors for the four pollutants Airwise shows, keyed by pollutant.
 * parseIndex: Reads the overall index and the per-pollutant indexes from aqindex/getIndex.
 * summariseReadings: Turns the hourly readings of one sensor (newest first) into the latest value, the
 * 24-hour mean (only with at least 18 of 24 hours, the usual 75% rule) and, for ozone, the highest 8-hour
 * mean of the last day.
 */

import {
  createLimiter,
  getJson,
  logger,
  readSnapshot,
  round1,
  warsawToIso,
  writeSnapshot,
} from './lib.mjs';

const API = 'https://api.gios.gov.pl/pjp-api/v1/rest';
const SENSOR_CACHE = 'data/gios/sensors.json';
const OUTPUT = 'data/gios/current.json';
const SENSOR_CACHE_DAYS = 7;
const log = logger('gios');

export const POLLUTANTS = { 'PM2.5': 'pm25', PM10: 'pm10', NO2: 'no2', O3: 'o3' };

const INDEX_KEYS = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  no2: 'NO2',
  o3: 'O3',
};

export function listOf(payload, key) {
  const list = payload?.[key];
  if (!Array.isArray(list))
    throw new Error(`GIOŚ response has no "${key}" list; the API shape changed`);
  return list;
}

export function parseStation(raw) {
  const id = raw['Identyfikator stacji'];
  const lat = Number(raw['WGS84 φ N']);
  const lon = Number(raw['WGS84 λ E']);
  if (!Number.isInteger(id) || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error('GIOŚ station record is missing its id or coordinates; the API shape changed');
  }
  return {
    id,
    code: raw['Kod stacji'] ?? null,
    name: String(raw['Nazwa stacji'] ?? '').trim(),
    city: raw['Nazwa miasta'] ?? null,
    commune: raw['Gmina'] ?? null,
    district: raw['Powiat'] ?? null,
    voivodeship: typeof raw['Województwo'] === 'string' ? raw['Województwo'].toLowerCase() : null,
    street: raw['Ulica'] ?? null,
    lat: Math.round(lat * 1e5) / 1e5,
    lon: Math.round(lon * 1e5) / 1e5,
  };
}

export function parseSensors(list) {
  const sensors = {};
  for (const raw of list) {
    const key = POLLUTANTS[raw['Wskaźnik - kod']];
    const id = raw['Identyfikator stanowiska'];
    if (key && Number.isInteger(id)) sensors[key] = id;
  }
  return sensors;
}

export function parseIndex(payload) {
  const raw = payload?.AqIndex;
  if (!raw || typeof raw !== 'object')
    throw new Error('GIOŚ index response has no "AqIndex"; the API shape changed');
  const level = raw['Wartość indeksu'];
  const perPollutant = {};
  for (const [key, code] of Object.entries(INDEX_KEYS)) {
    const value = raw[`Wartość indeksu dla wskaźnika ${code}`];
    perPollutant[key] = Number.isInteger(value) && value >= 0 ? value : null;
  }
  return {
    level: Number.isInteger(level) && level >= 0 && level <= 5 ? level : null,
    calculatedAt: warsawToIso(raw['Data wykonania obliczeń indeksu']),
    valid: raw['Status indeksu ogólnego dla stacji pomiarowej'] === true,
    critical: raw['Kod zanieczyszczenia krytycznego'] ?? null,
    perPollutant,
  };
}

export function summariseReadings(list) {
  const hours = list
    .map((row) => ({
      at: warsawToIso(row['Data']),
      value: typeof row['Wartość'] === 'number' ? row['Wartość'] : null,
    }))
    .filter((row) => row.at !== null)
    .sort((a, b) => (a.at < b.at ? 1 : -1));
  const latestIndex = hours.findIndex((row) => row.value !== null);
  if (latestIndex === -1) return null;
  const latest = hours[latestIndex];
  const day = hours.slice(latestIndex, latestIndex + 24);
  const dayValues = day.map((row) => row.value).filter((value) => value !== null);
  const mean24 =
    dayValues.length >= 18
      ? dayValues.reduce((sum, value) => sum + value, 0) / dayValues.length
      : null;
  let max8h = null;
  for (let start = 0; start + 8 <= day.length; start += 1) {
    const window = day
      .slice(start, start + 8)
      .map((row) => row.value)
      .filter((value) => value !== null);
    if (window.length < 6) continue;
    const mean = window.reduce((sum, value) => sum + value, 0) / window.length;
    if (max8h === null || mean > max8h) max8h = mean;
  }
  return {
    value: round1(latest.value),
    at: latest.at,
    mean24: round1(mean24),
    max8h: round1(max8h),
  };
}

async function loadSensors(stations, limit) {
  const cache = (await readSnapshot(SENSOR_CACHE)) ?? { fetchedAt: null, stations: {} };
  const fresh =
    cache.fetchedAt && Date.now() - Date.parse(cache.fetchedAt) < SENSOR_CACHE_DAYS * 86_400_000;
  const missing = stations.filter((station) => !cache.stations[station.id]);
  if (fresh && missing.length === 0) {
    log(`sensors: using the cache from ${cache.fetchedAt}`);
    return cache.stations;
  }
  const todo = fresh ? missing : stations;
  log(`sensors: reading ${todo.length} stations`);
  const result = fresh ? { ...cache.stations } : {};
  await Promise.all(
    todo.map((station) =>
      limit(async () => {
        try {
          const payload = await getJson(`${API}/station/sensors/${station.id}?size=50`);
          result[station.id] = parseSensors(
            listOf(payload, 'Lista stanowisk pomiarowych dla podanej stacji'),
          );
        } catch (error) {
          log(`sensors: station ${station.id} skipped (${error.message})`);
        }
      }),
    ),
  );
  const ids = new Set(stations.map((station) => String(station.id)));
  const kept = Object.fromEntries(Object.entries(result).filter(([id]) => ids.has(id)));
  await writeSnapshot(SENSOR_CACHE, {
    fetchedAt: fresh ? cache.fetchedAt : new Date().toISOString(),
    stations: kept,
  });
  return kept;
}

async function run() {
  const started = Date.now();
  const limit = createLimiter({ concurrency: 4, gapMs: 150 });
  const list = listOf(await getJson(`${API}/station/findAll?size=500`), 'Lista stacji pomiarowych');
  const stations = list.map(parseStation);
  log(`stations: ${stations.length}`);
  if (stations.length < 100)
    throw new Error(`only ${stations.length} stations listed; refusing to write`);

  const sensors = await loadSensors(stations, limit);
  let failures = 0;

  const results = await Promise.all(
    stations.map(async (station) => {
      const readings = {};
      let index = null;
      try {
        index = parseIndex(await limit(() => getJson(`${API}/aqindex/getIndex/${station.id}`)));
      } catch (error) {
        if (String(error.message).includes('shape changed')) throw error;
        failures += 1;
        log(`index: station ${station.id} skipped (${error.message})`);
      }
      const own = sensors[station.id] ?? {};
      await Promise.all(
        Object.entries(own).map(async ([key, sensorId]) => {
          try {
            const payload = await limit(() => getJson(`${API}/data/getData/${sensorId}?size=30`));
            const summary = summariseReadings(listOf(payload, 'Lista danych pomiarowych'));
            if (summary) readings[key] = summary;
          } catch (error) {
            if (String(error.message).includes('shape changed')) throw error;
            log(`data: sensor ${sensorId} skipped (${error.message})`);
          }
        }),
      );
      return { ...station, index, readings };
    }),
  );

  if (failures > stations.length / 2) {
    throw new Error(
      `${failures} of ${stations.length} stations failed; keeping the previous snapshot`,
    );
  }

  const withData = results.filter(
    (station) => station.index?.level != null || Object.keys(station.readings).length,
  );
  const target = await writeSnapshot(OUTPUT, {
    source: 'GIOŚ, Główny Inspektorat Ochrony Środowiska',
    sourceUrl: 'https://powietrze.gios.gov.pl/',
    licence: 'Public sector information; current data are not verified',
    fetchedAt: new Date().toISOString(),
    stations: results.sort((a, b) => a.id - b.id),
  });
  log(
    `wrote ${target}: ${results.length} stations, ${withData.length} with data, ${Math.round((Date.now() - started) / 1000)} s`,
  );
}

if (import.meta.main) {
  run().catch((error) => {
    console.error(`[gios] failed: ${error.message}`);
    process.exit(1);
  });
}
