<!--
  Every GIOŚ station as a table that can be filtered by voivodeship or name
  and sorted by any column; the same stations as the map, for keyboard and
  screen reader users and for anyone who prefers a list. Filtering emits the
  visible stations so the map can follow.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { MapPin } from '@lucide/vue';
import { useI18n, type MessageKey } from '@/i18n';
import { usePaging } from '@/lib/paging';
import { bandFromGiosLevel } from '@/lib/aqi';
import { formatHour, formatNumber } from '@/lib/format';
import { latestUpdate, VOIVODESHIPS, type Station } from '@/data/stations';
import BandLabel from './BandLabel.vue';
import PaginationBar from './PaginationBar.vue';

type Column = 'name' | 'index' | 'pm25' | 'pm10' | 'updated';

const props = defineProps<{ stations: Station[] }>();
const emit = defineEmits<{ filtered: [stations: Station[]]; select: [slug: string] }>();
const { t, locale, path } = useI18n();

const region = ref('');
const query = ref('');
const sortBy = ref<Column>('index');
const descending = ref(true);

function value(station: Station, column: Column): number | string | null {
  if (column === 'name') return station.name;
  if (column === 'index') return station.index?.level ?? null;
  if (column === 'updated') return latestUpdate(station);
  return station.readings[column]?.value ?? null;
}

const filtered = computed(() => {
  const needle = query.value.trim().toLocaleLowerCase('pl');
  return props.stations.filter(
    (station) =>
      (!region.value || station.voivodeship === region.value) &&
      (!needle ||
        station.name.toLocaleLowerCase('pl').includes(needle) ||
        (station.city ?? '').toLocaleLowerCase('pl').includes(needle)),
  );
});

const sorted = computed(() =>
  [...filtered.value].sort((a, b) => {
    const va = value(a, sortBy.value);
    const vb = value(b, sortBy.value);
    if (va === null && vb === null) return a.name.localeCompare(b.name, 'pl');
    if (va === null) return 1;
    if (vb === null) return -1;
    const order =
      typeof va === 'string' && typeof vb === 'string'
        ? va.localeCompare(vb, 'pl')
        : Number(va) - Number(vb);
    return descending.value ? -order : order;
  }),
);

watch(filtered, (list) => emit('filtered', list), { immediate: true });

const total = computed(() => sorted.value.length);
const paging = usePaging(total);
const pageRows = computed(() =>
  sorted.value.slice(
    (paging.page.value - 1) * paging.size.value,
    paging.page.value * paging.size.value,
  ),
);

watch([region, query, sortBy, descending], () => {
  paging.page.value = 1;
});

function sort(column: Column) {
  if (sortBy.value === column) descending.value = !descending.value;
  else {
    sortBy.value = column;
    descending.value = column !== 'name';
  }
}

function ariaSort(column: Column) {
  if (sortBy.value !== column) return 'none';
  return descending.value ? 'descending' : 'ascending';
}

const columns: { key: Column; label: MessageKey; num?: boolean }[] = [
  { key: 'name', label: 'map.col.station' },
  { key: 'index', label: 'map.col.index' },
  { key: 'pm25', label: 'map.col.pm25', num: true },
  { key: 'pm10', label: 'map.col.pm10', num: true },
  { key: 'updated', label: 'map.col.updated', num: true },
];

function regionLabel(name: string) {
  return name.charAt(0).toLocaleUpperCase('pl') + name.slice(1);
}
</script>

<template>
  <div class="station-table">
    <div class="station-table__filters">
      <div class="field">
        <label for="station-region">{{ t('map.filter') }}</label>
        <select id="station-region" v-model="region">
          <option value="">{{ t('map.all') }}</option>
          <option v-for="name in VOIVODESHIPS" :key="name" :value="name">
            {{ regionLabel(name) }}
          </option>
        </select>
      </div>
      <div class="field">
        <label for="station-query">{{ t('map.search') }}</label>
        <input id="station-query" v-model="query" type="search" autocomplete="off" />
      </div>
      <p class="station-table__count" role="status" aria-live="polite">
        {{ t('map.count', { shown: filtered.length, total: stations.length }) }}
      </p>
    </div>
    <div tabindex="0" class="table-wrap table-stack">
      <table>
        <caption class="visually-hidden">
          {{
            t('map.tableCaption')
          }}
        </caption>
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              :class="{ num: column.num }"
              :aria-sort="ariaSort(column.key)"
            >
              <button type="button" class="sort" @click="sort(column.key)">
                {{ t(column.label) }}
                <span aria-hidden="true" class="sort__arrow">{{
                  sortBy === column.key ? (descending ? '↓' : '↑') : '↕'
                }}</span>
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="station in pageRows" :key="station.id">
            <th scope="row">
              <span class="station-table__cell">
                <RouterLink :to="path('station', station.slug)">{{ station.name }}</RouterLink>
                <button
                  type="button"
                  class="station-table__pin"
                  :aria-label="t('panel.onMap', { name: station.name })"
                  :title="t('panel.onMap', { name: station.name })"
                  @click="emit('select', station.slug)"
                >
                  <MapPin :size="18" aria-hidden="true" />
                </button>
              </span>
            </th>
            <td :data-label="t('map.col.index')">
              <BandLabel :band="bandFromGiosLevel(station.index?.level)" />
            </td>
            <td class="num" :data-label="t('map.col.pm25')">
              {{ formatNumber(station.readings.pm25?.value, locale, 1) }}
            </td>
            <td class="num" :data-label="t('map.col.pm10')">
              {{ formatNumber(station.readings.pm10?.value, locale, 1) }}
            </td>
            <td class="num" :data-label="t('map.col.updated')">
              {{
                latestUpdate(station)
                  ? formatHour(latestUpdate(station)!, 'Europe/Warsaw', locale)
                  : '–'
              }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <PaginationBar
      id-prefix="stations"
      :page="paging.page.value"
      :pages="paging.pages.value"
      :size="paging.size.value"
      :from="paging.from.value"
      :to="paging.to.value"
      :total="total"
      @update:page="paging.page.value = $event"
      @update:size="paging.setSize($event)"
    />
    <p class="muted station-table__unit">{{ t('map.unit') }}</p>
  </div>
</template>

<style scoped>
.station-table__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 1rem 1.25rem;
  margin-bottom: 1rem;
}

.station-table__filters .field {
  flex: 1 1 14rem;
  max-width: 20rem;
}

.station-table__count {
  color: var(--ink-soft);
  padding-bottom: 0.6rem;
}

.station-table .table-wrap {
  overflow-x: auto;
}

.station-table__cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.station-table__pin {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-block: -0.6rem;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--accent);
  cursor: pointer;
}

.station-table__pin:hover {
  background: color-mix(in oklab, var(--accent) 14%, transparent);
}

thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 0;
}

.sort {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  width: 100%;
  min-height: 44px;
  padding: 0.5rem 1rem;
  border: 0;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-weight: 650;
  cursor: pointer;
}

th.num .sort {
  justify-content: flex-end;
}

.sort__arrow {
  color: var(--ink-soft);
}

.station-table__unit {
  margin-top: 0.5rem;
  font-size: var(--step--1);
}

@media (max-width: 40rem) {
  .sort {
    width: auto;
    min-height: 44px;
    padding: 0 0.85rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    font-size: var(--step--1);
  }

  th[aria-sort='ascending'] .sort,
  th[aria-sort='descending'] .sort {
    border-color: var(--accent);
    color: var(--accent-strong);
  }
}
</style>
