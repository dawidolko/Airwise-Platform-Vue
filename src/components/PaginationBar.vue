<!--
  Pagination for a table: the range shown, a page size choice (10, 25 or 50),
  previous and next buttons and numbered pages, as a labelled navigation
  landmark. The current page is marked with aria-current.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { PAGE_SIZES } from '@/lib/paging';

const props = defineProps<{
  page: number;
  pages: number;
  size: number;
  from: number;
  to: number;
  total: number;
  idPrefix: string;
}>();
const emit = defineEmits<{ 'update:page': [page: number]; 'update:size': [size: number] }>();
const { t } = useI18n();

const numbers = computed(() => {
  const keep = new Set([1, props.pages, props.page - 1, props.page, props.page + 1]);
  const list: (number | null)[] = [];
  let last = 0;
  for (let n = 1; n <= props.pages; n += 1) {
    if (!keep.has(n)) continue;
    if (n - last > 1) list.push(null);
    list.push(n);
    last = n;
  }
  return list;
});

function onSize(event: Event) {
  emit('update:size', Number((event.target as HTMLSelectElement).value));
}
</script>

<template>
  <div class="paging">
    <p class="paging__range" role="status" aria-live="polite">
      {{ total === 0 ? t('paging.none') : t('paging.showing', { from, to, total }) }}
    </p>
    <div class="field paging__size">
      <label :for="`${idPrefix}-size`">{{ t('paging.size') }}</label>
      <select :id="`${idPrefix}-size`" :value="size" @change="onSize">
        <option v-for="option in PAGE_SIZES" :key="option" :value="option">{{ option }}</option>
      </select>
    </div>
    <nav v-if="pages > 1" :aria-label="t('paging.label')" class="paging__nav">
      <ul>
        <li>
          <button
            type="button"
            class="paging__btn"
            :disabled="page <= 1"
            :aria-label="t('paging.prev')"
            @click="emit('update:page', page - 1)"
          >
            <ChevronLeft :size="18" aria-hidden="true" />
            <span class="paging__text">{{ t('paging.prev') }}</span>
          </button>
        </li>
        <li v-for="(n, index) in numbers" :key="`${n}-${index}`">
          <span v-if="n === null" class="paging__gap" aria-hidden="true">…</span>
          <button
            v-else
            type="button"
            class="paging__btn paging__btn--number"
            :aria-current="n === page ? 'page' : undefined"
            :aria-label="n === page ? t('paging.current', { n }) : t('paging.page', { n })"
            @click="emit('update:page', n)"
          >
            {{ n }}
          </button>
        </li>
        <li>
          <button
            type="button"
            class="paging__btn"
            :disabled="page >= pages"
            :aria-label="t('paging.next')"
            @click="emit('update:page', page + 1)"
          >
            <span class="paging__text">{{ t('paging.next') }}</span>
            <ChevronRight :size="18" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
.paging {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
  margin-top: 1rem;
}

.paging__range {
  margin: 0;
  color: var(--ink-soft);
}

.paging__size {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  grid-auto-flow: column;
}

.paging__size label {
  white-space: nowrap;
}

.paging__size select {
  width: auto;
  min-width: 5.5rem;
}

.paging__nav {
  margin-left: auto;
}

.paging__nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.paging__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 44px;
  min-height: 44px;
  padding: 0 0.7rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    transform 0.15s ease;
}

.paging__btn:hover:not(:disabled) {
  background: var(--surface-2);
  transform: translateY(-1px);
}

.paging__btn[aria-current='page'] {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}

.paging__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.paging__gap {
  display: inline-grid;
  place-items: center;
  min-width: 2rem;
  min-height: 44px;
}

@media (max-width: 40rem) {
  .paging__text {
    display: none;
  }
  .paging__nav {
    margin-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .paging__btn {
    transition: none;
  }
  .paging__btn:hover:not(:disabled) {
    transform: none;
  }
}
</style>
