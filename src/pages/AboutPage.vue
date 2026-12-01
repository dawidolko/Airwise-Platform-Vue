<!--
  About the data: each source with what it gives, how it is reached, its terms
  and whether it is connected; the rules behind the plain answers; the two
  air quality scales side by side; the WHO guidelines; privacy; accessibility;
  and the licence.
-->
<script setup lang="ts">
import { useI18n, type MessageKey } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { BANDS, EAQI_LIMITS, POLLUTANTS, WHO_GUIDELINES } from '@/lib/aqi';
import { formatDateTime } from '@/lib/format';
import { REPO_URL } from '@/config';
import { GIOS_FETCHED_AT } from '@/data/stations';
import { CITIES_FETCHED_AT } from '@/data/cities';
import { OPENAQ_CONNECTED, OPENAQ_FETCHED_AT } from '@/data/openaq';
import BandLabel from '@/components/BandLabel.vue';

const { t, locale } = useI18n();

usePageHead({
  title: () => t('about.title'),
  description: () => t('about.description'),
  page: 'about',
  locale,
});

const sources = [
  {
    name: 'GIOŚ API',
    url: 'https://powietrze.gios.gov.pl/pjp/content/api',
    what: 'about.gios.what',
    access: 'about.access.public',
    terms: 'about.gios.terms',
    connected: true,
    time: GIOS_FETCHED_AT,
  },
  {
    name: 'Open-Meteo Air Quality API',
    url: 'https://open-meteo.com/en/docs/air-quality-api',
    what: 'about.openMeteo.what',
    access: 'about.access.public',
    terms: 'about.openMeteo.terms',
    connected: true,
    time: CITIES_FETCHED_AT,
  },
  {
    name: 'OpenAQ API v3',
    url: 'https://docs.openaq.org/',
    what: 'about.openaq.what',
    access: 'about.access.key',
    terms: 'about.openaq.terms',
    connected: OPENAQ_CONNECTED,
    time: OPENAQ_FETCHED_AT,
  },
] as const;

function status(connected: boolean, time: string | null) {
  if (!connected) return t('about.status.waiting');
  const base = t('about.status.connected');
  return time
    ? `${base}, ${t('source.updated', { time: formatDateTime(time, locale.value) })}`
    : base;
}

function eaqiRange(band: number) {
  const low = band === 0 ? 0 : EAQI_LIMITS[band - 1];
  const high = EAQI_LIMITS[band];
  return high === undefined ? `> ${low}` : `${low}–${high}`;
}

const toc: { id: string; key: MessageKey }[] = [
  { id: 'about-sources', key: 'about.sources' },
  { id: 'about-rules', key: 'about.rules' },
  { id: 'about-scales', key: 'about.scales' },
  { id: 'about-who', key: 'about.who' },
  { id: 'about-privacy', key: 'about.privacy' },
  { id: 'about-a11y', key: 'about.a11y' },
  { id: 'about-code', key: 'about.code' },
];
</script>

<template>
  <div class="container about">
    <header class="page-head">
      <h1>{{ t('about.h1') }}</h1>
      <p>{{ t('about.intro') }}</p>
    </header>

    <div class="about__layout">
      <nav class="about__side" :aria-label="t('a11y.sidebar')">
        <details open>
          <summary>{{ t('a11y.sidebar') }}</summary>
          <ul>
            <li v-for="item in toc" :key="item.id">
              <a :href="`#${item.id}`">{{ t(item.key) }}</a>
            </li>
          </ul>
        </details>
      </nav>
      <div class="about__body-wrap">
        <section class="section" aria-labelledby="about-sources">
          <h2 id="about-sources">{{ t('about.sources') }}</h2>
          <div class="table-wrap body">
            <table>
              <caption class="visually-hidden">
                {{
                  t('about.sources')
                }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{{ t('about.col.source') }}</th>
                  <th scope="col">{{ t('about.col.what') }}</th>
                  <th scope="col">{{ t('about.col.access') }}</th>
                  <th scope="col">{{ t('about.col.terms') }}</th>
                  <th scope="col">{{ t('about.col.status') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="source in sources" :key="source.name">
                  <th scope="row">
                    <a :href="source.url" rel="noopener noreferrer">{{ source.name }}</a>
                  </th>
                  <td>{{ t(source.what as MessageKey) }}</td>
                  <td>{{ t(source.access as MessageKey) }}</td>
                  <td>{{ t(source.terms as MessageKey) }}</td>
                  <td>{{ status(source.connected, source.time) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="body">{{ t('about.refresh') }}</p>
        </section>

        <section class="section" aria-labelledby="about-rules">
          <h2 id="about-rules">{{ t('about.rules') }}</h2>
          <ul class="body list">
            <li>{{ t('about.rule.airing') }}</li>
            <li>{{ t('about.rule.run') }}</li>
            <li>{{ t('about.rule.child') }}</li>
            <li>{{ t('about.rule.device') }}</li>
          </ul>
        </section>

        <section class="section" aria-labelledby="about-scales">
          <h2 id="about-scales">{{ t('about.scales') }}</h2>
          <p>{{ t('about.scalesText') }}</p>
          <div class="table-wrap body">
            <table>
              <caption class="visually-hidden">
                {{
                  t('about.scales')
                }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{{ t('about.col.band') }}</th>
                  <th scope="col" class="num">{{ t('about.col.eaqi') }}</th>
                  <th scope="col">{{ t('about.col.polish') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="band in BANDS" :key="band">
                  <th scope="row"><BandLabel :band="band" /></th>
                  <td class="num">{{ eaqiRange(band) }}</td>
                  <td>{{ t(`about.polish.${band}` as MessageKey) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="section" aria-labelledby="about-who">
          <h2 id="about-who">{{ t('about.who') }}</h2>
          <p>{{ t('about.whoText') }}</p>
          <div class="table-wrap body">
            <table>
              <caption class="visually-hidden">
                {{
                  t('about.who')
                }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{{ t('readings.pollutant') }}</th>
                  <th scope="col" class="num">{{ t('about.col.guideline') }}</th>
                  <th scope="col">{{ t('about.col.averaging') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="key in POLLUTANTS" :key="key">
                  <th scope="row">
                    {{ t(`pollutant.${key}` as MessageKey) }}
                    <span class="muted">({{ t(`pollutant.${key}.about` as MessageKey) }})</span>
                  </th>
                  <td class="num">{{ WHO_GUIDELINES[key].value }} {{ t('unit') }}</td>
                  <td>
                    {{
                      WHO_GUIDELINES[key].averaging === '8h'
                        ? t('readings.max8h')
                        : t('readings.mean24')
                    }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="section" aria-labelledby="about-privacy">
          <h2 id="about-privacy">{{ t('about.privacy') }}</h2>
          <p class="body">{{ t('about.privacyText') }}</p>
          <p class="body">{{ t('about.privacyMap') }}</p>
        </section>

        <section id="accessibility" class="section" aria-labelledby="about-a11y">
          <h2 id="about-a11y">{{ t('about.a11y') }}</h2>
          <p class="body">{{ t('about.a11yText') }}</p>
          <p class="body">{{ t('about.a11yPanel') }}</p>
          <p class="body">
            <a :href="`${REPO_URL}/issues`" rel="noopener noreferrer">{{
              t('about.a11yReport')
            }}</a>
          </p>
        </section>

        <section class="section" aria-labelledby="about-code">
          <h2 id="about-code">{{ t('about.code') }}</h2>
          <p class="body">
            {{ t('about.codeText') }}
            <a :href="REPO_URL" rel="noopener noreferrer">{{ t('about.codeLink') }}</a>
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.body {
  margin-top: 1rem;
}

.about__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.about__side summary {
  min-height: 44px;
  display: flex;
  align-items: center;
  font-weight: 650;
  cursor: pointer;
}

.about__side ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.1rem;
}

.about__side a {
  display: flex;
  align-items: center;
  min-height: 36px;
  padding: 0 0.6rem;
  border-radius: var(--radius-sm);
  text-decoration: none;
  color: var(--ink);
}

.about__side a:hover {
  background: var(--surface);
}

@media (min-width: 62rem) {
  .about__layout {
    grid-template-columns: 14rem minmax(0, 1fr);
    gap: 2.5rem;
  }

  .about__side {
    position: sticky;
    top: 1rem;
  }

  .about__side summary {
    pointer-events: none;
  }
}

.list {
  padding-left: 1.2rem;
  display: grid;
  gap: 0.5rem;
  max-width: var(--measure);
}
</style>
