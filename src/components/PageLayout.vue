<!--
  The frame of a long page: a page header (title, purpose, data source and
  date), a section sidebar with scroll-spy, and the page content. On wide
  screens the sidebar is a sticky "On this page" list; on narrow screens it is
  a collapsible bar that sticks to the top and shows the current section. The
  current section is marked with aria-current="location", the address hash
  follows the scroll, and an indicator slides between entries.
-->
<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ChevronDown } from '@lucide/vue';
import { useI18n } from '@/i18n';

export interface PageSection {
  id: string;
  label: string;
}

const props = defineProps<{ sections: PageSection[]; wide?: boolean }>();
const { t } = useI18n();

const active = ref('');
const open = ref(false);
const list = ref<HTMLElement | null>(null);
const indicator = ref({ top: 0, height: 0, visible: false });
let frame = 0;
let userScrolled = false;

function currentSection(): string {
  let found = props.sections[0]?.id ?? '';
  for (const section of props.sections) {
    const el = document.getElementById(section.id);
    if (el && el.getBoundingClientRect().top <= 140) found = section.id;
  }
  return found;
}

function moveIndicator() {
  const link = list.value?.querySelector<HTMLElement>('[aria-current="location"]');
  if (!link) {
    indicator.value = { ...indicator.value, visible: false };
    return;
  }
  indicator.value = { top: link.offsetTop, height: link.offsetHeight, visible: true };
}

function update() {
  frame = 0;
  const next = currentSection();
  if (next === active.value) return;
  active.value = next;
  if (userScrolled && history.replaceState) {
    history.replaceState(history.state, '', `${location.pathname}${location.search}#${next}`);
  }
  void nextTick(moveIndicator);
}

function onScroll() {
  userScrolled = true;
  if (!frame) frame = requestAnimationFrame(update);
}

function choose(id: string, event: Event) {
  event.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  userScrolled = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  open.value = false;
}

onMounted(() => {
  active.value = currentSection();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  void nextTick(moveIndicator);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
  if (frame) cancelAnimationFrame(frame);
});

watch(
  () => props.sections,
  () => {
    active.value = currentSection();
    void nextTick(moveIndicator);
  },
);

const activeLabel = () => props.sections.find((section) => section.id === active.value)?.label;
</script>

<template>
  <div class="container page-layout" :class="{ 'page-layout--wide': wide }">
    <div class="page-layout__head">
      <slot name="header" />
    </div>
    <nav class="page-nav" :aria-label="t('onpage.title')">
      <button
        type="button"
        class="page-nav__toggle"
        :aria-expanded="open ? 'true' : 'false'"
        aria-controls="page-nav-list"
        @click="open = !open"
      >
        <span class="page-nav__title">{{ t('onpage.title') }}</span>
        <span class="page-nav__current">{{ activeLabel() }}</span>
        <ChevronDown :size="18" aria-hidden="true" class="page-nav__chevron" />
      </button>
      <ul id="page-nav-list" ref="list" class="page-nav__list" :data-open="open ? 'true' : 'false'">
        <span
          v-if="indicator.visible"
          class="page-nav__indicator"
          aria-hidden="true"
          :style="{ transform: `translateY(${indicator.top}px)`, height: `${indicator.height}px` }"
        ></span>
        <li v-for="section in sections" :key="section.id">
          <a
            :href="`#${section.id}`"
            :aria-current="section.id === active ? 'location' : undefined"
            @click="choose(section.id, $event)"
            >{{ section.label }}</a
          >
        </li>
      </ul>
    </nav>
    <div class="page-layout__main">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.page-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0 2.5rem;
  align-items: start;
}

.page-nav {
  position: sticky;
  top: 0;
  z-index: 4;
  margin-inline: calc(var(--gutter) * -1);
  padding-inline: var(--gutter);
  background: color-mix(in oklab, var(--paper) 94%, transparent);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(8px);
}

.page-nav__toggle {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  min-height: 48px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink);
  font: inherit;
  cursor: pointer;
}

.page-nav__title {
  font-weight: 650;
}

.page-nav__current {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--accent-strong);
  text-align: right;
}

.page-nav__chevron {
  transition: transform 0.2s ease;
}

.page-nav__toggle[aria-expanded='true'] .page-nav__chevron {
  transform: rotate(180deg);
}

.page-nav__list {
  position: relative;
  display: none;
  margin: 0;
  padding: 0 0 0.75rem;
  list-style: none;
}

.page-nav__list[data-open='true'] {
  display: grid;
}

.page-nav__indicator {
  display: none;
}

.page-nav a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 0.75rem;
  border-radius: var(--radius-sm);
  color: var(--ink);
  text-decoration: none;
  transition: background-color 0.15s ease;
}

.page-nav a:hover {
  background: var(--surface-2);
}

.page-nav a[aria-current='location'] {
  font-weight: 650;
  color: var(--accent-strong);
}

.page-layout--wide {
  max-width: 84rem;
}

.page-layout__head {
  grid-column: 1 / -1;
}

.page-layout__main {
  min-width: 0;
}

@media (min-width: 64rem) {
  .page-layout {
    grid-template-columns: 15rem minmax(0, 1fr);
  }

  .page-nav {
    top: 1.5rem;
    margin: 0;
    padding: 0;
    background: none;
    border-bottom: 0;
    backdrop-filter: none;
    grid-row: 2;
    grid-column: 1;
  }

  .page-layout__main {
    grid-row: 2;
    grid-column: 2;
  }

  .page-nav__toggle {
    pointer-events: none;
    min-height: 2rem;
    margin-bottom: 0.5rem;
  }

  .page-nav__current,
  .page-nav__chevron {
    display: none;
  }

  .page-nav__list,
  .page-nav__list[data-open='false'] {
    display: grid;
    padding: 0 0 0 0.25rem;
    border-left: 2px solid var(--line);
  }

  .page-nav__indicator {
    position: absolute;
    left: -2px;
    top: 0;
    display: block;
    width: 2px;
    background: var(--accent);
    transition:
      transform 0.25s ease,
      height 0.25s ease;
  }

  .page-nav a[aria-current='location'] {
    background: color-mix(in oklab, var(--accent) 12%, transparent);
  }
}

@media (prefers-reduced-motion: reduce) {
  .page-nav__indicator,
  .page-nav__chevron,
  .page-nav a {
    transition: none;
  }
}
</style>
