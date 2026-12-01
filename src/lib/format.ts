/*
 * Formatting of times, numbers and distances for the two languages of the
 * site. Times are always shown in the time zone of the place they describe.
 */

import type { Locale } from '@/i18n';

const LOCALE_TAG: Record<Locale, string> = { pl: 'pl-PL', en: 'en-GB' };

export function formatHour(iso: string, timezone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: timezone,
  }).format(new Date(iso));
}

export function formatDayHour(iso: string, timezone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: timezone,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string, locale: Locale, timezone = 'Europe/Warsaw'): string {
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: timezone,
  }).format(new Date(iso));
}

export function dayKey(iso: string, timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date(iso));
}

export function isLaterDay(iso: string, reference: string, timezone: string): boolean {
  return dayKey(iso, timezone) !== dayKey(reference, timezone);
}

export function formatNumber(value: number | null | undefined, locale: Locale, digits = 0): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '–';
  return new Intl.NumberFormat(LOCALE_TAG[locale], {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatKm(km: number, locale: Locale): string {
  return `${formatNumber(km, locale, km < 10 ? 1 : 0)} km`;
}
