/*
 * Head tags for a page: title, description, canonical address, hreflang
 * alternates for Polish and English, Open Graph and Twitter cards, and
 * optional JSON-LD. Every page calls usePageHead once.
 */

import { computed, type MaybeRefOrGetter, toValue } from 'vue';
import { useHead } from '@unhead/vue';
import { OG_IMAGE, SITE_NAME, SITE_URL } from '@/config';
import { pagePath, type Locale, type PageId } from '@/i18n';

interface PageHead {
  title: MaybeRefOrGetter<string>;
  description: MaybeRefOrGetter<string>;
  page: PageId;
  locale: MaybeRefOrGetter<Locale>;
  slug?: MaybeRefOrGetter<string | undefined>;
  jsonLd?: MaybeRefOrGetter<Record<string, unknown>[] | undefined>;
  noindex?: boolean;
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
      { property: 'og:locale', content: locale.value === 'pl' ? 'pl_PL' : 'en_GB' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: toValue(options.title) },
      { name: 'twitter:description', content: toValue(options.description) },
      { name: 'twitter:image', content: OG_IMAGE },
    ],
    link: links,
    script: () =>
      (toValue(options.jsonLd) ?? []).map((data) => ({
        type: 'application/ld+json',
        innerHTML: JSON.stringify(data).replace(/</g, '\\u003c'),
      })),
  });
}
