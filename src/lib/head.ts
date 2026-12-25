/*
 * Head tags for a page: title, description, canonical address, hreflang
 * alternates for Polish and English, Open Graph and Twitter cards, and
 * optional JSON-LD, plus a BreadcrumbList when the page passes its trail
 * (the same trail PageCrumbs shows). Every page calls usePageHead once.
 * fit() picks the first of several wordings whose length suits a title or
 * a description.
 */

import { computed, type MaybeRefOrGetter, toValue } from 'vue';
import { useHead } from '@unhead/vue';
import { OG_IMAGE, SITE_NAME, SITE_URL } from '@/config';
import { pagePath, type Locale, type PageId } from '@/i18n';
import { serializeJsonLd } from '@/lib/json-ld';

export interface Crumb {
  name: string;
  path: string;
}

interface PageHead {
  title: MaybeRefOrGetter<string>;
  description: MaybeRefOrGetter<string>;
  page: PageId;
  locale: MaybeRefOrGetter<Locale>;
  slug?: MaybeRefOrGetter<string | undefined>;
  jsonLd?: MaybeRefOrGetter<Record<string, unknown>[] | undefined>;
  crumbs?: MaybeRefOrGetter<Crumb[] | undefined>;
  noindex?: boolean;
}

export function fit(candidates: string[], min: number, max: number): string {
  const inRange = candidates.find((text) => text.length >= min && text.length <= max);
  if (inRange) return inRange;
  return candidates.find((text) => text.length <= max) ?? candidates[candidates.length - 1] ?? '';
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

export function usePageHead(options: PageHead) {
  const url = (locale: Locale) =>
    `${SITE_URL}${pagePath(options.page, locale, toValue(options.slug))}`;
  const locale = computed(() => toValue(options.locale));
  const links = computed(() =>
    options.page === 'notFound'
      ? []
      : [
          { rel: 'canonical', href: url(locale.value) },
          { rel: 'alternate', hreflang: 'pl', href: url('pl') },
          { rel: 'alternate', hreflang: 'en', href: url('en') },
          { rel: 'alternate', hreflang: 'x-default', href: url('pl') },
        ],
  );
  useHead({
    htmlAttrs: { lang: locale },
    title: () => toValue(options.title),
    meta: () => [
      { name: 'description', content: toValue(options.description) },
      ...(options.noindex ? [{ name: 'robots', content: 'noindex' }] : []),
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:title', content: toValue(options.title) },
      { property: 'og:description', content: toValue(options.description) },
      { property: 'og:url', content: url(locale.value) },
      { property: 'og:image', content: OG_IMAGE },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content:
          locale.value === 'pl'
            ? 'Strona główna Airwise: indeks jakości powietrza i pomiary najbliższej stacji w Warszawie'
            : 'The home page of Airwise in Polish: the air quality index and the nearest station in Warsaw',
      },
      { property: 'og:locale', content: locale.value === 'pl' ? 'pl_PL' : 'en_GB' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: toValue(options.title) },
      { name: 'twitter:description', content: toValue(options.description) },
      { name: 'twitter:image', content: OG_IMAGE },
    ],
    link: links,
    script: () => {
      const crumbs = toValue(options.crumbs) ?? [];
      const items = [...(toValue(options.jsonLd) ?? [])];
      if (crumbs.length) items.push(breadcrumbLd(crumbs));
      return items.map((data) => ({
        type: 'application/ld+json',
        innerHTML: serializeJsonLd(data),
      }));
    },
  });
}
