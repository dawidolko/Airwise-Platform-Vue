/*
 * The v-reveal directive: an element below the first screen fades and slides
 * up once, the first time it scrolls into view. Elements already in view when
 * they mount stay as they are, and nothing moves when the visitor prefers
 * reduced motion or the browser has no IntersectionObserver. Only opacity and
 * transform change, so layout never shifts.
 */

import type { Directive } from 'vue';

const SHOWN = 'is-revealed';

function allowed(): boolean {
  return (
    typeof window !== 'undefined' &&
    'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const reveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (!allowed()) return;
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight) return;
    el.dataset.reveal = '';
    if (binding.value) el.style.setProperty('--reveal-delay', `${binding.value}ms`);
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        el.classList.add(SHOWN);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    observer.observe(el);
  },
};
