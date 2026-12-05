<!--
  The breadcrumb trail above an inner page's header: links back to the home
  page and the section, with the current page as plain text. The page passes
  the same trail to usePageHead, which writes it as BreadcrumbList data, so
  the visible trail and the structured data always match.
-->
<script setup lang="ts">
import { useI18n } from '@/i18n';
import type { Crumb } from '@/lib/head';

defineProps<{ crumbs: Crumb[] }>();
const { t } = useI18n();
</script>

<template>
  <nav class="crumbs" :aria-label="t('crumbs.label')">
    <ol>
      <li v-for="(crumb, index) in crumbs" :key="crumb.path">
        <RouterLink v-if="index < crumbs.length - 1" :to="crumb.path">{{ crumb.name }}</RouterLink>
        <span v-else aria-current="page">{{ crumb.name }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.crumbs {
  padding-top: 1.5rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

ol {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

li:not(:last-child)::after {
  content: '/';
  margin: 0 0.5rem;
}

a {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
}

[aria-current] {
  color: var(--ink);
}
</style>
