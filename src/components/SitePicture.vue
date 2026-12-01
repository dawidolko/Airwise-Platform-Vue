<!--
  A photograph from public/images in AVIF, WebP and JPEG at three widths, with
  its size set so the layout does not shift while it loads. The hero image is
  eager and high priority; every other one is lazy.
-->
<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from '@/i18n';
import { imageById, imageSrcset } from '@/data/images';

const props = withDefaults(
  defineProps<{ id: string; sizes: string; eager?: boolean; decorative?: boolean }>(),
  { eager: false, decorative: false },
);
const { locale } = useI18n();
const image = computed(() => imageById(props.id));
</script>

<template>
  <picture>
    <source :srcset="imageSrcset(id, 'avif')" :sizes="sizes" type="image/avif" />
    <source :srcset="imageSrcset(id, 'webp')" :sizes="sizes" type="image/webp" />
    <img
      :src="`/images/${id}-1024.jpg`"
      :srcset="imageSrcset(id, 'jpg')"
      :sizes="sizes"
      :width="image.width"
      :height="image.height"
      :alt="decorative ? '' : image.alt[locale]"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
      :style="{ objectPosition: image.position }"
    />
  </picture>
</template>
