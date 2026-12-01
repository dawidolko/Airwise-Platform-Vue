<!--
  One GIOŚ station: its Polish air quality index, its latest readings against
  the WHO guidelines, and the Open-Meteo forecast for the station's own point,
  fetched in the browser. The station can be made the visitor's place. Every
  station has this page in Polish and in English, prerendered from the snapshot.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { bandFromGiosLevel } from '@/lib/aqi';
import { fetchForecast, type Forecast } from '@/lib/forecast';
import { formatDateTime } from '@/lib/format';
import { idFromSlug } from '@/lib/slug';
import { SITE_URL } from '@/config';
import { latestUpdate, stationById } from '@/data/stations';
import { usePlaceStore } from '@/stores/place';
import { useSkyStore } from '@/stores/sky';
import StationReadings from '@/components/StationReadings.vue';
import ForecastChart from '@/components/ForecastChart.vue';
import SourceNote from '@/components/SourceNote.vue';
import BandLabel from '@/components/BandLabel.vue';
import PageLayout from '@/components/PageLayout.vue';
import NextSteps from '@/components/NextSteps.vue';
import NotFoundPage from './NotFoundPage.vue';

const route = useRoute();
const { t, locale, path } = useI18n();
const placeStore = usePlaceStore();
const skyStore = useSkyStore();

const sections = computed(() => [
  { id: 'readings', label: t('toc.station.readings') },
  { id: 'forecast', label: t('toc.station.forecast') },
]);

const slug = computed(() => (typeof route.params.slug === 'string' ? route.params.slug : ''));
const station = computed(() => {
  const id = idFromSlug(slug.value);
  return id === null ? undefined : stationById(id);
});
const stationName = computed(() => station.value?.name ?? '');
const band = computed(() => bandFromGiosLevel(station.value?.index?.level));
const updated = computed(() => (station.value ? latestUpdate(station.value) : null));
const forecast = ref<Forecast | null>(null);
const forecastStatus = ref<'loading' | 'ready' | 'error'>('loading');
const fetchedAt = ref<string | null>(null);
const saved = ref(false);

function regionLabel(name: string | null) {
  if (!name) return '';
  return name.charAt(0).toLocaleUpperCase('pl') + name.slice(1);
}

const where = computed(() => {
  const s = station.value;
  if (!s) return '';
  return [s.city, regionLabel(s.voivodeship)].filter(Boolean).join(', ');
});

usePageHead({
  title: () =>
    station.value ? t('stationPage.title', { name: station.value.name }) : t('notFound.title'),
  description: () =>
    station.value
      ? t('stationPage.description', { name: station.value.name, city: station.value.city ?? '' })
      : t('notFound.text'),
  page: 'station',
  locale,
  slug,
  noindex: !station.value,
  jsonLd: () =>
    station.value
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Airwise',
                item: `${SITE_URL}${path('home')}`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: t('nav.map'),
                item: `${SITE_URL}${path('map')}`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: station.value.name,
                item: `${SITE_URL}${path('station', station.value.slug)}`,
              },
            ],
          },
        ]
      : [],
});

async function loadForecast() {
  const s = station.value;
  if (!s) return;
  forecastStatus.value = 'loading';
  try {
    forecast.value = await fetchForecast(s.lat, s.lon, 'Europe/Warsaw');
    fetchedAt.value = new Date().toISOString();
    forecastStatus.value = 'ready';
  } catch {
    forecastStatus.value = 'error';
  }
}

watch(band, (next) => skyStore.set(next), { immediate: true });
onBeforeUnmount(() => skyStore.set(null));
onMounted(loadForecast);
watch(slug, () => {
  saved.value = false;
  forecast.value = null;
  void loadForecast();
});

function useAsPlace() {
  const s = station.value;
  if (!s) return;
  placeStore.set({
    name: s.name,
    lat: s.lat,
    lon: s.lon,
    timezone: 'Europe/Warsaw',
    kind: 'station',
  });
  saved.value = true;
}
</script>

<template>
  <NotFoundPage v-if="!station" />
  <PageLayout v-else :sections="sections">
    <template #header>
      <nav class="crumbs" :aria-label="t('stationPage.crumbs')">
        <RouterLink :to="path('map')">{{ t('nav.map') }}</RouterLink>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{{ station.name }}</span>
      </nav>
      <header class="page-head station-head">
        <h1>{{ station.name }}</h1>
        <p>
          {{ where }}<template v-if="station.street">, {{ station.street }}</template>
        </p>
        <p class="station-head__index">
          <span>{{ t('station.index') }}:</span>
          <BandLabel :band="band" />
        </p>
        <p v-if="station.index?.calculatedAt" class="station-head__time">
          {{
            t('stationPage.indexAt', { time: formatDateTime(station.index.calculatedAt, locale) })
          }}
        </p>
        <p v-else class="station-head__time">{{ t('station.noIndex') }}</p>
        <p class="station-head__action">
          <button type="button" class="button" @click="useAsPlace">
            {{ t('stationPage.setPlace') }}
          </button>
        </p>
        <p v-if="saved" class="station-head__saved" role="status">
          {{ t('stationPage.placeSet', { name: station.name }) }}
          <RouterLink :to="path('home')">{{ t('stationPage.toHome') }}</RouterLink>
        </p>
      </header>
    </template>

    <section
      id="readings"
      v-reveal
      class="section section--first"
      aria-labelledby="station-readings"
    >
      <StationReadings :station="station" />
      <SourceNote
        :sources="[
          {
            name: t('source.gios'),
            url: 'https://powietrze.gios.gov.pl/',
            time: updated,
            note: t('source.giosNote'),
          },
        ]"
      />
    </section>

    <section id="forecast" v-reveal class="section" aria-labelledby="station-forecast">
      <h2 id="station-forecast">{{ t('stationPage.forecast') }}</h2>
      <p>{{ t('stationPage.forecastIntro') }}</p>
      <div class="section-body">
        <ForecastChart v-if="forecast" :forecast="forecast" :place="stationName" />
        <p v-else-if="forecastStatus === 'error'" class="notice">
          {{ t('forecast.error') }}
          <button type="button" class="button button--quiet" @click="loadForecast">
            {{ t('forecast.retry') }}
          </button>
        </p>
        <p v-else class="muted" role="status">
          {{ t('forecast.loading', { place: stationName }) }}
        </p>
      </div>
      <SourceNote
        v-if="forecast"
        :sources="[
          {
            name: t('source.openMeteo'),
            url: 'https://open-meteo.com/en/docs/air-quality-api',
            time: fetchedAt,
            timeLabel: 'fetched',
          },
        ]"
      />
    </section>

    <NextSteps :pages="['map', 'alerts', 'about']" />
  </PageLayout>
</template>

<style scoped>
.section--first {
  margin-top: 1.5rem;
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding-top: 1.5rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.crumbs a {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
}

.station-head {
  padding-top: 1.5rem;
}

.station-head h1 {
  max-width: 20ch;
}

.station-head__index {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--font-display);
  font-variation-settings: 'SOFT' 100;
  font-size: var(--step-2);
  color: var(--ink);
}

.station-head__time {
  font-size: var(--step--1);
  margin-top: 0.4rem;
}

.station-head__action {
  margin-top: 1.5rem;
}

.station-head__saved {
  font-size: var(--step-0);
  color: var(--ink);
}

.section-body {
  margin-top: 1.25rem;
}
</style>
