<!--
  "How it works" in three steps beside a photograph, followed by the strip of
  who the site is for. Icons come from the Lucide set used across the site.
-->
<script setup lang="ts">
import { BellRing, Gauge, MapPin, Baby, Bike, Wind } from '@lucide/vue';
import { useI18n, type MessageKey } from '@/i18n';
import SitePicture from '@/components/SitePicture.vue';

const { t } = useI18n();

const steps = [
  { key: 'how.step1', icon: MapPin },
  { key: 'how.step2', icon: Gauge },
  { key: 'how.step3', icon: Wind },
] as const;

const audiences = [
  { key: 'who.runners', icon: Bike },
  { key: 'who.parents', icon: Baby },
  { key: 'who.allergy', icon: BellRing },
] as const;
</script>

<template>
  <section class="section how" aria-labelledby="how-title">
    <div class="how__grid">
      <div>
        <h2 id="how-title">{{ t('how.title') }}</h2>
        <p>{{ t('how.intro') }}</p>
        <ol class="how__steps">
          <li v-for="(step, index) in steps" :key="step.key">
            <span class="how__icon"
              ><component :is="step.icon" :size="22" aria-hidden="true"
            /></span>
            <div>
              <h3>{{ index + 1 }}. {{ t(`${step.key}.title` as MessageKey) }}</h3>
              <p>{{ t(`${step.key}.text` as MessageKey) }}</p>
            </div>
          </li>
        </ol>
      </div>
      <figure class="how__photo">
        <SitePicture id="band-babia" sizes="(min-width: 60rem) 520px, 92vw" />
      </figure>
    </div>

    <h2 class="how__who">{{ t('who.title') }}</h2>
    <ul class="who">
      <li v-for="item in audiences" :key="item.key" class="panel">
        <component :is="item.icon" :size="24" aria-hidden="true" />
        <h3>{{ t(`${item.key}.title` as MessageKey) }}</h3>
        <p>{{ t(`${item.key}.text` as MessageKey) }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.how__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  align-items: center;
}

@media (min-width: 60rem) {
  .how__grid {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 3rem;
  }
}

.how__steps {
  display: grid;
  gap: 1.25rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}

.how__steps li {
  display: flex;
  gap: 1rem;
}

.how__steps h3 {
  font-size: var(--step-1);
}

.how__steps p {
  margin-top: 0.25rem;
  color: var(--ink-soft);
}

.how__icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  background: color-mix(in oklab, var(--accent) 14%, var(--surface));
  color: var(--accent-strong);
}

.how__photo {
  margin: 0;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow);
  aspect-ratio: 4 / 3;
  background: var(--surface-2);
}

.how__photo :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.how__who {
  margin-top: clamp(2.5rem, 6vw, 4rem);
}

.who {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 48rem) {
  .who {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.who li {
  padding: 1.25rem;
  color: var(--accent);
}

.who h3 {
  margin-top: 0.6rem;
  font-size: var(--step-1);
  color: var(--ink);
}

.who p {
  margin-top: 0.3rem;
  color: var(--ink-soft);
}
</style>
