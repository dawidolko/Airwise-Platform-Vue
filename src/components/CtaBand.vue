<!--
  The closing call to action above the footer: a photograph with a dark scrim,
  a headline and the two actions, choosing a place and setting an alert.
-->
<script setup lang="ts">
import { useI18n } from '@/i18n';
import SitePicture from '@/components/SitePicture.vue';

defineEmits<{ place: [] }>();
const { t, path } = useI18n();
</script>

<template>
  <section class="cta" aria-labelledby="cta-title">
    <SitePicture id="band-morning" sizes="100vw" decorative class="cta__photo" />
    <div class="cta__scrim"></div>
    <div class="container cta__body">
      <h2 id="cta-title">{{ t('cta.title') }}</h2>
      <p>{{ t('cta.text') }}</p>
      <div class="cta__actions">
        <button type="button" class="button cta__button" @click="$emit('place')">
          {{ t('cta.place') }}
        </button>
        <RouterLink :to="path('alerts')" class="button button--quiet cta__ghost">{{
          t('cta.alerts')
        }}</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cta {
  position: relative;
  isolation: isolate;
  margin-top: clamp(2.5rem, 6vw, 4rem);
  color: #fff;
  overflow: hidden;
}

.cta__photo,
.cta__photo :deep(img) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -2;
}

.cta__scrim {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(90deg, rgb(7 22 28 / 86%), rgb(7 22 28 / 58%));
}

.cta__body {
  padding-block: clamp(3rem, 8vw, 5.5rem);
}

.cta h2 {
  max-width: 20ch;
  color: #fff;
}

.cta p {
  max-width: 46ch;
  margin-top: 0.9rem;
  font-size: var(--step-1);
}

.cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.cta__button {
  background: #fff;
  border-color: #fff;
  color: #0a2a30;
}

.cta__button:hover {
  background: #e3f1f2;
  border-color: #e3f1f2;
  color: #0a2a30;
}

.cta__ghost {
  color: #fff;
  border-color: #fff;
}

.cta__ghost:hover {
  color: #fff;
  background: rgb(255 255 255 / 16%);
}
</style>
