/*
 * The colour of the sky at the top of the page. Pages that know the air for
 * the place they show (the home page once the forecast arrives) set its band
 * here, and the layout turns the sky from clear blue to hazy amber to match.
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Band } from '@/lib/aqi';

export const useSkyStore = defineStore('sky', () => {
  const band = ref<Band | null>(null);
  function set(next: Band | null) {
    band.value = next;
  }
  return { band, set };
});
