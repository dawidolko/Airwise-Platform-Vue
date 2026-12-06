<!--
  The support entry of the header: a heart pill before the language switch
  that opens a small panel with GitHub Sponsors and Buy Coffee. A mouse opens
  it after a short hover, keyboard focus and a click or tap open it too;
  Escape, a click elsewhere or focus leaving it close it, and Escape returns
  focus to the pill. Up to 1199 px the pill shows only the heart; below
  56rem, where the navigation folds into the drawer, it is hidden. With the
  `menu` prop it renders instead the section that ends the drawer: the same
  two options as full-width buttons.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from '@/i18n';
import { COFFEE_URL, SPONSORS_URL } from '@/config';
import { CUP_PATH, GITHUB_PATH, HEART_PATH } from '@/lib/support-icons';

defineProps<{ menu?: boolean }>();
const { t } = useI18n();

const options = computed(() => [
  {
    key: 'sponsors',
    href: SPONSORS_URL,
    name: 'GitHub Sponsors',
    note: t('navSupport.sponsorsNote'),
  },
  { key: 'coffee', href: COFFEE_URL, name: 'Buy Coffee', note: t('navSupport.coffeeNote') },
]);

const open = ref(false);
const root = ref<HTMLElement | null>(null);
const button = ref<HTMLButtonElement | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

function later(next: boolean) {
  clearTimeout(timer);
  timer = setTimeout(() => (open.value = next), next ? 150 : 250);
}

function onPointerEnter(event: PointerEvent) {
  if (event.pointerType === 'mouse') later(true);
}

function onPointerLeave(event: PointerEvent) {
  if (event.pointerType === 'mouse') later(false);
}

function onFocusIn(event: FocusEvent) {
  const from = event.relatedTarget as Node | null;
  if (
    event.target === button.value &&
    !root.value?.contains(from) &&
    button.value?.matches(':focus-visible')
  ) {
    open.value = true;
  }
}

function onFocusOut(event: FocusEvent) {
  if (!root.value?.contains(event.relatedTarget as Node | null)) open.value = false;
}

function toggle() {
  clearTimeout(timer);
  open.value = !open.value;
}

function onKeydown(event: KeyboardEvent) {
  if (open.value && event.key === 'Escape') {
    open.value = false;
    button.value?.focus();
  }
}

function onClick(event: MouseEvent) {
  if (open.value && !root.value?.contains(event.target as Node)) open.value = false;
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('click', onClick);
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  window.removeEventListener('keydown', onKeydown);
  window.removeEventListener('click', onClick);
});
</script>

<template>
  <section v-if="menu" class="menu-support" aria-labelledby="menu-support-title">
    <h2 id="menu-support-title" class="menu-support__title">
      <svg
        class="heart"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
        focusable="false"
      >
        <path fill="currentColor" :d="HEART_PATH" />
      </svg>
      {{ t('navSupport.label') }}
    </h2>
    <p class="pitch">{{ t('navSupport.pitch') }}</p>
    <a
      v-for="option in options"
      :key="option.key"
      class="option"
      :href="option.href"
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg
        v-if="option.key === 'sponsors'"
        viewBox="0 0 16 16"
        width="22"
        height="22"
        aria-hidden="true"
        focusable="false"
      >
        <path fill="currentColor" :d="GITHUB_PATH" />
      </svg>
      <svg v-else viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <path
          :d="CUP_PATH"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span class="text">
        <strong>{{ option.name }}</strong>
        <small>{{ option.note }}</small>
      </span>
      <span class="visually-hidden">{{ ` ${t('support.newTab')}` }}</span>
    </a>
  </section>
  <div
    v-else
    ref="root"
    class="nav-support"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <button
      ref="button"
      type="button"
      class="pill"
      :aria-expanded="open ? 'true' : 'false'"
      aria-controls="nav-support-panel"
      :title="t('navSupport.title')"
      @click="toggle"
    >
      <svg
        class="heart"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
        focusable="false"
      >
        <path fill="currentColor" :d="HEART_PATH" />
      </svg>
      <span class="label">{{ t('navSupport.label') }}</span>
    </button>
    <div id="nav-support-panel" class="panel" :hidden="!open">
      <p class="pitch">{{ t('navSupport.pitch') }}</p>
      <a
        v-for="option in options"
        :key="option.key"
        class="option"
        :href="option.href"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          v-if="option.key === 'sponsors'"
          viewBox="0 0 16 16"
          width="22"
          height="22"
          aria-hidden="true"
          focusable="false"
        >
          <path fill="currentColor" :d="GITHUB_PATH" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path
            :d="CUP_PATH"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="text">
          <strong>{{ option.name }}</strong>
          <small>{{ option.note }}</small>
        </span>
        <span class="visually-hidden">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.nav-support {
  position: relative;
}

.pill {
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
  white-space: nowrap;
  cursor: pointer;
}

.pill:hover,
.pill[aria-expanded='true'] {
  border-color: var(--accent);
  background: var(--surface);
}

.heart {
  flex: none;
  color: var(--band-4);
}

.panel {
  position: absolute;
  z-index: 20;
  top: calc(100% + 0.5rem);
  right: 0;
  display: grid;
  gap: 0.5rem;
  width: min(20rem, calc(100vw - 2rem));
  padding: 1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--paper);
  color: var(--ink);
  box-shadow: var(--shadow);
  animation: drop 150ms ease-out;
}

.panel[hidden] {
  display: none;
}

.pitch {
  margin: 0 0 0.25rem;
  font-weight: 650;
}

.option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.25rem;
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--control-border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--ink);
  text-decoration: none;
  transition:
    border-color 150ms ease,
    color 150ms ease;
}

.option:hover {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.option svg {
  flex: none;
}

.text {
  display: grid;
  gap: 0.1rem;
  line-height: 1.25;
}

.text small {
  color: var(--ink-soft);
  font-size: var(--step--1);
}

.menu-support {
  display: grid;
  gap: 0.5rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}

.menu-support__title {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--step-1);
  font-weight: 650;
}

.menu-support .option {
  width: 100%;
  min-height: 56px;
}

@keyframes drop {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .panel {
    animation: none;
  }

  .option {
    transition: none;
  }
}

@media (max-width: 55.99rem) {
  .nav-support {
    display: none;
  }
}

@media (max-width: 1199px) {
  .pill {
    padding: 0;
  }

  .label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
</style>
