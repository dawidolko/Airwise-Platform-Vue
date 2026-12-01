/*
 * Air quality scales used across Airwise.
 *
 * Two scales meet here. The European Air Quality Index (EAQI) comes with the
 * Open-Meteo forecast; its six bands start at 0, 20, 40, 60, 80 and 100. The
 * Polish index comes from GIOŚ stations as a level from 0 (very good) to 5
 * (very bad). Both are mapped onto the same six steps, so one colour ramp and
 * one set of words describe the air everywhere on the site. The WHO 2021 air
 * quality guidelines give the short-term limits the readings are compared with.
 */

export type Band = 0 | 1 | 2 | 3 | 4 | 5;

export type Pollutant = 'pm25' | 'pm10' | 'no2' | 'o3';

export const POLLUTANTS: Pollutant[] = ['pm25', 'pm10', 'no2', 'o3'];

export const EAQI_LIMITS = [20, 40, 60, 80, 100] as const;

export const BANDS: Band[] = [0, 1, 2, 3, 4, 5];

export function bandFromEaqi(eaqi: number | null | undefined): Band | null {
  if (typeof eaqi !== 'number' || !Number.isFinite(eaqi) || eaqi < 0) return null;
  const index = EAQI_LIMITS.findIndex((limit) => eaqi <= limit);
  return (index === -1 ? 5 : index) as Band;
}

export function bandFromGiosLevel(level: number | null | undefined): Band | null {
  if (typeof level !== 'number' || !Number.isInteger(level) || level < 0 || level > 5) return null;
  return level as Band;
}

export interface Guideline {
  value: number;
  averaging: '24h' | '8h';
}

export const WHO_GUIDELINES: Record<Pollutant, Guideline> = {
  pm25: { value: 15, averaging: '24h' },
  pm10: { value: 45, averaging: '24h' },
  no2: { value: 25, averaging: '24h' },
  o3: { value: 100, averaging: '8h' },
};

export function ratioToGuideline(
  pollutant: Pollutant,
  value: number | null | undefined,
): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return value / WHO_GUIDELINES[pollutant].value;
}

export const GOOD_FOR_AIRING = 40;
export const GOOD_FOR_EXERCISE = 60;
