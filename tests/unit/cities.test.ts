/*
 * The 18 cities: an old snapshot is replaced by a forecast the browser asks for,
 * a fresh one is left alone, and a failed request keeps what was there.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const HOUR = 3_600_000;

function answer(count: number, eaqi: number) {
  const time = [...Array(96).keys()].map((hour) =>
    new Date(Date.UTC(2027, 0, 2, hour)).toISOString().slice(0, 16),
  );
  const list = time.map(() => eaqi);
  const hourly = {
    time,
    european_aqi: list,
    pm2_5: list,
    pm10: list,
    nitrogen_dioxide: list,
    ozone: list,
  };
  return { ok: true, json: async () => Array.from({ length: count }, () => ({ hourly })) };
}

describe('refreshCities', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('replaces a snapshot older than two hours', async () => {
    const data = await import('@/data/cities');
    vi.setSystemTime(new Date('2027-01-02T10:20:00Z'));
    const request = vi.fn(async (_url: string) => answer(data.CITIES.length, 77));
    vi.stubGlobal('fetch', request);
    await data.refreshCities();
    expect(request).toHaveBeenCalledTimes(1);
    expect(data.citiesFetchedAt.value).toBe('2027-01-02T10:20:00.000Z');
    expect(data.cities.value.map((city) => city.name)).toEqual(
      data.CITIES.map((city) => city.name),
    );
    expect(data.cities.value[0]!.forecast.eaqi[0]).toBe(77);
    expect(data.cities.value[0]!.forecast.time[0]).toBe('2027-01-02T10:00:00Z');
    await data.refreshCities();
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('leaves a fresh snapshot alone', async () => {
    const data = await import('@/data/cities');
    vi.setSystemTime(new Date(new Date(data.CITIES_FETCHED_AT).getTime() + HOUR));
    const request = vi.fn();
    vi.stubGlobal('fetch', request);
    await data.refreshCities();
    expect(request).not.toHaveBeenCalled();
  });

  it('keeps the snapshot when the service fails or answers with too few places', async () => {
    const data = await import('@/data/cities');
    vi.setSystemTime(new Date('2027-01-02T10:20:00Z'));
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 503 })),
    );
    await data.refreshCities();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => answer(3, 77)),
    );
    await data.refreshCities();
    expect(data.citiesFetchedAt.value).toBe(data.CITIES_FETCHED_AT);
    expect(data.cities.value).toBe(data.CITIES);
  });
});
