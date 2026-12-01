/*
 * The forecast for the visitor's place, fetched from Open-Meteo in the
 * browser. A forecast younger than 30 minutes for the same coordinates is
 * reused, so moving between pages does not repeat the request.
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { fetchForecast, type Forecast } from '@/lib/forecast';
import type { Place } from './place';

const FRESH_MS = 30 * 60 * 1000;

export const useForecastStore = defineStore('forecast', () => {
  const forecast = ref<Forecast | null>(null);
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const fetchedAt = ref<string | null>(null);
  const key = ref<string | null>(null);
  let controller: AbortController | null = null;

  async function load(place: Place, force = false) {
    const nextKey = `${place.lat},${place.lon}`;
    const fresh = fetchedAt.value && Date.now() - Date.parse(fetchedAt.value) < FRESH_MS;
    if (!force && key.value === nextKey && fresh && forecast.value) return;
    controller?.abort();
    controller = new AbortController();
    status.value = 'loading';
    if (key.value !== nextKey) forecast.value = null;
    key.value = nextKey;
    try {
      forecast.value = await fetchForecast(place.lat, place.lon, place.timezone, controller.signal);
      fetchedAt.value = new Date().toISOString();
      status.value = 'ready';
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      status.value = 'error';
    }
  }

  return { forecast, status, fetchedAt, load };
});
