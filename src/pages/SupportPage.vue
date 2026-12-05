<!--
  Support: why Airwise asks for it and where to give it. GitHub Sponsors is
  always shown; the Patronite link appears only once PATRONITE_URL is set in
  src/config.ts.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { Bug, Eye, Globe, Heart, RefreshCw } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { PATRONITE_URL, REPO_URL, SPONSORS_URL } from '@/config';
import PageLayout from '@/components/PageLayout.vue';
import PageHeader from '@/components/PageHeader.vue';
import PageCrumbs from '@/components/PageCrumbs.vue';
import NextSteps from '@/components/NextSteps.vue';

const { t, locale, path } = useI18n();

const sections = computed(() => [
  { id: 'ways', label: t('toc.support.ways') },
  { id: 'costs', label: t('toc.support.costs') },
]);

const crumbs = computed(() => [
  { name: t('crumbs.home'), path: path('home') },
  { name: t('nav.support'), path: path('support') },
]);

usePageHead({
  title: () => t('support.title'),
  description: () => t('support.description'),
  page: 'support',
  locale,
  crumbs,
});
</script>

<template>
  <PageLayout :sections="sections">
    <template #header>
      <PageCrumbs :crumbs="crumbs" />
      <PageHeader
        :title="t('support.h1')"
        :kicker="t('support.kicker')"
        photo="hero-bieszczady"
        :lead="t('support.text')"
      />
    </template>
    <section id="ways" class="section" aria-labelledby="support-ways">
      <h2 id="support-ways">{{ t('support.ways') }}</h2>
      <ul class="support-cards">
        <li v-reveal class="panel support-card support-card--main">
          <span class="support-card__icon" aria-hidden="true"><Heart :size="22" /></span>
          <h3>{{ t('support.sponsorsTitle') }}</h3>
          <p>{{ t('support.sponsorsText') }}</p>
          <p class="support-card__actions">
            <a :href="SPONSORS_URL" class="button" rel="noopener noreferrer">
              <Heart :size="18" aria-hidden="true" />{{ t('support.sponsors') }}
            </a>
            <a
              v-if="PATRONITE_URL"
              :href="PATRONITE_URL"
              class="button button--quiet"
              rel="noopener noreferrer"
              >{{ t('support.patronite') }}</a
            >
          </p>
        </li>
        <li v-reveal class="panel support-card">
          <span class="support-card__icon" aria-hidden="true"><Bug :size="22" /></span>
          <h3>{{ t('support.issuesTitle') }}</h3>
          <p>{{ t('support.issuesText') }}</p>
          <p class="support-card__actions">
            <a
              :href="`${REPO_URL}/issues`"
              class="button button--quiet"
              rel="noopener noreferrer"
              >{{ t('support.issues') }}</a
            >
          </p>
        </li>
      </ul>
    </section>

    <section id="costs" v-reveal class="section" aria-labelledby="support-costs">
      <h2 id="support-costs">{{ t('toc.support.costs') }}</h2>
      <p>{{ t('support.costs') }}</p>
      <ul class="support-costs">
        <li><RefreshCw :size="20" aria-hidden="true" />{{ t('support.cost.data') }}</li>
        <li><Globe :size="20" aria-hidden="true" />{{ t('support.cost.countries') }}</li>
        <li><Eye :size="20" aria-hidden="true" />{{ t('support.cost.access') }}</li>
      </ul>
    </section>

    <NextSteps :pages="['home', 'map', 'about']" />
  </PageLayout>
</template>

<style scoped>
.support-cards {
  display: grid;
  gap: 1rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

.support-card {
  display: grid;
  align-content: start;
  gap: 0.6rem;
  padding: clamp(1.25rem, 3vw, 1.75rem);
  border-radius: var(--radius-lg);
}

.support-card--main {
  background:
    linear-gradient(160deg, color-mix(in oklab, var(--sky-0) 55%, transparent), transparent 60%),
    var(--surface);
}

.support-card h3 {
  margin: 0;
  font-size: var(--step-2);
}

.support-card p {
  margin: 0;
  color: var(--ink-soft);
}

.support-card__icon {
  display: inline-grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  background: color-mix(in oklab, var(--accent) 14%, transparent);
  color: var(--accent-strong);
}

.support-card .support-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 0.5rem;
}

.support-costs {
  display: grid;
  gap: 0.75rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

.support-costs li {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  padding: 0.9rem 1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
}

.support-costs svg {
  flex: none;
  margin-top: 0.15rem;
  color: var(--accent);
}

@media (min-width: 48rem) {
  .support-cards {
    grid-template-columns: 1.3fr 1fr;
  }
}
</style>
