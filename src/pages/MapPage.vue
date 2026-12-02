<!--
  The map page: every GIOŚ station on a map in the colour of its Polish air
  quality index, a legend, the state of the worldwide OpenAQ layer, and the
  full station table that the map follows when it is filtered.
-->
<script setup lang="ts">
import { computed, nextTick, ref, shallowRef } from 'vue';
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { BANDS } from '@/lib/aqi';
import { formatDateTime, formatNumber } from '@/lib/format';
import { REPO_URL, SITE_URL } from '@/config';
import { GIOS_FETCHED_AT, STATIONS, type Station } from '@/data/stations';
import { OPENAQ_CONNECTED, OPENAQ_FETCHED_AT, OPENAQ_READINGS } from '@/data/openaq';
import StationMap from '@/components/StationMap.vue';
import StationPanel from '@/components/StationPanel.vue';
import PageLayout from '@/components/PageLayout.vue';
import PageHeader from '@/components/PageHeader.vue';
import NextSteps from '@/components/NextSteps.vue';
import StationTable from '@/components/StationTable.vue';
import SourceNote from '@/components/SourceNote.vue';
import BandLabel from '@/components/BandLabel.vue';

const { t, locale, path } = useI18n();
const visible = shallowRef<Station[]>(STATIONS);
const selected = ref<string | null>(null);
const selectedStation = computed(
  () => STATIONS.find((station) => station.slug === selected.value) ?? null,
);
const sections = computed(() => [
  { id: 'map', label: t('toc.map.map') },
  { id: 'stations', label: t('toc.map.stations') },
  { id: 'sources', label: t('toc.map.sources') },
]);

async function showOnMap(slug: string) {
  selected.value = slug;
  await nextTick();
  document.getElementById('map')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
}

const indexed = computed(() => STATIONS.filter((station) => station.index?.level != null).length);
const poor = computed(() => STATIONS.filter((station) => (station.index?.level ?? -1) >= 4).length);
const headStats = computed(() => [
  { value: formatNumber(STATIONS.length, locale.value), label: t('map.stat.stations') },
  { value: formatNumber(indexed.value, locale.value), label: t('map.stat.indexed') },
  { value: formatNumber(poor.value, locale.value), label: t('map.stat.bad') },
]);

usePageHead({
  title: () => t('map.title'),
  description: () => t('map.description'),
  page: 'map',
  locale,
  jsonLd: () => [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: t('map.datasetName'),
      description: t('map.description'),
      url: `${SITE_URL}${path('map')}`,
      inLanguage: locale.value,
      isAccessibleForFree: true,
      dateModified: GIOS_FETCHED_AT,
      spatialCoverage: { '@type': 'Place', name: 'Poland' },
      variableMeasured: ['Polish air quality index', 'PM2.5', 'PM10', 'NO2', 'O3'],
      creator: {
        '@type': 'GovernmentOrganization',
        name: 'Główny Inspektorat Ochrony Środowiska',
        url: 'https://www.gios.gov.pl/',
      },
      distribution: {
        '@type': 'DataDownload',
        encodingFormat: 'application/json',
        contentUrl: `${REPO_URL}/blob/main/data/gios/current.json`,
      },
    },
  ],
});
</script>

<template>
  <PageLayout :sections="sections">
    <template #header>
      <PageHeader
        :title="t('map.h1')"
        :kicker="t('map.kicker')"
        photo="band-limb"
        :stats="headStats"
        :lead="t('map.intro', { count: STATIONS.length, indexed })"
        :meta="
          t('page.data', {
            source: 'GIOŚ',
            updated: t('source.updated', { time: formatDateTime(GIOS_FETCHED_AT, locale) }),
          })
        "
      />
    </template>

    <section id="map" class="section section--first" :aria-label="t('map.region')">
      <div class="map-grid">
        <StationMap
          :stations="visible"
          :world="OPENAQ_READINGS"
          :selected="selected"
          @select="selected = $event"
        />
        <StationPanel :station="selectedStation" @clear="selected = null" />
      </div>

      <div class="legend" role="group" :aria-label="t('map.legend')">
        <span class="legend__title">{{ t('map.legend') }}:</span>
        <BandLabel v-for="band in BANDS" :key="band" :band="band" />
        <BandLabel :band="null" />
      </div>

      <p class="notice world">
        <template v-if="OPENAQ_CONNECTED">
          {{
            t('map.worldOn', {
              count: OPENAQ_READINGS.length,
              time: formatDateTime(OPENAQ_FETCHED_AT!, locale),
            })
          }}
        </template>
        <template v-else>{{ t('map.worldOff') }}</template>
      </p>
    </section>

    <section id="stations" class="section" aria-labelledby="table-title">
      <h2 id="table-title">{{ t('map.tableTitle') }}</h2>
      <p>{{ t('map.tableIntro') }}</p>
      <div class="table-body">
        <StationTable :stations="STATIONS" @filtered="visible = $event" @select="showOnMap" />
      </div>
    </section>

    <section id="sources" class="section" aria-labelledby="sources-title">
      <h2 id="sources-title">{{ t('toc.map.sources') }}</h2>
      <SourceNote
        :sources="[
          {
            name: t('source.gios'),
            url: 'https://powietrze.gios.gov.pl/',
            time: GIOS_FETCHED_AT,
            note: t('source.giosNote'),
          },
        ]"
      />
    </section>

    <NextSteps :pages="['alerts', 'about', 'support']" />
  </PageLayout>
</template>

<style scoped>
.section--first {
  margin-top: 1.5rem;
}

.map-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

@media (min-width: 48rem) {
  .map-grid {
    position: relative;
  }

  .map-grid > :deep(.station-panel) {
    position: absolute;
    top: 0.75rem;
    left: 0.75rem;
    z-index: 2;
    width: min(20rem, calc(100% - 6rem));
    max-height: calc(100% - 1.5rem);
    overflow: auto;
    box-shadow: 0 6px 24px rgb(0 0 0 / 22%);
  }
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.1rem;
  margin-top: 1rem;
  font-size: var(--step--1);
}

.legend__title {
  font-weight: 650;
}

.world {
  margin-top: 1.25rem;
  font-size: var(--step--1);
}

.table-body {
  margin-top: 1.25rem;
}
</style>
