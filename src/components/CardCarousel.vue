<!--
  A horizontal strip of cards that snaps card by card. It scrolls with touch,
  a trackpad, the keyboard (the strip is focusable, so the arrow keys move it)
  and two buttons that sit inside the frame and turn off at either end. The
  scroll is instant when the visitor prefers reduced motion. Each card is a
  list item passed in the default slot.
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { useI18n } from '@/i18n';

const props = defineProps<{ label: string; idPrefix: string }>();
const { t } = useI18n();
const track = ref<HTMLUListElement | null>(null);
const atStart = ref(true);
const atEnd = ref(false);
let observer: ResizeObserver | null = null;

function update() {
  const el = track.value;
  if (!el) return;
  atStart.value = el.scrollLeft <= 4;
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
}

function move(direction: 1 | -1) {
  const el = track.value;
  if (!el) return;
  const card = el.querySelector('li');
  const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollBy({ left: direction * step, behavior: reduce ? 'auto' : 'smooth' });
}

onMounted(() => {
  update();
  observer = new ResizeObserver(update);
  if (track.value) observer.observe(track.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="carousel">
    <ul
      :id="`${props.idPrefix}-track`"
      ref="track"
      class="carousel__track"
      tabindex="0"
      :aria-label="label"
      @scroll.passive="update"
    >
      <slot />
    </ul>
    <div class="carousel__controls">
      <button
        type="button"
        class="carousel__button"
        :aria-controls="`${props.idPrefix}-track`"
        :disabled="atStart"
        @click="move(-1)"
      >
        <ChevronLeft :size="20" aria-hidden="true" />
        <span class="visually-hidden">{{ t('carousel.previous') }}</span>
      </button>
      <button
        type="button"
        class="carousel__button"
        :aria-controls="`${props.idPrefix}-track`"
        :disabled="atEnd"
        @click="move(1)"
      >
        <ChevronRight :size="20" aria-hidden="true" />
        <span class="visually-hidden">{{ t('carousel.next') }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.carousel {
  display: grid;
  gap: 0.9rem;
  min-width: 0;
}

.carousel__track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(15rem, 80%);
  gap: 1rem;
  margin: 0;
  padding: 0.25rem 0.25rem 0.9rem;
  list-style: none;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 0.25rem;
  scrollbar-width: thin;
}

.carousel__track:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 4px;
  border-radius: var(--radius-sm);
}

.carousel__track > :deep(li) {
  scroll-snap-align: start;
  min-width: 0;
}

.carousel__controls {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.carousel__button {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid color-mix(in oklab, var(--ink-soft) 60%, var(--line));
  border-radius: 50%;
  background: var(--surface);
  color: var(--ink);
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.carousel__button:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.carousel__button:disabled {
  opacity: 0.45;
  cursor: default;
}

@media (min-width: 40rem) {
  .carousel__track {
    grid-auto-columns: calc((100% - 2rem) / 2.4);
  }
}

@media (min-width: 64rem) {
  .carousel__track {
    grid-auto-columns: calc((100% - 3rem) / 3.6);
  }
}

@media (prefers-reduced-motion: reduce) {
  .carousel__button {
    transition: none;
  }
}
</style>
