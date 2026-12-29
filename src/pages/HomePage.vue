<!--
  The home page. The hero is a photograph of the Polish sky with the question,
  the place picker and three live widgets (the index now, the 72-hour ribbon,
  the nearest station). Once a place is set, the headline becomes the answer
  for it and the widgets show that place; until then they show Warsaw from the
  committed snapshot, labelled as an example. Below come the decisions, the
  hourly chart, the nearest station, two top-five lists, a carousel of the
  stations with the most dust, the city table, how
  it works, the status of the data sources, a short FAQ (also given to search
  engines as FAQPage data) and a closing call to action.
-->
<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  hydrateOnVisible,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { MapPin } from '@lucide/vue';
import { useHead } from '@unhead/vue';
import { useI18n, type MessageKey } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { computeAdvice } from '@/lib/advice';
import { bandFromGiosLevel } from '@/lib/aqi';
import { nearest } from '@/lib/geo';
import { formatKm } from '@/lib/format';
import { whenPhrase } from '@/lib/when';
import { useNow } from '@/lib/now';
import { REPO_URL, SITE_URL, SKYBOARD_URL } from '@/config';
import { CITIES_FETCHED_AT, cities, citiesFetchedAt, refreshCities } from '@/data/cities';
import { imageById, imageLicence, imageSrcset, imageTitle } from '@/data/images';
import { GIOS_FETCHED_AT, STATIONS, hasData, latestUpdate } from '@/data/stations';
import { usePlaceStore } from '@/stores/place';
import { useForecastStore } from '@/stores/forecast';
import { useSkyStore } from '@/stores/sky';
import PlacePicker from '@/components/PlacePicker.vue';
import DecisionList from '@/components/DecisionList.vue';
import ForecastChart from '@/components/ForecastChart.vue';
import StationReadings from '@/components/StationReadings.vue';
import HeroWidgets from '@/components/HeroWidgets.vue';
import SitePicture from '@/components/SitePicture.vue';
import LazyMount from '@/components/LazyMount.vue';
const TopFive = defineAsyncComponent({
  loader: () => import('@/components/TopFive.vue'),
  hydrate: hydrateOnVisible(),
});
const StationStrip = defineAsyncComponent(() => import('@/components/StationStrip.vue'));
const HowItWorks = defineAsyncComponent({
  loader: () => import('@/components/HowItWorks.vue'),
  hydrate: hydrateOnVisible(),
});
const SourceStatus = defineAsyncComponent({
  loader: () => import('@/components/SourceStatus.vue'),
  hydrate: hydrateOnVisible(),
});
const FaqList = defineAsyncComponent({
  loader: () => import('@/components/FaqList.vue'),
  hydrate: hydrateOnVisible(),
});
const CtaBand = defineAsyncComponent({
  loader: () => import('@/components/CtaBand.vue'),
  hydrate: hydrateOnVisible(),
});
import CityTable from '@/components/CityTable.vue';
import SourceNote from '@/components/SourceNote.vue';
import BandLabel from '@/components/BandLabel.vue';

const HERO_SIZES = '(max-width: 30rem) 88vw, 100vw';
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
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': 'https://dawidolko.pl/#person',
      name: 'Dawid Olko',
      url: 'https://dawidolko.pl',
      jobTitle: 'Fullstack / AI Developer',
      sameAs: ['https://github.com/dawidolko', REPO_URL],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [1, 2, 3, 4].map((n) => ({
        '@type': 'Question',
        name: t(`faq.q${n}` as MessageKey),
        acceptedAnswer: { '@type': 'Answer', text: t(`faq.a${n}` as MessageKey) },
      })),
    },
  ],
});

const heroImage = imageById('hero-bieszczady');

useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      type: 'image/avif',
      imagesrcset: imageSrcset(heroImage.id, 'avif'),
      imagesizes: HERO_SIZES,
      fetchpriority: 'high',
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

const exampleCity = computed(
  () => cities.value.find((city) => city.name === 'Warszawa') ?? cities.value[0]!,
);

onMounted(refreshCities);

const showingPlace = computed(() => Boolean(place.value && forecast.value));
const widgetForecast = computed(() =>
  showingPlace.value ? forecast.value! : exampleCity.value.forecast,
);
const widgetName = computed(() => (showingPlace.value ? placeName.value : exampleCity.value.name));
const widgetFetched = computed(() =>
  showingPlace.value ? (forecastStore.fetchedAt ?? citiesFetchedAt.value) : citiesFetchedAt.value,
);
const widgetStation = computed(() => {
  const point = showingPlace.value ? place.value! : exampleCity.value;
  const found = nearest(point, STATIONS, hasData);
  return found && found.km <= 30 ? found : null;
});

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

function openPicker() {
  picking.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function chooseFromTable() {
  chosen();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
</script>

<template>
  <div>
    <section class="hero" aria-labelledby="home-title">
      <SitePicture :id="heroImage.id" :sizes="HERO_SIZES" eager decorative class="hero__photo" />
      <div class="hero__scrim"></div>
      <div class="container hero__grid">
        <div class="hero__main">
          <p class="hero__eyebrow">{{ t('hero.eyebrow') }}</p>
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
              class="button button--quiet hero__retry-button"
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
        <HeroWidgets
          :now="now"
          :place-name="widgetName"
          :forecast="widgetForecast"
          :fetched-at="widgetFetched"
          :example="!showingPlace"
          :station="widgetStation"
          class="hero__widgets"
        />
      </div>
      <p class="hero__credit container">
        {{
          t('hero.photo', {
            title: imageTitle(heroImage, locale),
            author: heroImage.author,
            licence: imageLicence(heroImage, locale),
          })
        }}
        <RouterLink :to="`${path('about')}#credits`">{{ t('credits.source') }}</RouterLink>
      </p>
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

      <TopFive :now="now" />

      <section class="section" aria-labelledby="strip-title">
        <h2 id="strip-title">{{ t('strip.title') }}</h2>
        <p>{{ t('strip.intro') }}</p>
        <div class="section__body">
          <LazyMount min-height="22rem">
            <StationStrip id-prefix="worst" :label="t('strip.label')" />
          </LazyMount>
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
              time: citiesFetchedAt,
            },
          ]"
        />
      </section>

      <HowItWorks />

      <SourceStatus />

      <FaqList />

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
    </div>

    <CtaBand @place="openPicker" />
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  color: #fff;
  overflow: hidden;
  background: #1c3b4a;
}

.hero__photo,
.hero__photo :deep(img) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -2;
}

.hero__scrim {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(90deg, rgb(7 22 28 / 78%) 0%, rgb(7 22 28 / 58%) 55%, rgb(7 22 28 / 38%) 100%),
    linear-gradient(0deg, rgb(7 22 28 / 55%), transparent 40%);
}

.hero__scrim {
  --scrim-side: rgb(7 22 28 / 82%);
}

@media (max-width: 63.99rem) {
  .hero__scrim {
    background: linear-gradient(0deg, rgb(7 22 28 / 55%), transparent 40%), var(--scrim-side);
  }
}

.hero__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  align-items: start;
  padding-block: clamp(2rem, 6vw, 4.5rem) 1.5rem;
}

@media (min-width: 64rem) {
  .hero__grid {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 3rem;
  }
}

.hero :deep(.panel) {
  color: var(--ink);
}

.hero__eyebrow {
  margin-bottom: 1rem;
  font-size: var(--step--1);
  font-weight: 650;
}

.hero h1 {
  max-width: 16ch;
  color: #fff;
}

.hero h1:focus {
  outline: none;
}

.hero__credit {
  padding-bottom: 1rem;
  font-size: 0.8125rem;
  color: #e6eef0;
}

.hero__credit a {
  color: #fff;
}

.hero__retry-button {
  color: #fff;
  border-color: #fff;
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
  color: #fff;
  font: inherit;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 0.18em;
  cursor: pointer;
}

.hero__sub {
  margin-top: 1rem;
  font-size: var(--step-1);
  color: #fff;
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
</style>
