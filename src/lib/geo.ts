/*
 * Small geographic helpers: the great-circle distance between two points and
 * the nearest station to a place. Coordinates are rounded before they leave
 * the device, so a request to the forecast service never carries a precise
 * position.
 */

export interface Point {
  lat: number;
  lon: number;
}

const EARTH_RADIUS_KM = 6371;

export function distanceKm(a: Point, b: Point): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function nearest<T extends Point>(
  origin: Point,
  items: T[],
  accept: (item: T) => boolean = () => true,
): { item: T; km: number } | null {
  let best: { item: T; km: number } | null = null;
  for (const item of items) {
    if (!accept(item)) continue;
    const km = distanceKm(origin, item);
    if (!best || km < best.km) best = { item, km };
  }
  return best;
}

export function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}
