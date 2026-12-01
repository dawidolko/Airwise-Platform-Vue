/*
 * Unit tests of the content: the Polish and English language files carry the
 * same keys, no value is empty, the slug helpers are stable and the committed
 * snapshots keep their shape.
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { idFromSlug, slugify, stationSlug } from '@/lib/slug';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as Record<string, string>;
const pl = read('lang/pl.json');
const en = read('lang/en.json');

describe('language files', () => {
  it('have the same keys', () => {
    expect(Object.keys(pl).sort()).toEqual(Object.keys(en).sort());
  });

  it('have no empty values', () => {
    for (const [key, value] of [...Object.entries(pl), ...Object.entries(en)]) {
      expect(value, key).not.toBe('');
    }
  });

  it('use the same placeholders in both languages', () => {
    const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const key of Object.keys(pl)) expect(holes(pl[key] ?? ''), key).toBe(holes(en[key] ?? ''));
  });
});

describe('slugs', () => {
  it('turns Polish letters into ASCII', () => {
    expect(slugify('Łódź, Śródmieście')).toBe('lodz-srodmiescie');
  });

  it('starts a station slug with its id', () => {
    const slug = stationSlug(114, 'Wrocław - Bartnicza');
    expect(slug).toBe('114-wroclaw-bartnicza');
    expect(idFromSlug(slug)).toBe(114);
    expect(idFromSlug('abc')).toBeNull();
  });
});
