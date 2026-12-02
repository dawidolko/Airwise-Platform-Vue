<!--
  A carousel of GIOŚ stations as cards: the Polish index, the latest PM2.5 and
  PM10 and the hour of the reading, each card linking to the station page.
  It lists either the stations with the highest PM2.5 this hour or the
  stations nearest to a point, always from the committed GIOŚ snapshot.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { useI18n } from '@/i18n';
import { bandFromGiosLevel } from '@/lib/aqi';
import { distanceKm } from '@/lib/geo';
import { formatHour, formatKm, formatNumber } from '@/lib/format';
import { STATIONS, latestUpdate, type Station } from '@/data/stations';
import CardCarousel from './CardCarousel.vue';
import BandLabel from './BandLabel.vue';

const props = withDefaults(
  defineProps<{
    label: string;
    idPrefix: string;
    near?: { lat: number; lon: number; exclude?: number } | null;
    count?: number;
  }>(),
  { near: null, count: 12 },
);
const { t, locale, path } = useI18n();

function region(name: string | null) {
  if (!name) return '';
  return name.charAt(0).toLocaleUpperCase('pl') + name.slice(1);
}

const cards = computed(() => {
  const withPm = (station: Station) => station.readings.pm25?.value ?? station.readings.pm10?.value;
  let list: { station: Station; km: number | null }[];
  if (props.near) {
    const point = props.near;
    list = STATIONS.filter((station) => station.id !== point.exclude && withPm(station) != null)
      .map((station) => ({ station, km: distanceKm(point, station) }))
      .sort((a, b) => a.km - b.km);
  } else {
    list = STATIONS.filter((station) => typeof station.readings.pm25?.value === 'number')
      .sort((a, b) => (b.readings.pm25!.value ?? 0) - (a.readings.pm25!.value ?? 0))
      .map((station) => ({ station, km: null }));
  }
  return list.slice(0, props.count).map(({ station, km }) => {
    const time = latestUpdate(station);
    return {
      station,
      km,
      band: bandFromGiosLevel(station.index?.level),
      pm25: station.readings.pm25?.value ?? null,
      pm10: station.readings.pm10?.value ?? null,
      time: time ? formatHour(time, 'Europe/Warsaw', locale.value) : null,
    };
  });
});
</script>

<template>
  <CardCarousel :label="label" :id-prefix="idPrefix">
    <li v-for="card in cards" :key="card.station.id">
      <article class="station-card" :data-band="card.band ?? 'none'">
        <h3 class="station-card__name">
          <RouterLink :to="path('station', card.station.slug)">{{ card.station.name }}</RouterLink>
        </h3>
        <p class="station-card__where">
          <template v-if="card.km !== null">{{
            t('strip.away', { km: formatKm(card.km, locale) })
          }}</template>
          <template v-else>{{ region(card.station.voivodeship) }}</template>
        </p>
        <p class="station-card__band"><BandLabel :band="card.band" /></p>
        <dl class="station-card__values">
          <div>
            <dt>{{ t('pollutant.pm25') }}</dt>
            <dd>
              {{ formatNumber(card.pm25, locale, 1)
              }}<span v-if="card.pm25 !== null" class="station-card__unit">{{ t('unit') }}</span>
            </dd>
          </div>
          <div>
            <dt>{{ t('pollutant.pm10') }}</dt>
            <dd>
              {{ formatNumber(card.pm10, locale, 1)
              }}<span v-if="card.pm10 !== null" class="station-card__unit">{{ t('unit') }}</span>
            </dd>
          </div>
        </dl>
        <p v-if="card.time" class="station-card__time">
          {{ t('strip.at', { time: card.time }) }}
        </p>
      </article>
    </li>
  </CardCarousel>
</template>

<style scoped>
.station-card {
  position: relative;
  display: grid;
  gap: 0.5rem;
  height: 100%;
  padding: 1.25rem 1.25rem 1.1rem;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.station-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 5px;
  background: var(--band-none);
}

.station-card[data-band='0']::before {
  background: var(--band-0);
}
.station-card[data-band='1']::before {
  background: var(--band-1);
}
.station-card[data-band='2']::before {
  background: var(--band-2);
}
.station-card[data-band='3']::before {
  background: var(--band-3);
}
.station-card[data-band='4']::before {
  background: var(--band-4);
}
.station-card[data-band='5']::before {
  background: var(--band-5);
}

.station-card__name {
  margin: 0;
  font-family: var(--font-body);
  font-size: var(--step-0);
  font-weight: 650;
  line-height: 1.3;
}

.station-card__name a {
  color: var(--ink);
  text-decoration: none;
}

.station-card__name a:hover {
  color: var(--accent-strong);
  text-decoration: underline;
}

.station-card__name a::after {
  content: '';
  position: absolute;
  inset: 0;
}

.station-card__name a:focus-visible {
  outline: none;
}

.station-card:has(a:focus-visible) {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}

.station-card__where,
.station-card__time {
  margin: 0;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.station-card__band {
  margin: 0;
  font-weight: 600;
}

.station-card__values {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin: 0.25rem 0 0;
}

.station-card__values div {
  padding: 0.55rem 0.7rem;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}

.station-card__values dt {
  font-size: var(--step--1);
  font-weight: 650;
  color: var(--ink-soft);
}

.station-card__values dd {
  margin: 0;
  font-family: var(--font-display);
  font-variation-settings: 'SOFT' 100;
  font-size: var(--step-2);
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.station-card__unit {
  margin-left: 0.25rem;
  font-family: var(--font-body);
  font-size: 0.75rem;
  color: var(--ink-soft);
}
</style>
