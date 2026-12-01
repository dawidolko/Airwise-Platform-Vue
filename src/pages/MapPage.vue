<!--
  The map page: every GIOŚ station on a map in the colour of its Polish air
  quality index, a legend, the state of the worldwide OpenAQ layer, and the
  full station table that the map follows when it is filtered.
-->
<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { BANDS } from '@/lib/aqi';
import { formatDateTime } from '@/lib/format';
import { REPO_URL, SITE_URL } from '@/config';
import { GIOS_FETCHED_AT, STATIONS, type Station } from '@/data/stations';
import { OPENAQ_CONNECTED, OPENAQ_FETCHED_AT, OPENAQ_READINGS } from '@/data/openaq';
import StationMap from '@/components/StationMap.vue';
import StationTable from '@/components/StationTable.vue';
import SourceNote from '@/components/SourceNote.vue';
import BandLabel from '@/components/BandLabel.vue';

const { t, locale, path } = useI18n();
const visible = shallowRef<Station[]>(STATIONS);
const indexed = computed(() => STATIONS.filter((station) => station.index?.level != null).length);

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
  <div class="container">
    <header class="page-head">
      <h1>{{ t('map.h1') }}</h1>
      <p>{{ t('map.intro', { count: STATIONS.length, indexed }) }}</p>
    </header>

    <StationMap :stations="visible" :world="OPENAQ_READINGS" />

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

    <section class="section" aria-labelledby="table-title">
      <h2 id="table-title">{{ t('map.tableTitle') }}</h2>
      <p>{{ t('map.tableIntro') }}</p>
      <div class="table-body">
        <StationTable :stations="STATIONS" @filtered="visible = $event" />
      </div>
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
  </div>
</template>

<style scoped>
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
