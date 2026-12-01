<!--
  Support: why Airwise asks for it and where to give it. GitHub Sponsors is
  always shown; the Patronite link appears only once PATRONITE_URL is set in
  src/config.ts.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { Heart } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { PATRONITE_URL, REPO_URL, SPONSORS_URL } from '@/config';
import PageLayout from '@/components/PageLayout.vue';
import PageHeader from '@/components/PageHeader.vue';
import NextSteps from '@/components/NextSteps.vue';

const { t, locale } = useI18n();

const sections = computed(() => [
  { id: 'ways', label: t('toc.support.ways') },
  { id: 'costs', label: t('toc.support.costs') },
  { id: 'other', label: t('toc.support.other') },
]);

usePageHead({
  title: () => t('support.title'),
  description: () => t('support.description'),
  page: 'support',
  locale,
});
</script>

<template>
  <PageLayout :sections="sections">
    <template #header>
      <PageHeader :title="t('support.h1')" :lead="t('support.text')" />
    </template>
    <section id="ways" v-reveal class="section panel support" aria-labelledby="support-ways">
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
    </section>

    <section id="costs" v-reveal class="section" aria-labelledby="support-costs">
      <h2 id="support-costs">{{ t('toc.support.costs') }}</h2>
      <p>{{ t('support.costs') }}</p>
    </section>

    <section id="other" v-reveal class="section" aria-labelledby="support-other">
      <h2 id="support-other">{{ t('toc.support.other') }}</h2>
      <p>
        {{ t('support.other') }}
        <a :href="`${REPO_URL}/issues`" rel="noopener noreferrer">{{ t('support.issues') }}</a>
      </p>
    </section>

    <NextSteps :pages="['home', 'map', 'about']" />
  </PageLayout>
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
