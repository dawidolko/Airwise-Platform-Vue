<!--
  The 18 voivodeship capitals right now: the air this hour, when to air the
  room and the best daytime hour for a run, all from the hourly Open-Meteo
  snapshot. Each row can become the visitor's place with one button.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from '@/i18n';
import { computeAdvice } from '@/lib/advice';
import { whenShort } from '@/lib/when';
import { useNow } from '@/lib/now';
import { CITIES, CITIES_FETCHED_AT, type City } from '@/data/cities';
import { usePlaceStore } from '@/stores/place';
import BandLabel from './BandLabel.vue';

const emit = defineEmits<{ chosen: [] }>();
const { t, locale } = useI18n();
const placeStore = usePlaceStore();
const now = useNow(CITIES_FETCHED_AT);

const rows = computed(() =>
  CITIES.map((city) => {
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
            ? t('cities.airFrom', { time: short(a.from) })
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
  <div class="table-wrap">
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
          <th scope="col">
            <span class="visually-hidden">{{ t('cities.action') }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.city.slug">
          <th scope="row">{{ row.city.name }}</th>
          <td><BandLabel :band="row.band" /></td>
          <td>{{ row.airing }}</td>
          <td>{{ row.run }}</td>
          <td class="cities__action">
            <button
              type="button"
              class="button button--quiet cities__button"
              @click="choose(row.city)"
            >
              {{ t('cities.choose') }}<span class="visually-hidden">: {{ row.city.name }}</span>
            </button>
          </td>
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

.cities__action {
  text-align: right;
}

.cities__button {
  min-height: 36px;
  padding: 0.3rem 0.9rem;
  font-size: var(--step--1);
}

@media (max-width: 40rem) {
  .cities th,
  .cities td {
    padding-inline: 0.6rem;
  }
}
</style>
