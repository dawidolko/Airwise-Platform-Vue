/*
 * Time phrases for the answers: "at 18:00", "tomorrow at 06:00", "from 13:00
 * tomorrow", or the weekday for later hours, always in the place's own time
 * zone and language.
 */

import { translate, type Locale } from '@/i18n';
import { dayKey, formatHour } from './format';

function dayOffset(iso: string, timezone: string, now: Date): number {
  const target = Date.parse(`${dayKey(iso, timezone)}T00:00:00Z`);
  const today = Date.parse(`${dayKey(now.toISOString(), timezone)}T00:00:00Z`);
  return Math.round((target - today) / 86_400_000);
}

export function whenPhrase(
  iso: string,
  timezone: string,
  locale: Locale,
  now: Date = new Date(),
): string {
  const time = formatHour(iso, timezone, locale);
  const offset = dayOffset(iso, timezone, now);
  if (offset <= 0) return translate(locale, 'when.today', { time });
  if (offset === 1) return translate(locale, 'when.tomorrow', { time });
  const day = new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-GB', {
    weekday: 'long',
    timeZone: timezone,
  }).format(new Date(iso));
  return translate(locale, 'when.later', { time, day });
}

export function whenShort(
  iso: string,
  timezone: string,
  locale: Locale,
  now: Date = new Date(),
): string {
  const time = formatHour(iso, timezone, locale);
  const offset = dayOffset(iso, timezone, now);
  if (offset <= 0) return time;
  if (offset === 1) return translate(locale, 'short.tomorrow', { time });
  const day = new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-GB', {
    weekday: 'short',
    timeZone: timezone,
  }).format(new Date(iso));
  return `${day} ${time}`;
}

export function whenFrom(
  iso: string,
  timezone: string,
  locale: Locale,
  now: Date = new Date(),
): string {
  const time = formatHour(iso, timezone, locale);
  const offset = dayOffset(iso, timezone, now);
  if (offset <= 0) return translate(locale, 'short.from', { time });
  if (offset === 1) return translate(locale, 'short.tomorrowFrom', { time });
  const day = new Intl.DateTimeFormat(locale === 'pl' ? 'pl-PL' : 'en-GB', {
    weekday: 'short',
    timeZone: timezone,
  }).format(new Date(iso));
  return `${day} ${translate(locale, 'short.from', { time })}`;
}
