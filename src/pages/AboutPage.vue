<!--
  About the data: each source with what it gives, how it is reached, its terms
  and whether it is connected; the rules behind the plain answers; the two
  air quality scales side by side; the WHO guidelines; privacy; accessibility;
  and the licence.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { BANDS, EAQI_LIMITS, POLLUTANTS, WHO_GUIDELINES } from '@/lib/aqi';
import { formatDateTime } from '@/lib/format';
import { REPO_URL } from '@/config';
import { GIOS_FETCHED_AT } from '@/data/stations';
import { CITIES_FETCHED_AT } from '@/data/cities';
import { OPENAQ_CONNECTED, OPENAQ_FETCHED_AT } from '@/data/openaq';
import BandLabel from '@/components/BandLabel.vue';
import ImageCredits from '@/components/ImageCredits.vue';
import PageLayout from '@/components/PageLayout.vue';
import PageHeader from '@/components/PageHeader.vue';
import NextSteps from '@/components/NextSteps.vue';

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

const sections = computed(() =>
  (
    [
      { id: 'sources', key: 'about.sources' },
      { id: 'rules', key: 'about.rules' },
      { id: 'scales', key: 'about.scales' },
      { id: 'who', key: 'about.who' },
      { id: 'privacy', key: 'about.privacy' },
      { id: 'accessibility', key: 'about.a11y' },
      { id: 'credits', key: 'credits.title' },
      { id: 'code', key: 'about.code' },
    ] as { id: string; key: MessageKey }[]
  ).map((item) => ({ id: item.id, label: t(item.key) })),
);
</script>

<template>
  <PageLayout :sections="sections">
    <template #header>
      <PageHeader
        :title="t('about.h1')"
        :kicker="t('about.kicker')"
        photo="band-babia"
        :lead="t('about.intro')"
      />
    </template>
    <div class="about__body-wrap">
      <section id="sources" v-reveal class="section" aria-labelledby="about-sources">
        <h2 id="about-sources">{{ t('about.sources') }}</h2>
        <div tabindex="0" class="table-wrap body">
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

      <section id="rules" v-reveal class="section" aria-labelledby="about-rules">
        <h2 id="about-rules">{{ t('about.rules') }}</h2>
        <ul class="body list">
          <li>{{ t('about.rule.airing') }}</li>
          <li>{{ t('about.rule.run') }}</li>
          <li>{{ t('about.rule.child') }}</li>
          <li>{{ t('about.rule.device') }}</li>
        </ul>
      </section>

      <section id="scales" v-reveal class="section" aria-labelledby="about-scales">
        <h2 id="about-scales">{{ t('about.scales') }}</h2>
        <p>{{ t('about.scalesText') }}</p>
        <div tabindex="0" class="table-wrap body">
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

      <section id="who" v-reveal class="section" aria-labelledby="about-who">
        <h2 id="about-who">{{ t('about.who') }}</h2>
        <p>{{ t('about.whoText') }}</p>
        <div tabindex="0" class="table-wrap body">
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

      <section id="privacy" v-reveal class="section" aria-labelledby="about-privacy">
        <h2 id="about-privacy">{{ t('about.privacy') }}</h2>
        <p class="body">{{ t('about.privacyText') }}</p>
        <p class="body">{{ t('about.privacyMap') }}</p>
      </section>

      <section id="accessibility" v-reveal class="section" aria-labelledby="about-a11y">
        <h2 id="about-a11y">{{ t('about.a11y') }}</h2>
        <p class="body">{{ t('about.a11yText') }}</p>
        <p class="body">{{ t('about.a11yPanel') }}</p>
        <p class="body">
          <a :href="`${REPO_URL}/issues`" rel="noopener noreferrer">{{ t('about.a11yReport') }}</a>
        </p>
      </section>

      <ImageCredits />

      <section id="code" v-reveal class="section" aria-labelledby="about-code">
        <h2 id="about-code">{{ t('about.code') }}</h2>
        <p class="body">
          {{ t('about.codeText') }}
          <a :href="REPO_URL" rel="noopener noreferrer">{{ t('about.codeLink') }}</a>
        </p>
      </section>
    </div>
    <NextSteps :pages="['map', 'alerts', 'support']" />
  </PageLayout>
</template>

<style scoped>
.body {
  margin-top: 1rem;
}

.list {
  padding-left: 1.2rem;
  display: grid;
  gap: 0.5rem;
  max-width: var(--measure);
}
</style>
