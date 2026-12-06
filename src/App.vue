<!--
  The layout around every page: the skip link, the header, the main content,
  the footer and a polite live region for alerts. The sky colour is set by the
  page that knows the air it shows. Saved settings (place, alerts) are
  restored here once the page runs in a browser. The web app manifest follows
  the page language: Polish starts at /, English at /en/.
-->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useHead } from '@unhead/vue';
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import { useI18n, type MessageKey } from '@/i18n';
import type { Band } from '@/lib/aqi';
import { whenPhrase } from '@/lib/when';
import { usePlaceStore } from '@/stores/place';
import { useAlertStore, type AlertHit } from '@/stores/alerts';
import { useSkyStore } from '@/stores/sky';

const { t, locale } = useI18n();
const placeStore = usePlaceStore();
const alertStore = useAlertStore();
const skyStore = useSkyStore();
const announcement = ref('');

useHead({
  link: [
    {
      key: 'manifest',
      rel: 'manifest',
      href: computed(() =>
        locale.value === 'en' ? '/manifest-en.webmanifest' : '/manifest.webmanifest',
      ),
    },
  ],
});

const air = computed<Band | 'none'>(() => skyStore.band ?? 'none');

function notify(hit: AlertHit) {
  const place = placeStore.place;
  if (!place) return;
  const band = t(`band.${hit.band}` as MessageKey).toLocaleLowerCase(locale.value);
  const body = hit.isNow
    ? t('alerts.notifyNow', { band, eaqi: hit.eaqi })
    : t('alerts.notifyAhead', {
        band,
        eaqi: hit.eaqi,
        when: whenPhrase(hit.time, place.timezone, locale.value),
      });
  const title = t('alerts.notifyTitle', { place: place.name });
  announcement.value = `${title}. ${body}`;
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: '/icon-192.png', tag: 'airwise-alert' });
    } catch {
      return;
    }
  }
}

onMounted(() => {
  placeStore.restore();
  alertStore.restore();
  alertStore.start(notify);
});

watch(
  () => placeStore.place,
  () => {
    if (alertStore.settings.enabled) void alertStore.check();
  },
);
</script>

<template>
  <div class="app-shell sky" :data-air="air">
    <a class="skip-link" href="#main">{{ t('skip') }}</a>
    <AppHeader />
    <main id="main" tabindex="-1">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter />
    <div class="visually-hidden" role="status" aria-live="polite">{{ announcement }}</div>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

main:focus {
  outline: none;
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.18s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
}
</style>
