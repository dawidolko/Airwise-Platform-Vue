/*
 * Browser alerts. While Airwise is open in a tab, the forecast for the saved
 * place is checked every 30 minutes; when the index crosses the chosen level
 * now, or within the chosen number of hours, a notification is shown (if the
 * visitor allowed them) and the message is announced on the page. There is no
 * server and no push service, so a closed tab sends nothing. Settings stay in
 * this browser's storage.
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { EAQI_LIMITS, bandFromEaqi, type Band } from '@/lib/aqi';
import { firstCrossing } from '@/lib/advice';
import { currentHourIndex } from '@/lib/forecast';
import { usePlaceStore } from './place';
import { useForecastStore } from './forecast';

export type AlertLevel = 2 | 3 | 4;
export type AlertAhead = 0 | 3 | 6;

export interface AlertSettings {
  enabled: boolean;
  level: AlertLevel;
  ahead: AlertAhead;
}

export interface AlertHit {
  time: string;
  eaqi: number;
  band: Band;
  isNow: boolean;
}

const KEY = 'airwise-alerts';
const CHECK_MS = 30 * 60 * 1000;

export const useAlertStore = defineStore('alerts', () => {
  const settings = ref<AlertSettings>({ enabled: false, level: 3, ahead: 3 });
  const lastCheck = ref<string | null>(null);
  const hit = ref<AlertHit | null>(null);
  const lastNotified = ref<string | null>(null);
  let timer: ReturnType<typeof setInterval> | null = null;
  let notifier: ((hit: AlertHit) => void) | null = null;

  function restore() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(KEY) ?? 'null',
      ) as Partial<AlertSettings> | null;
      if (saved) {
        settings.value = {
          enabled: saved.enabled === true,
          level: [2, 3, 4].includes(saved.level as number) ? (saved.level as AlertLevel) : 3,
          ahead: [0, 3, 6].includes(saved.ahead as number) ? (saved.ahead as AlertAhead) : 3,
        };
      }
    } catch {
      return;
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings.value));
    } catch {
      return;
    }
  }

  async function check() {
    const placeStore = usePlaceStore();
    const forecastStore = useForecastStore();
    if (!settings.value.enabled || !placeStore.place) return;
    await forecastStore.load(placeStore.place);
    const forecast = forecastStore.forecast;
    lastCheck.value = new Date().toISOString();
    if (!forecast) return;
    const threshold = EAQI_LIMITS[settings.value.level - 1] ?? 60;
    const crossing = firstCrossing(forecast, threshold, settings.value.ahead);
    if (!crossing) {
      hit.value = null;
      return;
    }
    const isNow = crossing.time === forecast.time[currentHourIndex(forecast)];
    hit.value = { ...crossing, band: bandFromEaqi(crossing.eaqi) as Band, isNow };
    const id = `${placeStore.place.lat},${placeStore.place.lon}:${crossing.time}`;
    if (lastNotified.value !== id) {
      lastNotified.value = id;
      notifier?.(hit.value);
    }
  }

  function start(onHit: (hit: AlertHit) => void) {
    notifier = onHit;
    stop();
    if (!settings.value.enabled) return;
    void check();
    timer = setInterval(() => void check(), CHECK_MS);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function update(next: Partial<AlertSettings>) {
    settings.value = { ...settings.value, ...next };
    save();
    if (notifier) start(notifier);
  }

  return { settings, lastCheck, hit, restore, update, check, start, stop };
});
