<!--
  The support choice: GitHub Sponsors and Buy Coffee as two equal, branded
  pill buttons with their marks. Both open in a new tab, which hidden text
  announces to screen readers. Side by side where there is room, stacked
  otherwise, and a label never wraps. Patronite joins only once PATRONITE_URL
  in src/config.ts is set. Used by the footer block and the support page.
-->
<script setup lang="ts">
import { useI18n } from '@/i18n';
import { COFFEE_URL, PATRONITE_URL, SPONSORS_URL } from '@/config';
import { CUP_PATH, GITHUB_PATH, HEART_PATH } from '@/lib/support-icons';

const { t } = useI18n();
</script>

<template>
  <ul class="support-links">
    <li>
      <a
        class="support-choice"
        :href="SPONSORS_URL"
        target="_blank"
        rel="noopener noreferrer"
        data-support="sponsors"
      >
        <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" focusable="false">
          <path fill="currentColor" :d="GITHUB_PATH" />
        </svg>
        <span>GitHub Sponsors</span>
        <svg
          class="support-choice__heart"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          aria-hidden="true"
          focusable="false"
        >
          <path fill="currentColor" :d="HEART_PATH" />
        </svg>
        <span class="visually-hidden">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </li>
    <li>
      <a
        class="support-choice"
        :href="COFFEE_URL"
        target="_blank"
        rel="noopener noreferrer"
        data-support="coffee"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <path
            :d="CUP_PATH"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>Buy Coffee</span>
        <span class="visually-hidden">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </li>
    <li v-if="PATRONITE_URL">
      <a class="support-choice" :href="PATRONITE_URL" target="_blank" rel="noopener noreferrer">
        <span>{{ t('support.patronite') }}</span>
        <span class="visually-hidden">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.support-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 0.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.support-choice {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: var(--control-h);
  padding: 0.4rem 1rem;
  border: 1px solid var(--control-border);
  border-radius: var(--control-radius);
  background: var(--surface);
  color: var(--ink);
  font-weight: 650;
  font-size: var(--step--1);
  text-decoration: none;
  white-space: nowrap;
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.support-choice svg {
  flex: none;
}

.support-choice:hover {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.support-choice__heart {
  color: var(--band-4);
}

@media (prefers-reduced-motion: reduce) {
  .support-choice {
    transition: none;
  }
}
</style>
