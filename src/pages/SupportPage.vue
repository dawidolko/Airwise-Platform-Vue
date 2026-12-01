<!--
  Support: why Airwise asks for it and where to give it. GitHub Sponsors is
  always shown; the Patronite link appears only once PATRONITE_URL is set in
  src/config.ts.
-->
<script setup lang="ts">
import { Heart } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { PATRONITE_URL, REPO_URL, SPONSORS_URL } from '@/config';

const { t, locale } = useI18n();

usePageHead({
  title: () => t('support.title'),
  description: () => t('support.description'),
  page: 'support',
  locale,
});
</script>

<template>
  <div class="container">
    <header class="page-head">
      <h1>{{ t('support.h1') }}</h1>
      <p>{{ t('support.text') }}</p>
    </header>
    <section class="panel support" aria-labelledby="support-ways">
      <h2 id="support-ways">{{ t('support.ways') }}</h2>
      <ul class="support__list">
        <li>
          <a :href="SPONSORS_URL" class="button" rel="noopener noreferrer">
            <Heart :size="18" aria-hidden="true" />{{ t('support.sponsors') }}
          </a>
        </li>
        <li v-if="PATRONITE_URL">
          <a :href="PATRONITE_URL" class="button button--quiet" rel="noopener noreferrer">{{
            t('support.patronite')
          }}</a>
        </li>
      </ul>
      <p>{{ t('support.costs') }}</p>
      <p>
        {{ t('support.other') }}
        <a :href="`${REPO_URL}/issues`" rel="noopener noreferrer">{{ t('support.issues') }}</a>
      </p>
    </section>
  </div>
</template>

<style scoped>
.support {
  padding: clamp(1.25rem, 3vw, 2rem);
  border-radius: var(--radius-lg);
  display: grid;
  gap: 1rem;
  max-width: 44rem;
}

.support__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
</style>
