<!--
  The credits for every photograph on the site: title, author, licence and a
  link to the source page, read from public/credits.json.
-->
<script setup lang="ts">
import { useI18n } from '@/i18n';
import { IMAGES, imageLicence, imageTitle } from '@/data/images';

const { t, locale } = useI18n();
</script>

<template>
  <section id="credits" class="section" aria-labelledby="credits-title">
    <h2 id="credits-title">{{ t('credits.title') }}</h2>
    <p>{{ t('credits.intro') }}</p>
    <ul class="credits">
      <li v-for="image in IMAGES" :key="image.id">
        {{
          t('credits.item', {
            title: imageTitle(image, locale),
            author: image.author,
            licence: imageLicence(image, locale),
          })
        }}
        (<a :href="image.source" rel="noopener noreferrer">{{ t('credits.source') }}</a
        >,
        <a :href="image.licenceUrl" rel="noopener noreferrer">{{ imageLicence(image, locale) }}</a>)
      </li>
    </ul>
  </section>
</template>

<style scoped>
.credits {
  display: grid;
  gap: 0.6rem;
  margin: 1rem 0 0;
  padding-left: 1.2rem;
}
</style>
