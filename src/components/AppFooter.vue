<!--
  Site footer: what Airwise is, where the data come from, the paired site
  Skyboard, the support links (GitHub Sponsors, and Patronite once its address
  is set in config), the source code and the author.
-->
<script setup lang="ts">
import { useI18n } from '@/i18n';
import { AUTHOR_URL, PATRONITE_URL, REPO_URL, SKYBOARD_URL, SPONSORS_URL } from '@/config';

const { t, path } = useI18n();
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
            <a :href="SKYBOARD_URL" rel="noopener">{{ t('footer.skyboard') }}</a>
          </li>
        </ul>
      </nav>
      <div>
        <h2 class="site-footer__heading">{{ t('footer.support') }}</h2>
        <ul>
          <li>
            <a :href="SPONSORS_URL" rel="noopener">{{ t('support.sponsors') }}</a>
          </li>
          <li v-if="PATRONITE_URL">
            <a :href="PATRONITE_URL" rel="noopener">{{ t('support.patronite') }}</a>
          </li>
          <li>
            <RouterLink :to="path('support')">{{ t('footer.whySupport') }}</RouterLink>
          </li>
        </ul>
      </div>
    </div>
    <div class="container site-footer__base">
      <p>
        © {{ year }} <a :href="AUTHOR_URL" rel="noopener">Dawid Olko</a>.
        <a :href="REPO_URL" rel="noopener">{{ t('footer.code') }}</a> {{ t('footer.licence') }}
      </p>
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
  padding-block: 1rem 2rem;
  border-top: 1px solid var(--line);
  color: var(--ink-soft);
}

@media (min-width: 48rem) {
  .site-footer__grid {
    grid-template-columns: 2fr 1fr 1fr;
  }
}
</style>
