<!--
  The status of the data sources: how many GIOŚ stations report, how many
  cities the forecast snapshot covers, and whether the optional OpenAQ layer is
  connected, each with the time of its last update.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { Activity, Database, Globe } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/format';
import { CITIES, CITIES_FETCHED_AT } from '@/data/cities';
import { GIOS_FETCHED_AT, STATIONS, hasData } from '@/data/stations';
import { OPENAQ_CONNECTED, OPENAQ_FETCHED_AT } from '@/data/openaq';

const { t, locale } = useI18n();

const rows = computed(() => [
  {
    key: 'gios',
    icon: Activity,
    text: t('status.gios', { count: STATIONS.filter(hasData).length, total: STATIONS.length }),
    ok: true,
    time: GIOS_FETCHED_AT,
  },
  {
    key: 'openMeteo',
    icon: Database,
    text: t('status.openMeteo', { count: CITIES.length }),
    ok: true,
    time: CITIES_FETCHED_AT,
  },
  {
    key: 'openaq',
    icon: Globe,
    text: t('status.openaq'),
    ok: OPENAQ_CONNECTED,
    time: OPENAQ_FETCHED_AT,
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
          <span :class="row.ok ? 'status__ok' : 'status__wait'">{{
            row.ok ? t('status.connected') : t('status.waiting')
          }}</span>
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
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 60rem) {
  .status {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

li {
  display: flex;
  gap: 0.9rem;
  padding: 1.1rem 1.25rem;
  color: var(--accent);
}

li div {
  display: grid;
  gap: 0.2rem;
  min-width: 0;
  color: var(--ink);
}

.status__ok {
  color: var(--accent-strong);
  font-weight: 600;
}

.status__wait {
  color: var(--warn);
  font-weight: 600;
}

.status__time {
  font-size: var(--step--1);
  color: var(--ink-soft);
}
</style>
