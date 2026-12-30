<!--
  The 18 voivodeship capitals right now: the air this hour, when to air the
  room and the best daytime hour for a run, all from the hourly Open-Meteo
  snapshot. Each row can become the visitor's place with one button.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from '@/i18n';
import { computeAdvice } from '@/lib/advice';
import { whenFrom, whenShort } from '@/lib/when';
import { useNow } from '@/lib/now';
import { CITIES_FETCHED_AT, cities, type City } from '@/data/cities';
import { usePlaceStore } from '@/stores/place';
import BandLabel from './BandLabel.vue';

const emit = defineEmits<{ chosen: [] }>();
const { t, locale } = useI18n();
const placeStore = usePlaceStore();
const now = useNow(CITIES_FETCHED_AT);

const rows = computed(() =>
  cities.value.map((city) => {
    const advice = computeAdvice(city.forecast, now.value);
    const short = (iso: string) => whenShort(iso, 'Europe/Warsaw', locale.value, now.value);
    let airing = '–';
    let run = '–';
    if (advice) {
      const a = advice.airing;
      airing =
        a.kind === 'now'
          ? t('cities.airNow')
          : a.kind === 'wait'
            ? whenFrom(a.from, 'Europe/Warsaw', locale.value, now.value)
            : t('cities.airBrief', { time: short(a.at) });
      run = advice.run ? (advice.run.ok ? short(advice.run.at) : t('cities.runIndoors')) : '–';
    }
    return { city, band: advice?.now.band ?? null, eaqi: advice?.now.eaqi ?? null, airing, run };
  }),
);

function choose(city: City) {
  placeStore.set({
    name: city.name,
    lat: city.lat,
    lon: city.lon,
    timezone: 'Europe/Warsaw',
    kind: 'city',
  });
  emit('chosen');
}
</script>

<template>
  <div tabindex="0" class="table-wrap table-stack">
    <table class="cities">
      <caption class="visually-hidden">
        {{
          t('cities.caption')
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ t('cities.city') }}</th>
          <th scope="col">{{ t('cities.now') }}</th>
          <th scope="col">{{ t('cities.airing') }}</th>
          <th scope="col">{{ t('cities.run') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.city.slug">
          <th scope="row">
            <button type="button" class="cities__city" @click="choose(row.city)">
              <span class="visually-hidden">{{ t('cities.choose') }} </span>{{ row.city.name }}
            </button>
          </th>
          <td :data-label="t('cities.now')"><BandLabel :band="row.band" /></td>
          <td :data-label="t('cities.airing')">{{ row.airing }}</td>
          <td :data-label="t('cities.run')">{{ row.run }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.cities td,
.cities th {
  vertical-align: middle;
}

.cities__city {
  min-height: 36px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--accent);
  font: inherit;
  font-weight: 600;
  text-align: left;
  text-decoration: underline;
  text-underline-offset: 0.18em;
  cursor: pointer;
}

.cities__city:hover {
  color: var(--accent-strong);
  text-decoration-thickness: 2px;
}

@media (max-width: 40rem) {
  .cities th,
  .cities td {
    padding-inline: 0.6rem;
  }
}
</style>
