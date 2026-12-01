<!--
  The live card in the hero: the air in Warsaw this hour and how many of the
  18 voivodeship capitals are in each band, read from the latest committed
  Open-Meteo snapshot, with its date. A snapshot older than three refresh
  intervals is labelled as stale.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import { bandFromEaqi, type Band } from '@/lib/aqi';
import { currentHourIndex } from '@/lib/forecast';
import { formatDateTime } from '@/lib/format';
import { CITIES, CITIES_FETCHED_AT } from '@/data/cities';

const props = defineProps<{ now: Date }>();
const { t, locale } = useI18n();

const REFRESH_HOURS = 1;

const readings = computed(() =>
  CITIES.map((city) => {
    const index = currentHourIndex(city.forecast, props.now);
    const eaqi = index >= 0 ? city.forecast.eaqi[index] : null;
    return { name: city.name, eaqi: typeof eaqi === 'number' ? eaqi : null };
  }),
);

const lead = computed(() => readings.value.find((city) => city.name === 'Warszawa') ?? null);
const leadBand = computed(() => bandFromEaqi(lead.value?.eaqi));

const counts = computed(() => {
  const totals = [0, 0, 0, 0, 0, 0];
  for (const city of readings.value) {
    const band = bandFromEaqi(city.eaqi);
    if (band !== null) totals[band] = (totals[band] ?? 0) + 1;
  }
  return totals
    .map((count, band) => ({ band: band as Band, count }))
    .filter((row) => row.count > 0);
});

const stale = computed(
  () => props.now.getTime() - new Date(CITIES_FETCHED_AT).getTime() > REFRESH_HOURS * 3 * 3_600_000,
);
</script>

<template>
  <aside class="live panel" :data-band="leadBand ?? 'none'" aria-labelledby="live-title">
    <h2 id="live-title" class="live__title">{{ t('live.title') }}</h2>
    <template v-if="lead && lead.eaqi !== null">
      <p class="live__value">
        <span class="live__number">{{ lead.eaqi }}</span>
        <span class="live__unit">{{ t('live.unit') }}</span>
      </p>
      <p class="live__band">
        <span class="band-dot" :data-band="leadBand ?? 'none'" aria-hidden="true"></span>
        {{ t(`band.${leadBand ?? 'none'}` as MessageKey) }}, {{ lead.name }}
      </p>
    </template>
    <p v-else class="live__band">{{ t('band.none') }}</p>
    <ul class="live__counts" :aria-label="t('live.counts')">
      <li v-for="row in counts" :key="row.band">
        <span class="band-dot" :data-band="row.band" aria-hidden="true"></span>
        <span>{{ t(`band.${row.band}` as MessageKey) }}</span>
        <strong>{{ row.count }}</strong>
      </li>
    </ul>
    <p class="live__stamp">
      {{ t('live.source') }},
      {{ t('source.updated', { time: formatDateTime(CITIES_FETCHED_AT, locale) }) }}.
      <strong v-if="stale" class="live__stale">{{ t('live.stale') }}</strong>
    </p>
  </aside>
</template>

<style scoped>
.live {
  padding: clamp(1.25rem, 3vw, 1.75rem);
  border-radius: var(--radius-lg);
  align-self: start;
}

.live__title {
  font-family: var(--font-body);
  font-size: var(--step--1);
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.live__value {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.live__number {
  font-family: var(--font-display);
  font-variation-settings: 'SOFT' 100;
  font-size: clamp(3.5rem, 9vw, 5.5rem);
  line-height: 1;
  font-weight: 600;
}

.live__unit {
  color: var(--ink-soft);
}

.live__band {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.4rem;
  font-weight: 600;
}

.live__counts {
  display: grid;
  gap: 0.35rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--step--1);
}

.live__counts li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.live__counts strong {
  margin-left: auto;
}

.live__stamp {
  margin-top: 1.25rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.live__stale {
  color: var(--warn);
}
</style>
