/*
 * The Open-Meteo snapshot for the 18 voivodeship capitals
 * (data/open-meteo/cities.json, written hourly by scripts/fetch/open-meteo.mjs)
 * as forecasts in the shape the advice functions expect.
 */

import snapshot from '@data/open-meteo/cities.json';
import type { Forecast } from '@/lib/forecast';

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
