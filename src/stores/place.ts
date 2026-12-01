/*
 * The visitor's place: where the answers are for. It is chosen by the
 * browser's location, by a search, or by picking a city or a station, and kept
 * in this browser's storage only. Nothing about it is sent anywhere except the
 * rounded coordinates in the forecast request.
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { roundCoordinate } from '@/lib/geo';

export interface Place {
  name: string;
  lat: number;
  lon: number;
  timezone: string;
  kind: 'location' | 'search' | 'city' | 'station';
}

const KEY = 'airwise-place';

export const usePlaceStore = defineStore('place', () => {
  const place = ref<Place | null>(null);
  const restored = ref(false);

  function restore() {
    if (restored.value) return;
    restored.value = true;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Place | null;
      if (saved && typeof saved.lat === 'number' && typeof saved.lon === 'number')
        place.value = saved;
    } catch {
      place.value = null;
    }
  }

  function set(next: Place) {
    place.value = { ...next, lat: roundCoordinate(next.lat), lon: roundCoordinate(next.lon) };
    try {
      localStorage.setItem(KEY, JSON.stringify(place.value));
    } catch {
      return;
    }
  }

  function clear() {
    place.value = null;
    try {
      localStorage.removeItem(KEY);
    } catch {
      return;
    }
  }

  return { place, restored, restore, set, clear };
});
