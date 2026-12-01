/*
 * Translations and localised addresses.
 *
 * Every visible string lives in lang/pl.json and lang/en.json under the same
 * keys. Polish is served at / and English at /en/; each page has a stable id
 * that maps to its address in both languages, which drives the language switch,
 * the hreflang links and the sitemap.
 */

import { computed } from 'vue';
import { useRoute } from 'vue-router';
import pl from '@lang/pl.json';
import en from '@lang/en.json';

export type Locale = 'pl' | 'en';
export type MessageKey = keyof typeof pl;
export type PageId = 'home' | 'map' | 'alerts' | 'about' | 'support' | 'station' | 'notFound';

export const LOCALES: Locale[] = ['pl', 'en'];

const MESSAGES: Record<Locale, Record<string, string>> = { pl, en };

export const PAGE_PATHS: Record<Exclude<PageId, 'notFound'>, Record<Locale, string>> = {
  home: { pl: '/', en: '/en/' },
  map: { pl: '/mapa/', en: '/en/map/' },
  alerts: { pl: '/alerty/', en: '/en/alerts/' },
  about: { pl: '/o-danych/', en: '/en/about/' },
  support: { pl: '/wsparcie/', en: '/en/support/' },
  station: { pl: '/stacje/', en: '/en/stations/' },
};

export function translate(
  locale: Locale,
  key: MessageKey,
  params: Record<string, string | number> = {},
): string {
  const template = MESSAGES[locale][key] ?? MESSAGES.pl[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function pagePath(page: PageId, locale: Locale, slug?: string): string {
  if (page === 'notFound') return PAGE_PATHS.home[locale];
  const base = PAGE_PATHS[page][locale];
  return slug ? `${base}${slug}/` : base;
}

export function localeFromPath(path: string): Locale {
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'pl';
}

export function useI18n() {
  const route = useRoute();
  const locale = computed<Locale>(
    () => (route.meta.locale as Locale | undefined) ?? localeFromPath(route.path),
  );
  const t = (key: MessageKey, params?: Record<string, string | number>) =>
    translate(locale.value, key, params);
  const path = (page: PageId, slug?: string) => pagePath(page, locale.value, slug);
  return { locale, t, path };
}
