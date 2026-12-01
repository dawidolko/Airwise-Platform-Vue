/*
 * Unit tests of the air quality scales and the geographic helpers: the band
 * borders of the European index, the Polish level mapping, the WHO ratio and
 * the distance and nearest-station helpers.
 */

import { describe, expect, it } from 'vitest';
import { bandFromEaqi, bandFromGiosLevel, ratioToGuideline } from '@/lib/aqi';
import { distanceKm, nearest, roundCoordinate } from '@/lib/geo';

describe('bandFromEaqi', () => {
  it('maps the band borders of the European index', () => {
    expect(bandFromEaqi(0)).toBe(0);
    expect(bandFromEaqi(20)).toBe(0);
    expect(bandFromEaqi(21)).toBe(1);
    expect(bandFromEaqi(40)).toBe(1);
    expect(bandFromEaqi(60)).toBe(2);
    expect(bandFromEaqi(80)).toBe(3);
    expect(bandFromEaqi(100)).toBe(4);
    expect(bandFromEaqi(101)).toBe(5);
  });

  it('returns null for missing or invalid values', () => {
    expect(bandFromEaqi(null)).toBeNull();
    expect(bandFromEaqi(undefined)).toBeNull();
    expect(bandFromEaqi(Number.NaN)).toBeNull();
    expect(bandFromEaqi(-1)).toBeNull();
  });
});

describe('bandFromGiosLevel', () => {
  it('accepts the levels 0 to 5 only', () => {
    expect(bandFromGiosLevel(0)).toBe(0);
    expect(bandFromGiosLevel(5)).toBe(5);
    expect(bandFromGiosLevel(6)).toBeNull();
    expect(bandFromGiosLevel(2.5)).toBeNull();
    expect(bandFromGiosLevel(null)).toBeNull();
  });
});

describe('ratioToGuideline', () => {
  it('divides by the WHO 2021 limit', () => {
    expect(ratioToGuideline('pm25', 30)).toBe(2);
    expect(ratioToGuideline('pm10', 45)).toBe(1);
    expect(ratioToGuideline('no2', null)).toBeNull();
  });
});

describe('geo', () => {
  const warsaw = { lat: 52.2297, lon: 21.0122 };
  const krakow = { lat: 50.0647, lon: 19.945 };

  it('measures the Warsaw to Krakow distance', () => {
    expect(Math.round(distanceKm(warsaw, krakow))).toBe(252);
  });

  it('finds the nearest accepted item', () => {
    const items = [
      { id: 'k', ...krakow },
      { id: 'w', ...warsaw },
    ];
    expect(nearest({ lat: 52.2, lon: 21 }, items)?.item.id).toBe('w');
    expect(nearest({ lat: 52.2, lon: 21 }, items, (item) => item.id !== 'w')?.item.id).toBe('k');
    expect(nearest(warsaw, [])).toBeNull();
  });

  it('rounds coordinates to about a kilometre', () => {
    expect(roundCoordinate(52.22977)).toBe(52.23);
  });
});
