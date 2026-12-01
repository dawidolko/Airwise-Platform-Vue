<!--
  The home page. Before a place is chosen it asks the question and offers the
  place picker, with the voivodeship capitals underneath. Once a place is set,
  the headline becomes the answer for it, the sky takes the colour of the air,
  and the page shows the 72-hour ribbon, the three everyday decisions, the
  hour-by-hour chart and the nearest GIOŚ station compared with WHO guidelines.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { MapPin } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { computeAdvice } from '@/lib/advice';
import { bandFromGiosLevel } from '@/lib/aqi';
import { nearest } from '@/lib/geo';
import { formatKm } from '@/lib/format';
import { whenPhrase } from '@/lib/when';
import { useNow } from '@/lib/now';
import { SITE_URL, SKYBOARD_URL } from '@/config';
import { CITIES_FETCHED_AT } from '@/data/cities';
import { STATIONS, hasData, latestUpdate } from '@/data/stations';
import { usePlaceStore } from '@/stores/place';
import { useForecastStore } from '@/stores/forecast';
import { useSkyStore } from '@/stores/sky';
import PlacePicker from '@/components/PlacePicker.vue';
import HorizonRibbon from '@/components/HorizonRibbon.vue';
import DecisionList from '@/components/DecisionList.vue';
import ForecastChart from '@/components/ForecastChart.vue';
import StationReadings from '@/components/StationReadings.vue';
import HeroLive from '@/components/HeroLive.vue';
import CityTable from '@/components/CityTable.vue';
import SourceNote from '@/components/SourceNote.vue';
import BandLabel from '@/components/BandLabel.vue';

const { t, locale, path } = useI18n();
const placeStore = usePlaceStore();
const forecastStore = useForecastStore();
const skyStore = useSkyStore();
const now = useNow(CITIES_FETCHED_AT);
const picking = ref(false);
const heading = ref<HTMLElement | null>(null);

usePageHead({
  title: () => t('home.title'),
  description: () => t('home.description'),
  page: 'home',
  locale,
  jsonLd: () => [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Airwise',
      url: `${SITE_URL}${path('home')}`,
      inLanguage: locale.value,
      description: t('home.description'),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Airwise',
      url: `${SITE_URL}${path('home')}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      inLanguage: ['pl', 'en'],
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
      author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' },
    },
  ],
});

const place = computed(() => placeStore.place);
const placeName = computed(() => {
  if (!place.value) return '';
  return place.value.kind === 'location' ? t('place.myLocation') : place.value.name;
});
const forecast = computed(() => (place.value ? forecastStore.forecast : null));
const advice = computed(() => (forecast.value ? computeAdvice(forecast.value, now.value) : null));

watch(
  place,
  (next) => {
    if (next) void forecastStore.load(next);
  },
  { immediate: true },
);

watch(
  advice,
  (next) => {
    skyStore.set(next?.now.band ?? null);
  },
  { immediate: true },
);

onBeforeUnmount(() => skyStore.set(null));

const when = (iso: string) =>
  whenPhrase(iso, place.value?.timezone ?? 'Europe/Warsaw', locale.value, now.value);

const headline = computed(() => {
  const a = advice.value?.airing;
  if (!a) return t('home.question');
  if (a.kind === 'now') return t('answer.open');
  if (a.kind === 'wait') return t('answer.shut');
  return t('answer.shutToday');
});

const subline = computed(() => {
  const a = advice.value?.airing;
  if (!place.value) return t('home.intro');
  if (forecastStore.status === 'loading' && !a)
    return t('forecast.loading', { place: placeName.value });
  if (forecastStore.status === 'error') return t('forecast.error');
  if (!a) return forecastStore.status === 'ready' ? t('forecast.stale') : t('home.intro');
  if (a.kind === 'now')
    return a.until ? t('answer.worse', { when: when(a.until) }) : t('answer.allDay');
  if (a.kind === 'wait') return t('answer.clears', { when: when(a.from) });
  return t('answer.brief', { when: when(a.at) });
});

const station = computed(() => {
  if (!place.value) return null;
  const found = nearest(place.value, STATIONS, hasData);
  return found && found.km <= 30 ? found : null;
});

const reporting = STATIONS.filter(hasData).length;

const stationSources = computed(() =>
  station.value
    ? [
        {
          name: t('source.gios'),
          url: 'https://powietrze.gios.gov.pl/',
          time: latestUpdate(station.value.item),
          note: t('source.giosNote'),
        },
      ]
    : [],
);

function chosen() {
  picking.value = false;
  heading.value?.focus();
}

function chooseFromTable() {
  chosen();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
</script>

<template>
  <div>
    <section class="hero container" :class="{ 'hero--split': !place }" aria-labelledby="home-title">
      <div class="hero__main">
        <p v-if="place" class="hero__place">
          <MapPin :size="18" aria-hidden="true" />
          <span>{{ placeName }}</span>
          <button
            type="button"
            class="hero__change"
            :aria-expanded="picking ? 'true' : 'false'"
            aria-controls="place-picker"
            @click="picking = !picking"
          >
            {{ t('place.change') }}
          </button>
        </p>
        <h1 id="home-title" ref="heading" tabindex="-1">{{ headline }}</h1>
        <p class="hero__sub" aria-live="polite">{{ subline }}</p>
        <p v-if="forecastStore.status === 'error' && place" class="hero__retry">
          <button
            type="button"
            class="button button--quiet"
            @click="forecastStore.load(place, true)"
          >
            {{ t('forecast.retry') }}
          </button>
        </p>
        <div v-if="!place || picking" id="place-picker" class="hero__picker panel">
          <h2 class="hero__picker-title">{{ t('place.pickerTitle') }}</h2>
          <PlacePicker @chosen="chosen" />
          <p class="hero__cities">
            <a href="#cities">{{ t('place.orCity') }}</a>
          </p>
        </div>
      </div>
      <HeroLive v-if="!place" :now="now" class="hero__live" />
      <div v-if="forecast && advice" class="hero__ribbon">
        <h2 class="visually-hidden">{{ t('ribbon.title') }}</h2>
        <HorizonRibbon :forecast="forecast" />
      </div>
    </section>

    <div class="container">
      <DecisionList v-if="advice && place" :advice="advice" :timezone="place.timezone" />

      <section v-if="place && forecast" class="section" aria-labelledby="hourly-title">
        <h2 id="hourly-title">{{ t('chart.title') }}</h2>
        <p>{{ t('chart.intro', { place: placeName }) }}</p>
        <ForecastChart :forecast="forecast" :place="placeName" class="section__body" />
        <SourceNote
          :sources="[
            {
              name: t('source.openMeteo'),
              url: 'https://open-meteo.com/en/docs/air-quality-api',
              time: forecastStore.fetchedAt,
              timeLabel: 'fetched',
            },
          ]"
        />
      </section>

      <section v-if="place" class="section" aria-labelledby="station-title">
        <h2 id="station-title">{{ t('station.nearest') }}</h2>
        <template v-if="station">
          <p class="station-line">
            <RouterLink :to="path('station', station.item.slug)" class="station-line__name">{{
              station.item.name
            }}</RouterLink>
            <span class="muted">{{
              t('station.distance', { km: formatKm(station.km, locale) })
            }}</span>
          </p>
          <p class="station-line">
            {{ t('station.index') }}:
            <BandLabel :band="bandFromGiosLevel(station.item.index?.level)" />
          </p>
          <div class="section__body">
            <StationReadings :station="station.item" :heading-level="3" />
          </div>
          <SourceNote :sources="stationSources" />
        </template>
        <p v-else class="notice">{{ t('station.none') }}</p>
      </section>

      <section id="cities" class="section" aria-labelledby="cities-title" tabindex="-1">
        <h2 id="cities-title">{{ t('cities.title') }}</h2>
        <p>{{ t('cities.intro') }}</p>
        <div class="section__body">
          <CityTable @chosen="chooseFromTable" />
        </div>
        <SourceNote
          :sources="[
            {
              name: t('source.openMeteo'),
              url: 'https://open-meteo.com/en/docs/air-quality-api',
              time: CITIES_FETCHED_AT,
            },
          ]"
        />
      </section>

      <section class="section skyboard" aria-labelledby="skyboard-title">
        <div class="skyboard__line" aria-hidden="true"></div>
        <h2 id="skyboard-title">{{ t('skyboard.title') }}</h2>
        <p>{{ t('skyboard.text') }}</p>
        <p>
          <a :href="SKYBOARD_URL" class="button button--quiet" rel="noopener noreferrer">{{
            t('skyboard.link')
          }}</a>
        </p>
      </section>

      <p class="muted home-stamp">
        {{ t('home.stations', { count: reporting }) }}
        <RouterLink :to="path('map')">{{ t('home.toMap') }}</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.hero {
  padding-block: clamp(2rem, 7vw, 5rem) clamp(1.5rem, 4vw, 2.5rem);
}

.hero--split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  align-items: start;
}

@media (min-width: 60rem) {
  .hero--split {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
    gap: 3rem;
  }
}

.hero h1 {
  max-width: 16ch;
}

.hero h1:focus {
  outline: none;
}

.hero__place {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.6rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.hero__change {
  min-height: 44px;
  padding: 0 0.4rem;
  border: 0;
  background: none;
  color: var(--accent);
  font: inherit;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 0.18em;
  cursor: pointer;
}

.hero__sub {
  margin-top: 1rem;
  font-size: var(--step-1);
  color: var(--ink);
  max-width: 44ch;
}

.hero__retry {
  margin-top: 1rem;
}

.hero__picker {
  margin-top: 2rem;
  padding: clamp(1.25rem, 3vw, 1.75rem);
  max-width: 36rem;
  border-radius: var(--radius-lg);
}

.hero__picker-title {
  font-size: var(--step-2);
  margin-bottom: 1rem;
}

.hero__cities {
  margin-top: 1rem;
}

.hero__ribbon {
  margin-top: 2.75rem;
}

.section__body {
  margin-top: 1.25rem;
}

.station-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.3rem 0.8rem;
  margin-top: 0.75rem;
}

.station-line__name {
  font-size: var(--step-1);
  font-weight: 600;
}

#cities:focus {
  outline: none;
}

.skyboard {
  position: relative;
  padding: 2rem clamp(1.25rem, 3vw, 2rem);
  border-radius: var(--radius-lg);
  background: linear-gradient(
    180deg,
    var(--sky-0),
    color-mix(in oklab, var(--sky-0) 30%, var(--paper))
  );
}

.skyboard p {
  margin-top: 0.75rem;
}

.skyboard__line {
  height: 2px;
  width: 4rem;
  margin-bottom: 1.25rem;
  background: var(--ink);
  border-radius: 2px;
}

.home-stamp {
  font-size: var(--step--1);
}
</style>
