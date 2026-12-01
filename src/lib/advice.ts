/*
 * The plain answers: when to air the room, when to go for a run and whether a
 * child should stay inside. They are computed on the device from the hourly
 * European Air Quality Index of the forecast, looking 24 hours ahead.
 *
 * Airing needs good or fair air (EAQI up to 40). Exercise outside is fine up
 * to moderate air (EAQI up to 60), looked for between 06:00 and 21:00 local
 * time. Children are the most sensitive group, so their answer turns at poor
 * air (above 60) and becomes "stay inside" at very poor air (above 80).
 */

import { bandFromEaqi, GOOD_FOR_AIRING, GOOD_FOR_EXERCISE, type Band } from './aqi';
import { currentHourIndex, type Forecast } from './forecast';

export const LOOKAHEAD_HOURS = 24;

export type AiringAdvice =
  | { kind: 'now'; until: string | null }
  | { kind: 'wait'; from: string }
  | { kind: 'brief'; at: string };

export interface RunAdvice {
  at: string;
  eaqi: number;
  band: Band;
  ok: boolean;
  isNow: boolean;
}

export type ChildAdvice =
  | { kind: 'fine' }
  | { kind: 'limit'; until: string | null }
  | { kind: 'indoors'; until: string | null };

export interface Advice {
  now: { time: string; eaqi: number; band: Band };
  airing: AiringAdvice;
  run: RunAdvice | null;
  child: ChildAdvice;
}

export function localHour(iso: string, timezone: string): number {
  const text = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    hourCycle: 'h23',
    timeZone: timezone,
  }).format(new Date(iso));
  return Number(text);
}

interface Hour {
  time: string;
  eaqi: number;
}

function window(forecast: Forecast, start: number): Hour[] {
  const hours: Hour[] = [];
  for (let i = start; i < Math.min(forecast.time.length, start + LOOKAHEAD_HOURS); i += 1) {
    const time = forecast.time[i];
    const eaqi = forecast.eaqi[i];
    if (time !== undefined && typeof eaqi === 'number') hours.push({ time, eaqi });
  }
  return hours;
}

export function computeAdvice(forecast: Forecast, now: Date = new Date()): Advice | null {
  const start = currentHourIndex(forecast, now);
  if (start < 0) return null;
  const hours = window(forecast, start);
  const current = hours[0];
  if (!current || current.time !== forecast.time[start]) return null;
  const currentBand = bandFromEaqi(current.eaqi) as Band;

  let airing: AiringAdvice;
  if (current.eaqi <= GOOD_FOR_AIRING) {
    const worse = hours.find((hour) => hour.eaqi > GOOD_FOR_AIRING);
    airing = { kind: 'now', until: worse?.time ?? null };
  } else {
    const better = hours.find((hour) => hour.eaqi <= GOOD_FOR_AIRING);
    if (better) airing = { kind: 'wait', from: better.time };
    else {
      const cleanest = hours.reduce((best, hour) => (hour.eaqi < best.eaqi ? hour : best), current);
      airing = { kind: 'brief', at: cleanest.time };
    }
  }

  const daytime = hours.filter((hour) => {
    const local = localHour(hour.time, forecast.timezone);
    return local >= 6 && local <= 21;
  });
  const bestRun = daytime.reduce<Hour | null>(
    (best, hour) => (best === null || hour.eaqi < best.eaqi ? hour : best),
    null,
  );
  const run: RunAdvice | null = bestRun
    ? {
        at: bestRun.time,
        eaqi: bestRun.eaqi,
        band: bandFromEaqi(bestRun.eaqi) as Band,
        ok: bestRun.eaqi <= GOOD_FOR_EXERCISE,
        isNow: bestRun.time === current.time,
      }
    : null;

  let child: ChildAdvice;
  if (current.eaqi <= GOOD_FOR_EXERCISE) child = { kind: 'fine' };
  else {
    const until = hours.find((hour) => hour.eaqi <= GOOD_FOR_EXERCISE)?.time ?? null;
    child = current.eaqi > 80 ? { kind: 'indoors', until } : { kind: 'limit', until };
  }

  return { now: { time: current.time, eaqi: current.eaqi, band: currentBand }, airing, run, child };
}

export function firstCrossing(
  forecast: Forecast,
  threshold: number,
  hoursAhead: number,
  now: Date = new Date(),
): { time: string; eaqi: number } | null {
  const start = currentHourIndex(forecast, now);
  if (start < 0) return null;
  for (let i = start; i < Math.min(forecast.time.length, start + hoursAhead + 1); i += 1) {
    const eaqi = forecast.eaqi[i];
    const time = forecast.time[i];
    if (typeof eaqi === 'number' && time !== undefined && eaqi > threshold) return { time, eaqi };
  }
  return null;
}
