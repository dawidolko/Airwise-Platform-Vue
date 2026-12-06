<!--
  Site footer: what Airwise is, where the data come from, the paired site
  Skyboard, the support block (GitHub Sponsors and Buy Coffee, and Patronite
  once its address is set in config), the source code, the author, the
  install button (shown only when the browser offers installation) and back
  to top. Below 1360 px the footer ends with room for the floating support
  and accessibility buttons, so they never cover its last row.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowUp } from '@lucide/vue';
import { useI18n, pagePath, type Locale, type PageId } from '@/i18n';
import { AUTHOR_URL, REPO_URL, SKYBOARD_URL } from '@/config';
import { DOWNLOAD_PATH } from '@/lib/support-icons';
import SupportLinks from '@/components/SupportLinks.vue';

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
      <div class="site-footer__support">
        <h2 class="site-footer__heading">{{ t('support.heading') }}</h2>
        <p class="site-footer__pitch">{{ t('support.pitch') }}</p>
        <SupportLinks />
        <p class="site-footer__more">
          <RouterLink :to="path('support')">{{ t('footer.whySupport') }}</RouterLink>
        </p>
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
      <div class="site-footer__actions">
        <button type="button" class="site-footer__install" data-pwa-install>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path
              :d="DOWNLOAD_PATH"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>{{ t('footer.install') }}</span>
        </button>
        <button type="button" class="site-footer__top" @click="toTop">
          <ArrowUp :size="18" aria-hidden="true" />
          <span>{{ t('footer.top') }}</span>
        </button>
      </div>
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

.site-footer nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.15rem;
}

.site-footer__pitch {
  margin: 0 0 0.75rem;
  color: var(--ink-soft);
}

.site-footer__more {
  margin: 0.6rem 0 0;
}

.site-footer__more a,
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

.site-footer__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.site-footer__top,
.site-footer__install {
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

.site-footer__top:hover,
.site-footer__install:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.site-footer__actions .site-footer__install {
  display: none;
}

html[data-pwa] .site-footer__actions .site-footer__install {
  display: inline-flex;
}

@media (max-width: 1360px) {
  .site-footer {
    padding-bottom: 8rem;
  }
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
