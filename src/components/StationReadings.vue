<!--
  The readings of one GIOŚ station compared with the WHO 2021 guidelines.
  The comparison uses the guideline's own averaging time (24 hours, or the
  highest 8-hour mean for ozone), and only when the station reported enough
  hours; the bar shows the share of the guideline, with the guideline marked.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import { POLLUTANTS, WHO_GUIDELINES, ratioToGuideline } from '@/lib/aqi';
import { formatHour, formatNumber } from '@/lib/format';
import type { Station } from '@/data/stations';

const props = defineProps<{ station: Station; headingLevel?: 2 | 3 }>();
const { t, locale } = useI18n();

const rows = computed(() =>
  POLLUTANTS.filter((key) => props.station.readings[key]).map((key) => {
    const reading = props.station.readings[key]!;
    const guideline = WHO_GUIDELINES[key];
    const average = guideline.averaging === '8h' ? reading.max8h : reading.mean24;
    const ratio = ratioToGuideline(key, average);
    return {
      key,
      name: t(`pollutant.${key}` as MessageKey),
      about: t(`pollutant.${key}.about` as MessageKey),
      latest: reading.value,
      at: reading.at,
      average,
      averaging: guideline.averaging === '8h' ? t('readings.max8h') : t('readings.mean24'),
      guideline: guideline.value,
      ratio,
      over: ratio !== null && ratio > 1,
      width: ratio === null ? 0 : Math.min(ratio / 3, 1) * 100,
    };
  }),
);
</script>

<template>
  <div class="readings">
    <component :is="headingLevel === 3 ? 'h3' : 'h2'" class="readings__title">{{
      t('readings.title')
    }}</component>
    <p v-if="!rows.length" class="muted">{{ t('readings.none') }}</p>
    <div v-else tabindex="0" class="table-wrap table-stack">
      <table>
        <caption class="visually-hidden">
          {{
            t('readings.caption', { station: station.name })
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ t('readings.pollutant') }}</th>
            <th scope="col" class="num">{{ t('readings.latest') }}</th>
            <th scope="col" class="num">{{ t('readings.average') }}</th>
            <th scope="col" class="readings__bar-col">{{ t('readings.share') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.key">
            <th scope="row">
              <span class="readings__name">{{ row.name }}</span>
              <span class="readings__about muted">{{ row.about }}</span>
            </th>
            <td class="num" :data-label="t('readings.latest')">
              {{ formatNumber(row.latest, locale, 1) }} {{ t('unit') }}
              <span class="readings__time muted">{{
                t('readings.at', { time: formatHour(row.at, 'Europe/Warsaw', locale) })
              }}</span>
            </td>
            <td class="num" :data-label="t('readings.average')">
              <template v-if="row.average !== null">
                {{ formatNumber(row.average, locale, 1) }} {{ t('unit') }}
                <span class="readings__time muted">{{ row.averaging }}</span>
              </template>
              <span v-else class="muted">{{ t('readings.noAverage') }}</span>
            </td>
            <td class="readings__share" :data-label="t('readings.share')">
              <template v-if="row.ratio !== null">
                <span class="readings__bar" aria-hidden="true">
                  <span
                    class="readings__fill"
                    :class="{ over: row.over }"
                    :style="{ width: `${row.width}%` }"
                  ></span>
                  <span class="readings__mark"></span>
                </span>
                <span :class="{ readings__over: row.over }">{{
                  t('readings.ofGuideline', {
                    percent: formatNumber(row.ratio * 100, locale),
                    guideline: formatNumber(row.guideline, locale),
                  })
                }}</span>
              </template>
              <span v-else class="muted">–</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="readings__note muted">{{ t('readings.note') }}</p>
  </div>
</template>

<style scoped>
.readings__title {
  margin-bottom: 1rem;
}

h3.readings__title {
  font-family: var(--font-body);
}

.readings__name {
  display: block;
}

.readings__about,
.readings__time {
  display: block;
  font-weight: 400;
  font-size: 0.8125rem;
}

.readings__bar-col {
  min-width: 11rem;
}

.readings__bar {
  position: relative;
  display: block;
  height: 0.6rem;
  margin-block: 0.35rem 0.3rem;
  border-radius: 999px;
  background: var(--surface-2);
  box-shadow: inset 0 0 0 1px var(--line);
}

.readings__fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 999px;
  background: var(--band-1);
}

.readings__fill.over {
  background: var(--band-3);
}

.readings__mark {
  position: absolute;
  top: -0.25rem;
  bottom: -0.25rem;
  left: 33.333%;
  width: 2px;
  background: var(--ink);
}

.readings__over {
  color: var(--warn);
  font-weight: 600;
}

.readings__note {
  margin-top: 0.75rem;
  font-size: var(--step--1);
}
</style>
