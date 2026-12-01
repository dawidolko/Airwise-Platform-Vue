<!--
  A band of air quality as a coloured dot followed by its word, so the colour
  is never the only signal. Takes a band from 0 to 5, or null for no data.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import type { Band } from '@/lib/aqi';

const props = defineProps<{ band: Band | null; suffix?: string }>();
const { t } = useI18n();
const text = computed(() => {
  const word = props.band === null ? t('band.none') : t(`band.${props.band}` as MessageKey);
  return props.suffix ? `${word} ${props.suffix}` : word;
});
</script>

<template>
  <span class="band-label">
    <span class="band-dot" :data-band="band ?? 'none'" aria-hidden="true"></span>
    <span>{{ text }}</span>
  </span>
</template>

<style scoped>
.band-label {
  display: inline-flex;
  align-items: center;
  gap: 0.45em;
  white-space: nowrap;
}
</style>
