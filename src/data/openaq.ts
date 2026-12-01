/*
 * The optional OpenAQ snapshot (data/openaq/latest.json). The job writes it
 * only when OPENAQ_API_KEY is set; until then the glob finds nothing and the
 * site labels the worldwide layer as not connected yet.
 */

export interface OpenAqReading {
  location: number | null;
  lat: number;
  lon: number;
  pm25: number;
  at: string;
}

interface Snapshot {
  fetchedAt: string;
  readings: OpenAqReading[];
}

const files = import.meta.glob<Snapshot>('/data/openaq/latest.json', { eager: true, import: 'default' });

const snapshot = Object.values(files)[0] ?? null;

export const OPENAQ_CONNECTED = snapshot !== null;
export const OPENAQ_FETCHED_AT = snapshot?.fetchedAt ?? null;
export const OPENAQ_READINGS: OpenAqReading[] = snapshot?.readings ?? [];
