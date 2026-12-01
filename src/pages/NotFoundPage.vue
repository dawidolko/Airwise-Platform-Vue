<!--
  The page for an address that does not exist. It is prerendered once as
  404.html for GitHub Pages and picks its language from the address it is
  shown for.
-->
<script setup lang="ts">
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';

const { t, locale, path } = useI18n();

usePageHead({
  title: () => t('notFound.title'),
  description: () => t('notFound.text'),
  page: 'notFound',
  locale,
  noindex: true,
});
</script>

<template>
  <div class="container">
    <header class="page-head">
      <h1>{{ t('notFound.title') }}</h1>
      <p>{{ t('notFound.text') }}</p>
    </header>
    <p>
      <RouterLink :to="path('home')" class="button">{{ t('notFound.home') }}</RouterLink>
    </p>
  </div>
</template>
