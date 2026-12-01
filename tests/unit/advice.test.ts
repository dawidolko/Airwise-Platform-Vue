/*
 * Unit tests of the plain answers and of the forecast parser: airing, the
 * best hour to run, the child advice, the first threshold crossing and the
 * Open-Meteo payload shape.
 */

import { describe, expect, it } from 'vitest';
import { computeAdvice, firstCrossing } from '@/lib/advice';
import { currentHourIndex, fromOpenMeteo, type Forecast } from '@/lib/forecast';

function forecastOf(eaqi: number[]): Forecast {
  const start = Date.UTC(2026, 11, 1, 6);
  const time = eaqi.map((_, i) =>
    new Date(start + i * 3_600_000).toISOString().replace('.000Z', 'Z'),
  );
  const blank = eaqi.map(() => null);
  return { timezone: 'UTC', time, eaqi, pm25: blank, pm10: blank, no2: blank, o3: blank };
}

const NOW = new Date('2026-12-01T06:30:00Z');

describe('computeAdvice', () => {
  it('says to air now while the air is good, until it worsens', () => {
    const advice = computeAdvice(forecastOf([20, 30, 70, 70, 20]), NOW);
    expect(advice?.airing).toEqual({ kind: 'now', until: '2026-12-01T08:00:00Z' });
    expect(advice?.child.kind).toBe('fine');
  });

  it('says to wait for the first good hour', () => {
    const advice = computeAdvice(forecastOf([70, 70, 30, 30, 30]), NOW);
    expect(advice?.airing).toEqual({ kind: 'wait', from: '2026-12-01T08:00:00Z' });
    expect(advice?.child.kind).toBe('limit');
  });

  it('suggests a brief airing at the cleanest hour when it never gets good', () => {
    const advice = computeAdvice(forecastOf([90, 70, 55, 80, 90]), NOW);
    expect(advice?.airing).toEqual({ kind: 'brief', at: '2026-12-01T08:00:00Z' });
  });

  it('keeps a child indoors at very poor air', () => {
    const advice = computeAdvice(forecastOf([90, 90, 50, 50, 50]), NOW);
    expect(advice?.child).toEqual({ kind: 'indoors', until: '2026-12-01T08:00:00Z' });
  });

  it('picks the cleanest daytime hour for a run', () => {
    const advice = computeAdvice(forecastOf([50, 30, 40, 20, 60]), NOW);
    expect(advice?.run).toMatchObject({ at: '2026-12-01T09:00:00Z', eaqi: 20, ok: true });
  });

  it('returns null when the forecast has run out', () => {
    expect(computeAdvice(forecastOf([20, 20]), new Date('2026-12-02T00:00:00Z'))).toBeNull();
  });
});

describe('firstCrossing', () => {
  it('finds the first hour above a threshold within the horizon', () => {
    const forecast = forecastOf([20, 30, 70, 90, 20]);
    expect(firstCrossing(forecast, 60, 6, NOW)).toEqual({ time: '2026-12-01T08:00:00Z', eaqi: 70 });
    expect(firstCrossing(forecast, 95, 6, NOW)).toBeNull();
  });
});

describe('fromOpenMeteo', () => {
  it('starts at the current hour and rounds the values', () => {
    const payload = {
      hourly: {
        time: ['2026-12-01T05:00', '2026-12-01T06:00', '2026-12-01T07:00'],
        european_aqi: [10, 22.4, 31.6],
        pm2_5: [1, 2.26, 3],
        pm10: [1, 2, 3],
        nitrogen_dioxide: [1, 2, 3],
        ozone: [1, 2, 3],
      },
    };
    const forecast = fromOpenMeteo(payload, 'Europe/Warsaw', NOW);
    expect(forecast.time[0]).toBe('2026-12-01T06:00:00Z');
    expect(forecast.eaqi).toEqual([22, 32]);
    expect(forecast.pm25[0]).toBe(2.3);
  });

  it('rejects a payload without hourly data', () => {
    expect(() => fromOpenMeteo({}, 'UTC', NOW)).toThrow('forecast-shape');
  });
});

describe('currentHourIndex', () => {
  it('returns the last hour not after now', () => {
    expect(currentHourIndex(forecastOf([1, 2, 3, 4]), NOW)).toBe(0);
    expect(currentHourIndex(forecastOf([1, 2, 3, 4]), new Date('2026-12-01T08:10:00Z'))).toBe(2);
  });
});
