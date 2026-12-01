/*
 * Light and dark theme. The choice is stored on this device; without one the
 * system preference applies. A small inline script in index.html sets the
 * attribute before the first paint, so the page never flashes the wrong theme.
 */

import { onMounted, ref } from 'vue';

export type Theme = 'light' | 'dark';

const KEY = 'airwise-theme';

export function useTheme() {
  const theme = ref<Theme>('light');

  onMounted(() => {
    theme.value = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  });

  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme.value;
    try {
      localStorage.setItem(KEY, theme.value);
    } catch {
      return;
    }
  }

  return { theme, toggle };
}
