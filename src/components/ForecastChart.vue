<!--
  The hour-by-hour forecast as a chart (Apache ECharts, loaded only in the
  browser) with a choice of the index or one pollutant, and the same numbers
  as a table underneath for keyboard and screen reader users. Pollutant charts
  mark the WHO guideline level for reference.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import { EAQI_LIMITS, WHO_GUIDELINES, bandFromEaqi, type Pollutant } from '@/lib/aqi';
import type { Forecast } from '@/lib/forecast';
import { formatDayHour, formatNumber } from '@/lib/format';
import BandLabel from './BandLabel.vue';

type Series = 'eaqi' | Pollutant;

const props = defineProps<{ forecast: Forecast; place: string; idPrefix?: string }>();
const { t, locale } = useI18n();

const series = ref<Series>('eaqi');
const container = ref<HTMLDivElement | null>(null);
const failed = ref(false);
const chart = shallowRef<{
  setOption: (o: unknown, notMerge?: boolean) => void;
  resize: () => void;
  dispose: () => void;
} | null>(null);
let observer: MutationObserver | null = null;
let resizeObserver: ResizeObserver | null = null;
const id = computed(() => `${props.idPrefix ?? 'forecast'}-series`);

const options: { value: Series; key: MessageKey }[] = [
  { value: 'eaqi', key: 'chart.eaqi' },
  { value: 'pm25', key: 'pollutant.pm25' },
  { value: 'pm10', key: 'pollutant.pm10' },
  { value: 'no2', key: 'pollutant.no2' },
  { value: 'o3', key: 'pollutant.o3' },
];

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function option() {
  const values = props.forecast[series.value];
  const labels = props.forecast.time.map((time) =>
    formatDayHour(time, props.forecast.timezone, locale.value),
  );
  const ink = cssVar('--ink');
  const soft = cssVar('--ink-soft');
  const line = cssVar('--line');
  const bands = [0, 1, 2, 3, 4, 5].map((band) => cssVar(`--band-${band}`));
  const isIndex = series.value === 'eaqi';
  const guideline = isIndex ? null : WHO_GUIDELINES[series.value as Pollutant].value;
  return {
    animation: false,
    grid: { left: 44, right: 16, top: 24, bottom: 36 },
    textStyle: { fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif', color: soft },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value: number) => formatNumber(value, locale.value, 1),
    },
    xAxis: {
      type: 'category',
      data: labels,
      boundaryGap: false,
      axisLine: { lineStyle: { color: line } },
      axisLabel: { color: soft, interval: 11, hideOverlap: true },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      axisLabel: { color: soft },
      splitLine: { lineStyle: { color: line, type: 'dashed' } },
    },
    visualMap: isIndex
      ? {
          show: false,
          type: 'piecewise',
          dimension: 1,
          pieces: [
            { lte: EAQI_LIMITS[0], color: bands[0] },
            { gt: EAQI_LIMITS[0], lte: EAQI_LIMITS[1], color: bands[1] },
            { gt: EAQI_LIMITS[1], lte: EAQI_LIMITS[2], color: bands[2] },
            { gt: EAQI_LIMITS[2], lte: EAQI_LIMITS[3], color: bands[3] },
            { gt: EAQI_LIMITS[3], lte: EAQI_LIMITS[4], color: bands[4] },
            { gt: EAQI_LIMITS[4], color: bands[5] },
          ],
        }
      : undefined,
    series: [
      {
        type: 'line',
        name: t(options.find((o) => o.value === series.value)!.key),
        data: values,
        smooth: 0.35,
        showSymbol: false,
        lineStyle: { width: 3, color: isIndex ? undefined : cssVar('--accent') },
        itemStyle: { color: isIndex ? undefined : cssVar('--accent') },
        areaStyle: isIndex ? undefined : { color: cssVar('--accent'), opacity: 0.08 },
        markLine: guideline
          ? {
              symbol: 'none',
              silent: true,
              lineStyle: { color: ink, type: 'solid', width: 1.5 },
              label: { formatter: t('chart.who'), color: ink, position: 'insideEndTop' },
              data: [{ yAxis: guideline }],
            }
          : undefined,
      },
    ],
  };
}

async function render() {
  if (!container.value) return;
  try {
    if (!chart.value) {
      const [core, charts, components, renderers] = await Promise.all([
        import('echarts/core'),
        import('echarts/charts'),
        import('echarts/components'),
        import('echarts/renderers'),
      ]);
      core.use([
        charts.LineChart,
        components.GridComponent,
        components.TooltipComponent,
        components.VisualMapComponent,
        components.MarkLineComponent,
        renderers.SVGRenderer,
      ]);
      if (!container.value) return;
      chart.value = core.init(container.value, undefined, { renderer: 'svg' });
    }
    chart.value.setOption(option(), true);
  } catch {
    failed.value = true;
  }
}

onMounted(() => {
  void render();
  observer = new MutationObserver(() => void render());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  });
  resizeObserver = new ResizeObserver(() => chart.value?.resize());
  if (container.value) resizeObserver.observe(container.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  resizeObserver?.disconnect();
  chart.value?.dispose();
});

watch([series, () => props.forecast, locale], () => void render());

const rows = computed(() =>
  props.forecast.time.map((time, index) => ({
    time,
    eaqi: props.forecast.eaqi[index] ?? null,
    band: bandFromEaqi(props.forecast.eaqi[index]),
    pm25: props.forecast.pm25[index] ?? null,
    pm10: props.forecast.pm10[index] ?? null,
    no2: props.forecast.no2[index] ?? null,
    o3: props.forecast.o3[index] ?? null,
  })),
);
</script>

<template>
  <div class="forecast-chart">
    <div class="field forecast-chart__control">
      <label :for="id">{{ t('chart.show') }}</label>
      <select :id="id" v-model="series">
        <option v-for="o in options" :key="o.value" :value="o.value">{{ t(o.key) }}</option>
      </select>
    </div>
    <div
      ref="container"
      class="forecast-chart__canvas"
      role="img"
      :aria-label="t('chart.label', { place })"
    ></div>
    <p v-if="failed" class="notice">{{ t('chart.failed') }}</p>
    <details class="forecast-chart__table">
      <summary>{{ t('chart.table') }}</summary>
      <div tabindex="0" class="table-wrap">
        <table>
          <caption>
            {{
              t('chart.caption', { place })
            }}
          </caption>
          <thead>
            <tr>
              <th scope="col">{{ t('chart.time') }}</th>
              <th scope="col">{{ t('chart.air') }}</th>
              <th scope="col" class="num">{{ t('chart.colIndex') }}</th>
              <th scope="col" class="num">{{ t('pollutant.pm25') }}</th>
              <th scope="col" class="num">PM10</th>
              <th scope="col" class="num">NO₂</th>
              <th scope="col" class="num">O₃</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.time">
              <th scope="row">{{ formatDayHour(row.time, forecast.timezone, locale) }}</th>
              <td><BandLabel :band="row.band" /></td>
              <td class="num">{{ formatNumber(row.eaqi, locale) }}</td>
              <td class="num">{{ formatNumber(row.pm25, locale, 1) }}</td>
              <td class="num">{{ formatNumber(row.pm10, locale, 1) }}</td>
              <td class="num">{{ formatNumber(row.no2, locale, 1) }}</td>
              <td class="num">{{ formatNumber(row.o3, locale, 1) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="muted forecast-chart__unit">{{ t('chart.unit') }}</p>
    </details>
  </div>
</template>

<style scoped>
.forecast-chart {
  display: grid;
  gap: 1rem;
}

.forecast-chart__control {
  max-width: 18rem;
}

.forecast-chart__canvas {
  width: 100%;
  height: 300px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface);
}

.forecast-chart__table .table-wrap {
  max-height: 28rem;
  overflow: auto;
}

.forecast-chart__unit {
  margin-top: 0.5rem;
  font-size: var(--step--1);
}
</style>
