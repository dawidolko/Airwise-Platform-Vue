<!--
  Two short lists from the Open-Meteo forecast of the 18 voivodeship capitals:
  the five with the cleanest air this hour and the five with the worst. Each
  name opens the home page for that city through the city table below it.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from '@/i18n';
import { bandFromEaqi } from '@/lib/aqi';
import { currentHourIndex } from '@/lib/forecast';
import { cities, citiesFetchedAt } from '@/data/cities';
import BandLabel from '@/components/BandLabel.vue';
import SourceNote from '@/components/SourceNote.vue';

const props = defineProps<{ now: Date }>();
const { t } = useI18n();

const ranked = computed(() =>
  cities.value
    .map((city) => {
      const index = currentHourIndex(city.forecast, props.now);
      const eaqi = index >= 0 ? (city.forecast.eaqi[index] ?? null) : null;
      return { name: city.name, eaqi, band: bandFromEaqi(eaqi) };
    })
    .filter(
      (city): city is { name: string; eaqi: number; band: NonNullable<typeof city.band> } =>
        city.eaqi !== null && city.band !== null,
    )
    .sort((a, b) => a.eaqi - b.eaqi),
);

const lists = computed(() => [
  { key: 'cleanest', title: t('top.cleanest'), rows: ranked.value.slice(0, 5) },
  { key: 'dirtiest', title: t('top.dirtiest'), rows: ranked.value.slice(-5).reverse() },
]);
</script>

<template>
  <section class="section" aria-labelledby="top-title">
    <h2 id="top-title">{{ t('top.title') }}</h2>
    <p>{{ t('top.intro') }}</p>
    <div class="top">
      <div v-for="list in lists" :key="list.key" class="top__list panel">
        <h3>{{ list.title }}</h3>
        <ol>
          <li v-for="row in list.rows" :key="row.name">
            <span class="top__name">{{ row.name }}</span>
            <span class="top__index">{{ row.eaqi }}</span>
            <BandLabel :band="row.band" />
          </li>
        </ol>
      </div>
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
</template>

<style scoped>
.top {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  margin-top: 1.25rem;
}

@media (min-width: 48rem) {
  .top {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.top__list {
  padding: 1.1rem 1.25rem;
}

.top__list h3 {
  font-size: var(--step-1);
}

ol {
  display: grid;
  gap: 0.15rem;
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
}

li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.5rem;
  border-top: 1px solid var(--line);
}

li:first-child {
  border-top: 0;
}

.top__name {
  font-weight: 600;
}

.top__index {
  font-family: var(--font-display);
  font-size: var(--step-1);
  font-weight: 600;
}
</style>
