<!--
  The header of an inner page: the title, one sentence about its purpose and,
  when the page shows data, the source and the time of the data.
-->
<script setup lang="ts">
defineProps<{ title: string; lead: string; meta?: string }>();
</script>

<template>
  <header v-reveal class="page-head">
    <h1>{{ title }}</h1>
    <p>{{ lead }}</p>
    <p v-if="meta" class="page-head__meta">{{ meta }}</p>
    <slot />
  </header>
</template>

<style scoped>
.page-head__meta {
  margin-top: 0.75rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}
</style>
