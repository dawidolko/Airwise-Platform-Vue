<!--
  The header of an inner page: a short kicker, the title, one sentence about
  its purpose, optional stat tiles and, when the page shows data, the source
  and the time of the data. With a photo id it becomes a framed photo hero
  with a measured dark scrim under the text; without one a drawn horizon
  closes it on wider screens.
-->
<script setup lang="ts">
import SitePicture from '@/components/SitePicture.vue';

defineProps<{
  title: string;
  lead: string;
  meta?: string;
  kicker?: string;
  photo?: string;
  stats?: { value: string; label: string }[];
}>();
</script>

<template>
  <header v-reveal class="page-head page-head--inner" :class="{ 'page-head--photo': photo }">
    <template v-if="photo">
      <SitePicture
        :id="photo"
        sizes="(min-width: 76rem) 72rem, 100vw"
        eager
        decorative
        class="page-head__photo"
      />
      <span class="page-head__scrim" aria-hidden="true"></span>
    </template>
    <div class="page-head__body">
      <p v-if="kicker" class="page-head__kicker">{{ kicker }}</p>
      <h1>{{ title }}</h1>
      <p class="page-head__lead">{{ lead }}</p>
      <ul v-if="stats?.length" class="page-head__stats">
        <li v-for="stat in stats" :key="stat.label">
          <span class="page-head__value">{{ stat.value }}</span>
          <span class="page-head__label">{{ stat.label }}</span>
        </li>
      </ul>
      <p v-if="meta" class="page-head__meta">{{ meta }}</p>
      <slot />
    </div>
    <svg
      v-if="!photo"
      class="page-head__horizon"
      viewBox="0 0 1200 48"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
    >
      <path d="M0 30 C200 6 340 40 560 22 S900 4 1200 20" />
      <path d="M0 40 C220 22 380 48 600 32 S940 18 1200 32" />
      <path d="M0 47 C240 36 420 52 640 42 S980 32 1200 42" />
    </svg>
  </header>
</template>

<style scoped>
.page-head--inner {
  position: relative;
  isolation: isolate;
}

.page-head--photo {
  overflow: hidden;
  margin-top: clamp(1rem, 3vw, 2rem);
  margin-bottom: clamp(1.5rem, 4vw, 2.5rem);
  padding: clamp(2.25rem, 6vw, 4.5rem) clamp(1.25rem, 5vw, 3.5rem);
  border-radius: var(--radius-lg);
  background: #1c3b4a;
  color: #fff;
  min-height: clamp(20rem, 42vw, 27rem);
  display: grid;
  align-items: end;
}

.page-head__photo,
.page-head__photo :deep(img) {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.page-head__scrim {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(0deg, rgb(7 22 28 / 88%) 0%, rgb(7 22 28 / 55%) 55%, rgb(7 22 28 / 35%) 100%),
    linear-gradient(90deg, rgb(7 22 28 / 55%), transparent 70%);
}

.page-head.page-head--photo h1 {
  max-width: 18ch;
  color: #fff;
}

.page-head.page-head--photo .page-head__lead,
.page-head.page-head--photo .page-head__meta {
  color: rgb(255 255 255 / 92%);
}

.page-head.page-head--photo .page-head__kicker {
  color: #bfe7ea;
}

.page-head__horizon {
  display: none;
  width: 100%;
  height: 3rem;
  margin-top: clamp(1.5rem, 3vw, 2.25rem);
  fill: none;
  stroke: color-mix(in oklab, var(--accent) 35%, transparent);
  stroke-width: 1.5;
}

.page-head__horizon path {
  vector-effect: non-scaling-stroke;
}

.page-head .page-head__kicker {
  margin: 0 0 0.75rem;
  font-size: var(--step--1);
  font-weight: 650;
  color: var(--accent-strong);
}

.page-head .page-head__lead {
  max-width: 60ch;
}

.page-head__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9.5rem, 12rem));
  gap: 0.75rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}

.page-head__stats li {
  display: grid;
  align-content: start;
  min-width: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: color-mix(in oklab, var(--surface) 88%, transparent);
  box-shadow: var(--shadow);
}

.page-head.page-head--photo .page-head__stats li {
  border-color: rgb(255 255 255 / 22%);
  background: rgb(7 22 28 / 55%);
  box-shadow: none;
  backdrop-filter: blur(6px);
}

.page-head__value {
  font-family: var(--font-display);
  font-variation-settings: 'SOFT' 100;
  font-size: var(--step-3);
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}

.page-head__label {
  font-size: var(--step--1);
  color: var(--ink-soft);
}

.page-head.page-head--photo .page-head__value,
.page-head.page-head--photo .page-head__label {
  color: #fff;
}

.page-head .page-head__meta {
  margin-top: 1rem;
  font-size: var(--step--1);
  color: var(--ink-soft);
}

@media (min-width: 48rem) {
  .page-head__horizon {
    display: block;
  }
}
</style>
