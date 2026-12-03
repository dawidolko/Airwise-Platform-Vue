<!--
  A band of air quality as a chip: a coloured dot and its word on a light wash
  of the band's colour, so the index scale reads the same on every page and the
  colour is never the only signal. Takes a band from 0 to 5, or null.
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
  <span class="band-label" :data-band="band ?? 'none'">
    <span class="band-dot" :data-band="band ?? 'none'" aria-hidden="true"></span>
    <span>{{ text }}</span>
  </span>
</template>

<style scoped>
.band-label {
  --chip: var(--band-none);
  display: inline-flex;
  align-items: center;
  gap: 0.45em;
  padding: 0.1em 0.7em 0.1em 0.5em;
  border: 1px solid color-mix(in oklab, var(--chip) 45%, transparent);
  border-radius: 999px;
  background: color-mix(in oklab, var(--chip) 16%, transparent);
  line-height: 1.5;
  white-space: nowrap;
}

.band-label[data-band='0'] {
  --chip: var(--band-0);
}
.band-label[data-band='1'] {
  --chip: var(--band-1);
}
.band-label[data-band='2'] {
  --chip: var(--band-2);
}
.band-label[data-band='3'] {
  --chip: var(--band-3);
}
.band-label[data-band='4'] {
  --chip: var(--band-4);
}
.band-label[data-band='5'] {
  --chip: var(--band-5);
}
</style>
