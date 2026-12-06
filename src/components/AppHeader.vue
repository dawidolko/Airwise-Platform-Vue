<!--
  Site header: the Airwise wordmark, the main navigation, the support pill,
  the language switch (a link to the same page in the other language) and the
  theme toggle. Below 56rem the navigation folds into a drawer that ends with
  the two support options.
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Menu, Moon, Sun, X } from '@lucide/vue';
import { useI18n, pagePath, type Locale, type PageId } from '@/i18n';
import { useTheme } from '@/lib/theme';
import NavSupport from '@/components/NavSupport.vue';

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

const drawer = ref<HTMLDialogElement | null>(null);
const opener = ref<HTMLButtonElement | null>(null);
const open = ref(false);
const wide = '(min-width: 56rem)';
let query: MediaQueryList | null = null;

function openMenu() {
  drawer.value?.showModal();
  open.value = true;
}

function closeMenu() {
  if (drawer.value?.open) drawer.value.close();
}

function onClosed() {
  open.value = false;
  void nextTick(() => opener.value?.focus({ preventScroll: true }));
}

function onBackdrop(event: MouseEvent) {
  if (event.target === drawer.value) closeMenu();
}

function onWide(event: MediaQueryListEvent) {
  if (event.matches) closeMenu();
}

watch(
  () => route.fullPath,
  () => closeMenu(),
);

onMounted(() => {
  query = window.matchMedia(wide);
  query.addEventListener('change', onWide);
});

onBeforeUnmount(() => query?.removeEventListener('change', onWide));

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
        <NavSupport />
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
        <button
          ref="opener"
          type="button"
          class="tool tool--menu"
          aria-haspopup="dialog"
          :aria-expanded="open ? 'true' : 'false'"
          aria-controls="menu-drawer"
          @click="openMenu"
        >
          <Menu :size="18" aria-hidden="true" />
          <span>{{ t('nav.menu') }}</span>
        </button>
      </div>
    </div>
    <dialog
      id="menu-drawer"
      ref="drawer"
      class="drawer"
      :aria-label="t('nav.label')"
      @close="onClosed"
      @click="onBackdrop"
    >
      <div class="drawer__head">
        <span class="drawer__title">{{ t('nav.menu') }}</span>
        <button type="button" class="tool" :aria-label="t('nav.close')" @click="closeMenu">
          <X :size="18" aria-hidden="true" />
        </button>
      </div>
      <nav :aria-label="t('nav.label')">
        <ul>
          <li v-for="link in links" :key="link.page">
            <RouterLink
              :to="path(link.page)"
              :aria-current="isCurrent(link.page) ? 'page' : undefined"
              >{{ link.label }}</RouterLink
            >
          </li>
          <li>
            <RouterLink :to="path('support')">{{ t('nav.support') }}</RouterLink>
          </li>
        </ul>
      </nav>
      <NavSupport menu />
    </dialog>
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
  font-weight: 800;
  font-size: 1.45rem;
  text-decoration: none;
  min-height: 44px;
}

.site-nav {
  display: none;
}

.tool--menu {
  display: inline-flex;
  gap: 0.4rem;
}

@media (max-width: 26rem) {
  .tool--menu span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.drawer {
  position: fixed;
  inset: 0 0 0 auto;
  width: min(20rem, 100vw);
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0;
  padding: 1rem;
  border: 0;
  border-left: 1px solid var(--line);
  background: var(--paper);
  color: var(--ink);
  box-shadow: var(--shadow);
}

.drawer::backdrop {
  background: rgb(10 20 26 / 45%);
}

.drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.drawer__title {
  font-family: var(--font-display);
  font-size: var(--step-2);
  font-weight: 600;
}

.drawer ul {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.drawer a {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0 0.9rem;
  border-radius: var(--radius-sm);
  color: var(--ink);
  font-weight: 600;
  text-decoration: none;
}

.drawer a:hover {
  background: var(--surface);
}

.drawer a[aria-current='page'] {
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-width: var(--control-h);
  height: var(--control-h);
  padding: 0 0.85rem;
  border: 1px solid var(--control-border);
  border-radius: var(--control-radius);
  background: color-mix(in oklab, var(--surface) 75%, transparent);
  color: var(--ink);
  font: inherit;
  font-weight: 650;
  font-size: var(--step--1);
  text-decoration: none;
  cursor: pointer;
}

.tool:hover {
  border-color: var(--accent);
  background: var(--surface);
}

.tool[aria-pressed='true'] {
  border-color: var(--accent);
  color: var(--accent);
}

@media (min-width: 56rem) {
  .site-nav {
    display: block;
  }

  .tool--menu,
  .drawer {
    display: none !important;
  }
}
</style>
