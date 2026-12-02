<!--
  The live widgets in the hero: the European index this hour with a 24-hour
  sparkline, the 72-hour ribbon and the nearest GIOŚ station with its Polish
  index and latest readings. They show the chosen place, or Warsaw from the committed snapshot as
  an example, each with the source and the time of its data. A snapshot older
  than three refresh intervals is labelled as stale.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { useI18n, type MessageKey } from '@/i18n';
import { POLLUTANTS, bandFromEaqi, bandFromGiosLevel } from '@/lib/aqi';
import { currentHourIndex, type Forecast } from '@/lib/forecast';
import { formatDateTime, formatKm, formatNumber } from '@/lib/format';
import { latestUpdate, type Station } from '@/data/stations';
import HorizonRibbon from '@/components/HorizonRibbon.vue';
import BandLabel from '@/components/BandLabel.vue';

const props = defineProps<{
  now: Date;
  placeName: string;
  forecast: Forecast;
  fetchedAt: string;
  example: boolean;
  station: { item: Station; km: number } | null;
}>();
const { t, locale, path } = useI18n();

const REFRESH_HOURS = 1;
const SPARK_HOURS = 24;

const hour = computed(() => Math.max(0, currentHourIndex(props.forecast, props.now)));
const eaqi = computed(() => props.forecast.eaqi[hour.value] ?? null);
const band = computed(() => bandFromEaqi(eaqi.value));

const shown = ref<number | null>(null);
let frame = 0;

function countTo(target: number | null) {
  cancelAnimationFrame(frame);
  if (target === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = target;
    return;
  }
  const start = performance.now();
  const step = (time: number) => {
    const progress = Math.min(1, (time - start) / 700);
    shown.value = Math.round(target * (1 - (1 - progress) ** 3));
    if (progress < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

shown.value = eaqi.value;
onMounted(() => countTo(eaqi.value));
watch(eaqi, countTo);
onBeforeUnmount(() => cancelAnimationFrame(frame));
const stale = computed(
  () => props.now.getTime() - new Date(props.fetchedAt).getTime() > REFRESH_HOURS * 3 * 3_600_000,
);

const spark = computed(() => {
  const values = props.forecast.eaqi.slice(hour.value, hour.value + SPARK_HOURS);
  const known = values.filter((value): value is number => typeof value === 'number');
  if (known.length < 2) return null;
  const top = Math.max(...known, 20);
  const step = 100 / (values.length - 1);
  const points = values
    .map((value, index) =>
      typeof value === 'number'
        ? `${(index * step).toFixed(1)},${(30 - (value / top) * 28).toFixed(1)}`
        : null,
    )
    .filter((point): point is string => point !== null);
  return points.join(' ');
});

const stationBand = computed(() => bandFromGiosLevel(props.station?.item.index?.level));
const stationReadings = computed(() => {
  const readings = props.station?.item.readings ?? {};
  return POLLUTANTS.filter((key) => typeof readings[key]?.value === 'number')
    .slice(0, 3)
    .map((key) => ({
      key,
      label: t(`pollutant.${key}` as MessageKey),
      value: formatNumber(readings[key]!.value, locale.value, 1),
    }));
});
</script>

<template>
  <div class="widgets">
    <section
      class="widget panel widget--index"
      :data-band="band ?? 'none'"
      aria-labelledby="w-index"
    >
      <h2 id="w-index" class="widget__title">{{ t('widget.index') }}</h2>
      <p class="widget__value">
        <span class="widget__number">{{ shown ?? '–' }}</span>
        <span class="widget__unit">{{ t('live.unit') }}</span>
      </p>
      <p class="widget__band">
        <BandLabel :band="band" />
      </p>
      <svg
        v-if="spark"
        class="widget__spark"
        viewBox="0 0 100 32"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <polyline :points="spark" />
      </svg>
      <p class="widget__meta">
        {{
          example
            ? t('widget.example', { place: placeName })
            : t('widget.forPlace', { place: placeName })
        }}
      </p>
      <p class="widget__meta">
        {{ t('live.source') }},
        {{ t('source.updated', { time: formatDateTime(fetchedAt, locale) }) }}.
        <strong v-if="stale" class="widget__stale">{{ t('widget.stale') }}</strong>
      </p>
    </section>

    <section class="widget panel widget--ribbon" aria-labelledby="w-ribbon">
      <h2 id="w-ribbon" class="widget__title">{{ t('widget.ribbon') }}</h2>
      <HorizonRibbon :forecast="forecast" />
    </section>

    <section class="widget panel widget--station" aria-labelledby="w-station">
      <h2 id="w-station" class="widget__title">{{ t('widget.station') }}</h2>
      <template v-if="station">
        <p class="widget__name">
          <RouterLink :to="path('station', station.item.slug)">{{ station.item.name }}</RouterLink>
        </p>
        <p class="widget__band">
          <BandLabel :band="stationBand" />
        </p>
        <dl v-if="stationReadings.length" class="widget__readings">
          <div v-for="reading in stationReadings" :key="reading.key">
            <dt>{{ reading.label }}</dt>
            <dd>
              {{ reading.value }} <span class="widget__unit">{{ t('unit') }}</span>
            </dd>
          </div>
        </dl>
        <p class="widget__meta">
          {{ t('widget.stationFrom', { km: formatKm(station.km, locale), place: placeName }) }}
        </p>
        <p class="widget__meta">
          {{ t('source.gios') }},
          {{
            t('source.updated', { time: formatDateTime(latestUpdate(station.item) ?? '', locale) })
          }}.
        </p>
      </template>
      <p v-else class="widget__meta">{{ t('widget.stationNone') }}</p>
    </section>
  </div>
</template>

<style scoped>
.widgets {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

.widget {
  padding: 1.1rem 1.25rem;
  border-radius: var(--radius-md);
  min-width: 0;
}

.widget__title {
  font-family: var(--font-body);
  font-size: var(--step--1);
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.widget__value {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-top: 0.35rem;
}

.widget__number {
  min-width: 2ch;
  font-variant-numeric: tabular-nums;
  font-family: var(--font-display);
  font-size: clamp(3rem, 7vw, 4.5rem);
  line-height: 1;
  font-weight: 600;
}

.widget__unit {
  color: var(--ink-soft);
  font-size: var(--step--1);
}

.widget__band {
  margin-top: 0.3rem;
  font-weight: 600;
}

.widget__name {
  margin-top: 0.4rem;
  font-size: var(--step-1);
  font-weight: 600;
}

.widget__spark {
  display: block;
  width: 100%;
  height: 2.25rem;
  margin-top: 0.6rem;
  overflow: visible;
}

.widget__spark polyline {
  fill: none;
  stroke: var(--accent);
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.widget__meta {
  margin-top: 0.5rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.widget__readings {
  display: grid;
  margin: 0.75rem 0 0;
  border-top: 1px solid var(--line);
}

.widget__readings div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--line);
}

.widget__readings dt {
  font-size: var(--step--1);
  font-weight: 650;
  color: var(--ink-soft);
}

.widget__readings dd {
  margin: 0;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.widget__stale {
  color: var(--warn);
}

.widget--ribbon {
  padding-top: 1.1rem;
  padding-bottom: 0.6rem;
}

.widget--ribbon :deep(.ribbon__strip) {
  margin-top: 2.6rem;
}

@media (min-width: 48rem) {
  .widgets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .widget--ribbon {
    grid-column: 1 / -1;
    order: 3;
  }
}
</style>
