<!--
  A short FAQ as native disclosure elements, which work with the keyboard and
  screen readers without extra script.
-->
<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';
import { useI18n, type MessageKey } from '@/i18n';

const { t } = useI18n();
const items = [1, 2, 3, 4];
</script>

<template>
  <section class="section" aria-labelledby="faq-title">
    <h2 id="faq-title">{{ t('faq.title') }}</h2>
    <div class="faq">
      <details v-for="n in items" :key="n" class="panel">
        <summary>
          <span>{{ t(`faq.q${n}` as MessageKey) }}</span>
          <ChevronDown :size="20" aria-hidden="true" />
        </summary>
        <p>{{ t(`faq.a${n}` as MessageKey) }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.faq {
  display: grid;
  gap: 0.75rem;
  margin-top: 1.25rem;
  max-width: 52rem;
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 3rem;
  padding: 0.5rem 1.25rem;
  font-weight: 600;
  cursor: pointer;
  list-style: none;
}

summary::-webkit-details-marker {
  display: none;
}

summary svg {
  flex: none;
  transition: transform 0.2s ease;
}

details[open] summary svg {
  transform: rotate(180deg);
}

details p {
  padding: 0 1.25rem 1.1rem;
  color: var(--ink-soft);
}

@media (prefers-reduced-motion: reduce) {
  summary svg {
    transition: none;
  }
}
</style>
