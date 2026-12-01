/*
 * Pagination state kept in the address (?page=2&size=50) so a page of a table
 * can be linked. The state starts from the defaults during the static build
 * and the first render, and reads the address once the page is mounted.
 */

import { computed, onMounted, ref, watch, type Ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

export const PAGE_SIZES = [10, 25, 50] as const;
const DEFAULT_SIZE = 25;

export function usePaging(total: Ref<number>) {
  const route = useRoute();
  const router = useRouter();
  const page = ref(1);
  const size = ref<number>(DEFAULT_SIZE);
  const ready = ref(false);

  const pages = computed(() => Math.max(1, Math.ceil(total.value / size.value)));
  const from = computed(() => (total.value === 0 ? 0 : (page.value - 1) * size.value + 1));
  const to = computed(() => Math.min(total.value, page.value * size.value));

  onMounted(() => {
    const queryPage = Number(route.query.page);
    const querySize = Number(route.query.size);
    if (PAGE_SIZES.includes(querySize as (typeof PAGE_SIZES)[number])) size.value = querySize;
    if (Number.isInteger(queryPage) && queryPage > 0) page.value = queryPage;
    ready.value = true;
  });

  watch(pages, (count) => {
    if (page.value > count) page.value = count;
  });

  watch([page, size], () => {
    if (!ready.value) return;
    const query = { ...route.query };
    if (page.value > 1) query.page = String(page.value);
    else delete query.page;
    if (size.value !== DEFAULT_SIZE) query.size = String(size.value);
    else delete query.size;
    void router.replace({ query, hash: route.hash });
  });

  function setSize(next: number) {
    size.value = next;
    page.value = 1;
  }

  return { page, size, pages, from, to, setSize };
}
