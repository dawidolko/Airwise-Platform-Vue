<!--
  Site header: the Airwise wordmark, the main navigation, the language switch
  (a link to the same page in the other language) and the theme toggle.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { Moon, Sun } from '@lucide/vue';
import { useI18n, pagePath, type Locale, type PageId } from '@/i18n';
import { useTheme } from '@/lib/theme';

const route = useRoute();
const { t, locale, path } = useI18n();
const { theme, toggle } = useTheme();

const other = computed<Locale>(() => (locale.value === 'pl' ? 'en' : 'pl'));
const otherPath = computed(() => {
  const page = (route.meta.page ?? 'home') as PageId;
  const slug = typeof route.params.slug === 'string' ? route.params.slug : undefined;
  return pagePath(page, other.value, page === 'station' ? slug : undefined);
});

const links = computed(() => [
  { page: 'home' as const, label: t('nav.home') },
  { page: 'map' as const, label: t('nav.map') },
  { page: 'alerts' as const, label: t('nav.alerts') },
  { page: 'about' as const, label: t('nav.about') },
]);

function isCurrent(page: PageId) {
  return route.meta.page === page || (page === 'map' && route.meta.page === 'station');
}
</script>

<template>
  <header class="site-header">
    <div class="container site-header__inner">
      <RouterLink :to="path('home')" class="wordmark">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
          <circle cx="16" cy="16" r="15" fill="var(--sky-0)" />
          <path d="M1.5 19.5h29" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round" />
          <path
            d="M6 13.5c3-2.4 6.2-2.4 9.4 0s6.6 2.4 10.6 0"
            fill="none"
            stroke="var(--accent)"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
        <span>Airwise</span>
      </RouterLink>
      <nav class="site-nav" :aria-label="t('nav.label')">
        <ul>
          <li v-for="link in links" :key="link.page">
            <RouterLink
              :to="path(link.page)"
              :aria-current="isCurrent(link.page) ? 'page' : undefined"
              >{{ link.label }}</RouterLink
            >
          </li>
        </ul>
      </nav>
      <div class="site-header__tools">
        <a :href="otherPath" :hreflang="other" :lang="other" class="tool">{{
          t('lang.switchLabel')
        }}</a>
        <button
          type="button"
          class="tool"
          :aria-pressed="theme === 'dark' ? 'true' : 'false'"
          :aria-label="t('theme.dark')"
          @click="toggle"
        >
          <Moon v-if="theme !== 'dark'" :size="18" aria-hidden="true" />
          <Sun v-else :size="18" aria-hidden="true" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: relative;
  z-index: 5;
}

.site-header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.5rem;
  padding-block: 0.9rem;
}

.wordmark {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: var(--ink);
  font-family: var(--font-display);
  font-variation-settings: 'SOFT' 100;
  font-weight: 620;
  font-size: 1.45rem;
  text-decoration: none;
  min-height: 44px;
}

.site-nav {
  order: 3;
  flex-basis: 100%;
}

.site-nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  color: var(--ink);
  text-decoration: none;
  font-weight: 550;
}

.site-nav a:hover {
  background: color-mix(in oklab, var(--surface) 70%, transparent);
}

.site-nav a[aria-current='page'] {
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.site-header__tools {
  display: flex;
  gap: 0.4rem;
  margin-left: auto;
}

.tool {
  display: inline-grid;
  place-items: center;
  min-width: 44px;
  min-height: 44px;
  padding: 0 0.6rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: color-mix(in oklab, var(--surface) 75%, transparent);
  color: var(--ink);
  font: inherit;
  font-weight: 650;
  font-size: var(--step--1);
  text-decoration: none;
  cursor: pointer;
}

.tool:hover {
  background: var(--surface);
}

@media (min-width: 56rem) {
  .site-nav {
    order: 0;
    flex-basis: auto;
  }
}
</style>
