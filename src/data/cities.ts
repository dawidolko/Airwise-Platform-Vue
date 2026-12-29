/*
 * The Open-Meteo snapshot for the 18 voivodeship capitals
 * (data/open-meteo/cities.json, written hourly by scripts/fetch/open-meteo.mjs)
 * as forecasts in the shape the advice functions expect.
 *
 * GitHub skips many of the hourly runs, so the snapshot can be hours old. The
 * pages start from it (the prerendered HTML and the first render stay equal),
 * and refreshCities() then replaces it with a forecast asked for by the browser
 * when it is older than MAX_AGE_HOURS. A failed request keeps the snapshot.
 */

import snapshot from '@data/open-meteo/cities.json';
import { ref, shallowRef } from 'vue';
import { fetchForecasts, type Forecast } from '@/lib/forecast';

export interface City {
  slug: string;
  name: string;
  lat: number;
  lon: number;
  forecast: Forecast;
}

interface Snapshot {
  fetchedAt: string;
  cities: { slug: string; name: string; lat: number; lon: number; forecast: Omit<Forecast, 'timezone'> }[];
}

const data = snapshot as unknown as Snapshot;

export const CITIES_FETCHED_AT = data.fetchedAt;

export const CITIES: City[] = data.cities.map((city) => ({
  ...city,
  forecast: { ...city.forecast, timezone: 'Europe/Warsaw' },
}));

export const cities = shallowRef<City[]>(CITIES);
export const citiesFetchedAt = ref(CITIES_FETCHED_AT);

const MAX_AGE_HOURS = 2;
let running = false;

export async function refreshCities(): Promise<void> {
  const age = Date.now() - new Date(citiesFetchedAt.value).getTime();
  if (running || age < MAX_AGE_HOURS * 3_600_000) return;
  running = true;
  try {
    const forecasts = await fetchForecasts(CITIES, 'Europe/Warsaw');
    cities.value = CITIES.map((city, index) => ({ ...city, forecast: forecasts[index]! }));
    citiesFetchedAt.value = new Date().toISOString();
  } catch {
    return;
  } finally {
    running = false;
  }
}
