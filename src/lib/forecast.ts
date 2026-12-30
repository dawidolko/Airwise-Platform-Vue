/*
 * The hourly forecast as Airwise uses it, and the client for Open-Meteo.
 *
 * Every forecast holds UTC timestamps and the time zone of its place, so hours
 * are always shown as local time where the place is, whoever looks at them.
 * The browser asks Open-Meteo directly (the service allows it and needs no
 * key); the coordinates are rounded to about a kilometre first.
 */

import { roundCoordinate } from './geo';

export interface Forecast {
  timezone: string;
  time: string[];
  eaqi: (number | null)[];
  pm25: (number | null)[];
  pm10: (number | null)[];
  no2: (number | null)[];
  o3: (number | null)[];
}

export const FORECAST_HOURS = 72;

const AIR_QUALITY_API = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';

const VARIABLES = {
  european_aqi: 'eaqi',
  pm2_5: 'pm25',
  pm10: 'pm10',
  nitrogen_dioxide: 'no2',
  ozone: 'o3',
} as const;

interface OpenMeteoHourly {
  time?: string[];
  [variable: string]: (number | null)[] | string[] | undefined;
}

interface OpenMeteoPayload {
  hourly?: OpenMeteoHourly;
}

export function fromOpenMeteo(
  payload: OpenMeteoPayload,
  timezone: string,
  now: Date = new Date(),
): Forecast {
  const hourly = payload.hourly;
  if (!hourly || !Array.isArray(hourly.time)) throw new Error('forecast-shape');
  const times = hourly.time.map((time) => `${time}:00Z`);
  const hourStart = new Date(now);
  hourStart.setUTCMinutes(0, 0, 0);
  const fromIso = hourStart.toISOString().replace('.000Z', 'Z');
  const first = Math.max(
    0,
    times.findIndex((time) => time >= fromIso),
  );
  const pick = (variable: keyof typeof VARIABLES) => {
    const list = (hourly[variable] as (number | null)[] | undefined) ?? [];
    return list.slice(first, first + FORECAST_HOURS).map((value) => {
      if (typeof value !== 'number') return null;
      return variable === 'european_aqi' ? Math.round(value) : Math.round(value * 10) / 10;
    });
  };
  return {
    timezone,
    time: times.slice(first, first + FORECAST_HOURS),
    eaqi: pick('european_aqi'),
    pm25: pick('pm2_5'),
    pm10: pick('pm10'),
    no2: pick('nitrogen_dioxide'),
    o3: pick('ozone'),
  };
}

export async function fetchForecasts(
  places: { lat: number; lon: number }[],
  timezone: string,
  signal?: AbortSignal,
): Promise<Forecast[]> {
  const params = new URLSearchParams({
    latitude: places.map((place) => roundCoordinate(place.lat)).join(','),
    longitude: places.map((place) => roundCoordinate(place.lon)).join(','),
    hourly: Object.keys(VARIABLES).join(','),
    timezone: 'GMT',
    forecast_days: '4',
  });
  const response = await fetch(`${AIR_QUALITY_API}?${params}`, { signal });
  if (!response.ok) throw new Error(`forecast-http-${response.status}`);
  const payload = (await response.json()) as OpenMeteoPayload | OpenMeteoPayload[];
  const locations = Array.isArray(payload) ? payload : [payload];
  if (locations.length !== places.length) throw new Error('forecast-shape');
  return locations.map((location) => fromOpenMeteo(location, timezone));
}

export async function fetchForecast(
  lat: number,
  lon: number,
  timezone: string,
  signal?: AbortSignal,
): Promise<Forecast> {
  const [forecast] = await fetchForecasts([{ lat, lon }], timezone, signal);
  return forecast!;
}

export interface PlaceResult {
  id: number;
  name: string;
  region: string | null;
  country: string | null;
  lat: number;
  lon: number;
  timezone: string;
}

interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  country?: string;
  admin1?: string;
}

export async function searchPlaces(
  query: string,
  language: string,
  signal?: AbortSignal,
): Promise<PlaceResult[]> {
  const params = new URLSearchParams({ name: query, count: '6', language, format: 'json' });
  const response = await fetch(`${GEOCODING_API}?${params}`, { signal });
  if (!response.ok) throw new Error(`geocoding-http-${response.status}`);
  const payload = (await response.json()) as { results?: GeocodingResult[] };
  return (payload.results ?? []).map((result) => ({
    id: result.id,
    name: result.name,
    region: result.admin1 ?? null,
    country: result.country ?? null,
    lat: result.latitude,
    lon: result.longitude,
    timezone: result.timezone ?? 'UTC',
  }));
}

export function currentHourIndex(forecast: Forecast, now: Date = new Date()): number {
  const nowIso = now.toISOString();
  let index = -1;
  for (let i = 0; i < forecast.time.length; i += 1) {
    const time = forecast.time[i];
    if (time !== undefined && time <= nowIso) index = i;
  }
  if (index === -1 && forecast.time.length > 0) return 0;
  if (index === forecast.time.length - 1 && forecast.time.length > 1) return -1;
  return index;
}
