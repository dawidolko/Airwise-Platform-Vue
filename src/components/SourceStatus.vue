<!--
  The status of the data sources: how many GIOŚ stations report, how many
  cities the forecast snapshot covers, each with the time of its last update.
  Both sources are public and need no key.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { Activity, Database } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/format';
import { CITIES, citiesFetchedAt } from '@/data/cities';
import { GIOS_FETCHED_AT, STATIONS, hasData } from '@/data/stations';

const { t, locale } = useI18n();

const rows = computed(() => [
  {
    key: 'gios',
    icon: Activity,
    text: t('status.gios', { count: STATIONS.filter(hasData).length, total: STATIONS.length }),
    time: GIOS_FETCHED_AT,
  },
  {
    key: 'openMeteo',
    icon: Database,
    text: t('status.openMeteo', { count: CITIES.length }),
    time: citiesFetchedAt.value,
  },
]);
</script>

<template>
  <section class="section" aria-labelledby="status-title">
    <h2 id="status-title">{{ t('status.title') }}</h2>
    <p>{{ t('status.intro') }}</p>
    <ul class="status">
      <li v-for="row in rows" :key="row.key" class="panel">
        <component :is="row.icon" :size="22" aria-hidden="true" />
        <div>
          <strong>{{ row.text }}</strong>
          <span class="status__ok">{{ t('status.connected') }}</span>
          <span v-if="row.time" class="status__time">{{
            t('status.updated', { time: formatDateTime(row.time, locale) })
          }}</span>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.status {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: 1rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  gap: 0.9rem;
  padding: 1.1rem 1.25rem;
  color: var(--accent);
}

li div {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
  flex: 1;
  color: var(--ink);
}

.status__ok {
  order: -1;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--accent-strong);
  font-size: var(--step--1);
  font-weight: 700;
}

.status__ok::before {
  content: '';
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: var(--band-0);
}

.status__time {
  margin-top: auto;
  padding-top: 0.4rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}
</style>
