<!--
  The source line every screen carries: who the data come from, under which
  terms, and when they were last updated.
-->
<script setup lang="ts">
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/format';

export interface SourceItem {
  name: string;
  url: string;
  time?: string | null;
  timeLabel?: 'updated' | 'fetched';
  note?: string;
}

defineProps<{ sources: SourceItem[] }>();
const { t, locale } = useI18n();

function tail(source: SourceItem): string {
  const parts: string[] = [];
  if (source.time) {
    const key = source.timeLabel === 'fetched' ? 'source.fetched' : 'source.updated';
    parts.push(`, ${t(key, { time: formatDateTime(source.time, locale.value) })}.`);
  } else parts.push('.');
  if (source.note) parts.push(` ${source.note}`);
  return parts.join('');
}
</script>

<template>
  <aside class="source-note" :aria-label="t('source.label')">
    <p v-for="source in sources" :key="source.name">
      <span class="source-note__label">{{ t('source.label') }}: </span>
      <a :href="source.url" rel="noopener noreferrer">{{ source.name }}</a>
      <span>{{ tail(source) }}</span>
    </p>
  </aside>
</template>

<style scoped>
.source-note {
  display: grid;
  gap: 0.25rem;
  margin-top: 1.25rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.source-note__label {
  font-weight: 600;
}
</style>
