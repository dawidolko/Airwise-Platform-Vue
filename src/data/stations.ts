/*
 * The GIOŚ snapshot (data/gios/current.json, written hourly by the job in
 * scripts/fetch/gios.mjs) as typed station records with their page slugs.
 */

import snapshot from '@data/gios/current.json';
import type { Pollutant } from '@/lib/aqi';
import { stationSlug } from '@/lib/slug';

export interface StationReading {
  value: number | null;
  at: string;
  mean24: number | null;
  max8h: number | null;
}

export interface StationIndex {
  level: number | null;
  calculatedAt: string | null;
  valid: boolean;
  critical: string | null;
  perPollutant: Partial<Record<Pollutant, number | null>>;
}

export interface Station {
  id: number;
  code: string | null;
  name: string;
  city: string | null;
  commune: string | null;
  district: string | null;
  voivodeship: string | null;
  street: string | null;
  lat: number;
  lon: number;
  index: StationIndex | null;
  readings: Partial<Record<Pollutant, StationReading>>;
  slug: string;
}

interface Snapshot {
  fetchedAt: string;
  stations: Omit<Station, 'slug'>[];
}

const data = snapshot as unknown as Snapshot;

export const GIOS_FETCHED_AT = data.fetchedAt;

export const STATIONS: Station[] = data.stations.map((station) => ({
  ...station,
  slug: stationSlug(station.id, station.name),
}));

export const VOIVODESHIPS: string[] = [
  ...new Set(STATIONS.map((station) => station.voivodeship).filter((name): name is string => !!name)),
].sort((a, b) => a.localeCompare(b, 'pl'));

export function stationById(id: number): Station | undefined {
  return STATIONS.find((station) => station.id === id);
}

export function hasData(station: Station): boolean {
  return station.index?.level != null || Object.keys(station.readings).length > 0;
}

export function latestUpdate(station: Station): string | null {
  const times = Object.values(station.readings)
    .map((reading) => reading?.at)
    .filter((time): time is string => !!time);
  if (station.index?.calculatedAt) times.push(station.index.calculatedAt);
  return times.sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null;
}
