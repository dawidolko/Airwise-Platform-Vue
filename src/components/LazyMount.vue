<!--
  Renders its content only in the browser and only once its place comes near
  the screen, keeping a reserved height until then. The prerendered page stays
  small, so the first screen loads as fast as before.
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineProps<{ minHeight: string }>();
const host = ref<HTMLElement | null>(null);
const shown = ref(false);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  if (!('IntersectionObserver' in window)) {
    shown.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      shown.value = true;
      observer?.disconnect();
    },
    { rootMargin: '300px 0px' },
  );
  if (host.value) observer.observe(host.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="host" :style="shown ? undefined : { minHeight }">
    <slot v-if="shown" />
  </div>
</template>
