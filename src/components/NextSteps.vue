<!--
  The strip of related pages at the end of every inner page, so a visitor
  always has a next place to go before the footer.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { ArrowRight } from '@lucide/vue';
import { useI18n, type MessageKey, type PageId } from '@/i18n';

type Linked = Exclude<PageId, 'notFound' | 'station'>;

const props = defineProps<{ pages: Linked[] }>();
const { t, path } = useI18n();

const labels: Record<Linked, MessageKey> = {
  home: 'nav.home',
  map: 'nav.map',
  alerts: 'nav.alerts',
  about: 'nav.about',
  support: 'nav.support',
};

const items = computed(() =>
  props.pages.map((page) => ({
    page,
    label: t(labels[page]),
    text: t(`next.${page}` as MessageKey),
    to: path(page),
  })),
);
</script>

<template>
  <section class="section next" aria-labelledby="next-title">
    <h2 id="next-title">{{ t('next.title') }}</h2>
    <ul class="next__list">
      <li v-for="(item, index) in items" :key="item.page" v-reveal="index * 60">
        <RouterLink :to="item.to" class="next__card panel">
          <span class="next__label">{{ item.label }}</span>
          <span class="next__text">{{ item.text }}</span>
          <ArrowRight :size="20" aria-hidden="true" class="next__arrow" />
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.next__list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 48rem) {
  .next__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.next__card {
  display: grid;
  gap: 0.35rem;
  height: 100%;
  padding: 1.1rem 1.25rem;
  color: var(--ink);
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.next__card:hover {
  transform: translateY(-3px);
  box-shadow:
    0 2px 4px rgb(24 42 51 / 8%),
    0 14px 28px -14px rgb(24 42 51 / 30%);
}

.next__label {
  font-family: var(--font-display);
  font-size: var(--step-1);
  font-weight: 600;
}

.next__text {
  color: var(--ink-soft);
}

.next__arrow {
  color: var(--accent);
  transition: transform 0.2s ease;
}

.next__card:hover .next__arrow {
  transform: translateX(4px);
}

@media (prefers-reduced-motion: reduce) {
  .next__card,
  .next__arrow {
    transition: none;
  }
  .next__card:hover,
  .next__card:hover .next__arrow {
    transform: none;
  }
}
</style>
