<!--
  Site footer: what Airwise is, where the data come from, the paired site
  Skyboard, the support links (GitHub Sponsors, and Patronite once its address
  is set in config), the source code and the author.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowUp } from '@lucide/vue';
import { useI18n, pagePath, type Locale, type PageId } from '@/i18n';
import { AUTHOR_URL, PATRONITE_URL, REPO_URL, SKYBOARD_URL, SPONSORS_URL } from '@/config';

const route = useRoute();
const { t, path, locale } = useI18n();
const other = computed<Locale>(() => (locale.value === 'pl' ? 'en' : 'pl'));
const otherPath = computed(() => {
  const page = (route.meta.page ?? 'home') as PageId;
  const slug = typeof route.params.slug === 'string' ? route.params.slug : undefined;
  return pagePath(page, other.value, page === 'station' ? slug : undefined);
});

function toTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  document.getElementById('main')?.focus({ preventScroll: true });
}
const year = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="container site-footer__grid">
      <div>
        <p class="site-footer__name">Airwise</p>
        <p>{{ t('footer.about') }}</p>
        <p class="muted site-footer__data">{{ t('footer.data') }}</p>
      </div>
      <nav :aria-label="t('footer.nav')">
        <h2 class="site-footer__heading">{{ t('footer.explore') }}</h2>
        <ul>
          <li>
            <RouterLink :to="path('map')">{{ t('nav.map') }}</RouterLink>
          </li>
          <li>
            <RouterLink :to="path('alerts')">{{ t('nav.alerts') }}</RouterLink>
          </li>
          <li>
            <RouterLink :to="path('about')">{{ t('nav.about') }}</RouterLink>
          </li>
          <li>
            <RouterLink :to="`${path('about')}#sources`">{{ t('footer.sources') }}</RouterLink>
          </li>
          <li>
            <RouterLink :to="`${path('about')}#accessibility`">{{
              t('footer.accessibility')
            }}</RouterLink>
          </li>
          <li>
            <a :href="SKYBOARD_URL" rel="noopener noreferrer">{{ t('footer.skyboard') }}</a>
          </li>
        </ul>
      </nav>
      <div>
        <h2 class="site-footer__heading">{{ t('footer.support') }}</h2>
        <ul>
          <li>
            <a :href="SPONSORS_URL" rel="noopener noreferrer">{{ t('support.sponsors') }}</a>
          </li>
          <li v-if="PATRONITE_URL">
            <a :href="PATRONITE_URL" rel="noopener noreferrer">{{ t('support.patronite') }}</a>
          </li>
          <li>
            <RouterLink :to="path('support')">{{ t('footer.whySupport') }}</RouterLink>
          </li>
        </ul>
      </div>
    </div>
    <div class="container site-footer__base">
      <p>
        <span>© {{ year }}</span>
        <span
          ><a :href="AUTHOR_URL" rel="noopener noreferrer"
            >{{ t('footer.author') }}: Dawid Olko</a
          ></span
        >
        <span
          ><a :href="REPO_URL" rel="noopener noreferrer">{{ t('footer.code') }}</a>
          {{ t('footer.licence') }}</span
        >
        <span
          >{{ t('footer.language') }}:
          <a :href="otherPath" :hreflang="other" :lang="other">{{ t('lang.switchLabel') }}</a></span
        >
      </p>
      <button type="button" class="site-footer__top" @click="toTop">
        <ArrowUp :size="18" aria-hidden="true" />
        <span>{{ t('footer.top') }}</span>
      </button>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 4rem;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  font-size: var(--step--1);
}

.site-footer__grid {
  display: grid;
  gap: 2rem;
  padding-block: 2.5rem 1.5rem;
}

.site-footer__name {
  font-family: var(--font-display);
  font-variation-settings: 'SOFT' 100;
  font-size: var(--step-2);
  font-weight: 600;
  margin-bottom: 0.4rem;
}

.site-footer__data {
  margin-top: 0.8rem;
}

.site-footer__heading {
  font-family: var(--font-body);
  font-size: var(--step-0);
  font-weight: 650;
  letter-spacing: 0;
  margin-bottom: 0.5rem;
}

.site-footer ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.15rem;
}

.site-footer li a {
  display: inline-flex;
  min-height: 32px;
  align-items: center;
}

.site-footer__base {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 1rem 2rem;
  border-top: 1px solid var(--line);
  color: var(--ink-soft);
}

.site-footer__base p {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0;
  margin: 0;
}

.site-footer__base p > span + span::before {
  content: '·';
  margin-inline: 0.65rem;
  color: var(--ink-soft);
  font-weight: 700;
}

.site-footer__top {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0 1rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.site-footer__top:hover {
  border-color: var(--accent);
  color: var(--accent);
}

@media (max-width: 40rem) {
  .site-footer__base p {
    flex-direction: column;
    align-items: flex-start;
  }

  .site-footer__base p > span + span::before {
    content: none;
  }
}

@media (min-width: 48rem) {
  .site-footer__grid {
    grid-template-columns: 2fr 1fr 1fr;
  }
}
</style>
