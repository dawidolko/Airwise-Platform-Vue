<!--
  The horizon ribbon: the next 72 hours as one strip of sky colours, an hour
  per slice, from clear to hazy. It is a picture of the forecast, labelled as
  one image for screen readers; the forecast table on the page lists every
  hour in words and numbers.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import { bandFromEaqi } from '@/lib/aqi';
import { currentHourIndex, type Forecast } from '@/lib/forecast';
import { localHour } from '@/lib/advice';

const props = defineProps<{ forecast: Forecast }>();
const { t, locale } = useI18n();

const now = computed(() => Math.max(0, currentHourIndex(props.forecast)));

const cells = computed(() =>
  props.forecast.time.map((time, index) => {
    const eaqi = props.forecast.eaqi[index] ?? null;
    const hour = localHour(time, props.forecast.timezone);
    return { time, eaqi, band: bandFromEaqi(eaqi), hour, index };
  }),
);

const days = computed(() =>
  cells.value
    .filter((cell) => cell.hour === 0 || cell.index === 0)
    .map((cell) => ({
      index: cell.index,
      label: new Intl.DateTimeFormat(locale.value === 'pl' ? 'pl-PL' : 'en-GB', {
        weekday: 'short',
        day: 'numeric',
        timeZone: props.forecast.timezone,
      }).format(new Date(cell.time)),
    }))
    .filter((day, i, list) => i === 0 || day.index - (list[i - 1]?.index ?? 0) >= 12),
);

const summary = computed(() => {
  const values = cells.value.filter((cell) => cell.eaqi !== null);
  if (!values.length) return t('ribbon.label');
  const best = values.reduce((a, b) => ((b.eaqi ?? 0) < (a.eaqi ?? 0) ? b : a));
  const worst = values.reduce((a, b) => ((b.eaqi ?? 0) > (a.eaqi ?? 0) ? b : a));
  return t('ribbon.summary', {
    best: t(`band.${best.band}` as MessageKey).toLocaleLowerCase(locale.value),
    worst: t(`band.${worst.band}` as MessageKey).toLocaleLowerCase(locale.value),
  });
});
</script>

<template>
  <figure class="ribbon">
    <div
      class="ribbon__strip"
      role="img"
      :aria-label="summary"
      :style="{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }"
    >
      <span
        v-for="cell in cells"
        :key="cell.time"
        class="ribbon__cell"
        :data-band="cell.band ?? 'none'"
        :data-midnight="cell.hour === 0 && cell.index > 0 ? 'true' : undefined"
      ></span>
      <span
        class="ribbon__now"
        :style="{ left: `${((now + 0.5) / cells.length) * 100}%` }"
        aria-hidden="true"
      >
        <span>{{ t('ribbon.now') }}</span>
      </span>
    </div>
    <div class="ribbon__days" aria-hidden="true">
      <span
        v-for="day in days"
        :key="day.index"
        :style="{ left: `${(day.index / cells.length) * 100}%` }"
        >{{ day.label }}</span
      >
    </div>
    <figcaption class="visually-hidden">{{ t('ribbon.caption') }}</figcaption>
  </figure>
</template>

<style scoped>
.ribbon {
  margin: 0;
}

.ribbon__strip {
  position: relative;
  display: grid;
  height: 3.25rem;
  border-radius: 14px;
  overflow: visible;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 12%, transparent);
}

.ribbon__cell {
  background: var(--band-none);
}

.ribbon__cell:first-child {
  border-radius: 14px 0 0 14px;
}

.ribbon__cell:nth-last-child(2) {
  border-radius: 0 14px 14px 0;
}

.ribbon__cell[data-band='0'] {
  background: var(--band-0);
}
.ribbon__cell[data-band='1'] {
  background: var(--band-1);
}
.ribbon__cell[data-band='2'] {
  background: var(--band-2);
}
.ribbon__cell[data-band='3'] {
  background: var(--band-3);
}
.ribbon__cell[data-band='4'] {
  background: var(--band-4);
}
.ribbon__cell[data-band='5'] {
  background: var(--band-5);
}

.ribbon__cell[data-midnight] {
  box-shadow: inset 2px 0 0 color-mix(in oklab, var(--paper) 85%, transparent);
}

.ribbon__now {
  position: absolute;
  top: -0.45rem;
  bottom: -0.45rem;
  width: 3px;
  margin-left: -1.5px;
  background: var(--ink);
  border-radius: 2px;
}

.ribbon__now span {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 0.2rem;
  font-size: var(--step--1);
  font-weight: 650;
  white-space: nowrap;
}

.ribbon__days {
  position: relative;
  height: 1.6rem;
  margin-top: 0.4rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.ribbon__days span {
  position: absolute;
  top: 0;
  padding-left: 0.3rem;
  border-left: 1px solid var(--line);
  white-space: nowrap;
}
</style>
