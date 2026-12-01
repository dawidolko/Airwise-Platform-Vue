/*
 * A clock that starts at a fixed moment (the time of the data snapshot) while
 * the page is prerendered and hydrated, then moves to the real time in the
 * browser and ticks every minute. This keeps the prerendered HTML and the
 * first client render identical, and the answers current afterwards.
 */

import { onBeforeUnmount, onMounted, ref } from 'vue';

export function useNow(initial: string) {
  const now = ref(new Date(initial));
  let timer: ReturnType<typeof setInterval> | null = null;
  onMounted(() => {
    now.value = new Date();
    timer = setInterval(() => {
      now.value = new Date();
    }, 60_000);
  });
  onBeforeUnmount(() => {
    if (timer) clearInterval(timer);
  });
  return now;
}
