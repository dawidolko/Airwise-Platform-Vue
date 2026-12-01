<!--
  The side panel of the map page: the details of the selected station (its
  Polish index, the latest PM2.5, PM10, NO₂ and O₃, the time of the data) with
  a link to the station page. On narrow screens it sits below the map. With no
  selection it explains how to choose one.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { X } from '@lucide/vue';
import { useI18n, type MessageKey } from '@/i18n';
import { POLLUTANTS, bandFromGiosLevel } from '@/lib/aqi';
import { formatDateTime, formatNumber } from '@/lib/format';
import { latestUpdate, type Station } from '@/data/stations';
import BandLabel from '@/components/BandLabel.vue';

const props = defineProps<{ station: Station | null }>();
defineEmits<{ clear: [] }>();
const { t, locale, path } = useI18n();

const readings = computed(() =>
  POLLUTANTS.filter((key) => props.station?.readings[key]).map((key) => ({
    key,
    name: t(`pollutant.${key}` as MessageKey),
    value: formatNumber(props.station?.readings[key]?.value, locale.value, 1),
  })),
);
const updated = computed(() => (props.station ? latestUpdate(props.station) : null));
</script>

<template>
  <aside class="station-panel panel" :aria-label="t('panel.region')" aria-live="polite">
    <h2 class="station-panel__title">{{ t('panel.title') }}</h2>
    <p v-if="!station" class="station-panel__empty">{{ t('panel.empty') }}</p>
    <div v-else :key="station.id" class="station-panel__body">
      <p class="station-panel__name">{{ station.name }}</p>
      <p class="muted">{{ [station.city, station.voivodeship].filter(Boolean).join(', ') }}</p>
      <p class="station-panel__band">
        {{ t('station.index') }}: <BandLabel :band="bandFromGiosLevel(station.index?.level)" />
      </p>
      <dl v-if="readings.length" class="station-panel__readings">
        <div v-for="row in readings" :key="row.key">
          <dt>{{ row.name }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      </dl>
      <p v-else class="muted">{{ t('panel.noReadings') }}</p>
      <p v-if="updated" class="muted station-panel__time">
        {{ t('source.updated', { time: formatDateTime(updated, locale) }) }}
      </p>
      <div class="station-panel__actions">
        <RouterLink :to="path('station', station.slug)" class="button">{{
          t('panel.open')
        }}</RouterLink>
        <button type="button" class="button button--quiet" @click="$emit('clear')">
          <X :size="16" aria-hidden="true" />{{ t('panel.clear') }}
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.station-panel {
  padding: 1.25rem;
}

.station-panel__title {
  font-family: var(--font-body);
  font-size: var(--step--1);
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.station-panel__empty {
  margin-top: 0.75rem;
  color: var(--ink-soft);
}

.station-panel__body {
  margin-top: 0.5rem;
  animation: panel-in 0.25s ease;
}

.station-panel__name {
  font-family: var(--font-display);
  font-size: var(--step-2);
  font-weight: 600;
  line-height: 1.2;
}

.station-panel__band {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.75rem;
  font-weight: 600;
}

.station-panel__readings {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(4.2rem, 1fr));
  gap: 0.4rem;
  margin: 1rem 0 0;
}

.station-panel__readings div {
  padding: 0.4rem 0.6rem;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}

.station-panel__readings dt {
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.station-panel__readings dd {
  margin: 0;
  font-weight: 650;
  font-size: var(--step-1);
}

.station-panel__time {
  margin-top: 0.75rem;
  font-size: var(--step--1);
}

.station-panel__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

@keyframes panel-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .station-panel__body {
    animation: none;
  }
}
</style>
