<!--
  Alert settings: the level that triggers an alert, how far ahead to warn, and
  the switch itself, which asks the browser for permission to show
  notifications. The page says plainly that alerts work only while Airwise is
  open in a tab, and announces the current state.
-->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import { usePageHead } from '@/lib/head';
import { formatDateTime } from '@/lib/format';
import { whenPhrase } from '@/lib/when';
import { useAlertStore, type AlertAhead, type AlertLevel } from '@/stores/alerts';
import { usePlaceStore } from '@/stores/place';
import BandLabel from '@/components/BandLabel.vue';
import PageLayout from '@/components/PageLayout.vue';
import PageHeader from '@/components/PageHeader.vue';
import PageCrumbs from '@/components/PageCrumbs.vue';
import NextSteps from '@/components/NextSteps.vue';

const { t, locale, path } = useI18n();
const alertStore = useAlertStore();
const placeStore = usePlaceStore();
const permission = ref<NotificationPermission | 'unsupported'>('default');

const crumbs = computed(() => [
  { name: t('crumbs.home'), path: path('home') },
  { name: t('nav.alerts'), path: path('alerts') },
]);

usePageHead({
  title: () => t('alerts.title'),
  description: () => t('alerts.description'),
  page: 'alerts',
  locale,
  crumbs,
});

onMounted(() => {
  permission.value = 'Notification' in window ? Notification.permission : 'unsupported';
});

const placeName = computed(() => {
  const place = placeStore.place;
  if (!place) return '';
  return place.kind === 'location' ? t('place.myLocation') : place.name;
});

const levels: AlertLevel[] = [2, 3, 4];
const aheads: AlertAhead[] = [0, 3, 6];

async function toggle() {
  if (alertStore.settings.enabled) {
    alertStore.update({ enabled: false });
    return;
  }
  if (permission.value === 'default') {
    try {
      permission.value = await Notification.requestPermission();
    } catch {
      permission.value = 'denied';
    }
  }
  alertStore.update({ enabled: true });
}

function showTest() {
  if (permission.value === 'granted') {
    try {
      new Notification(t('alerts.testTitle'), {
        body: t('alerts.testBody'),
        icon: '/icon-192.png',
      });
    } catch {
      return;
    }
  }
}

const hitText = computed(() => {
  const hit = alertStore.hit;
  const place = placeStore.place;
  if (!hit || !place) return '';
  const band = t(`band.${hit.band}` as MessageKey).toLocaleLowerCase(locale.value);
  return hit.isNow
    ? t('alerts.notifyNow', { band, eaqi: hit.eaqi })
    : t('alerts.notifyAhead', {
        band,
        eaqi: hit.eaqi,
        when: whenPhrase(hit.time, place.timezone, locale.value),
      });
});

const sections = computed(() => [
  { id: 'settings', label: t('toc.alerts.settings') },
  { id: 'status', label: t('toc.alerts.status') },
  { id: 'how', label: t('toc.alerts.how') },
]);
</script>

<template>
  <PageLayout :sections="sections">
    <template #header>
      <PageCrumbs :crumbs="crumbs" />
      <PageHeader
        :title="t('alerts.h1')"
        :kicker="t('alerts.kicker')"
        photo="band-morning"
        :lead="t('alerts.intro')"
      />
    </template>

    <p v-reveal class="notice notice--first">{{ t('alerts.limit') }}</p>

    <section
      id="settings"
      v-reveal
      class="section panel alerts__panel"
      aria-labelledby="alerts-settings"
    >
      <h2 id="alerts-settings">{{ t('alerts.settings') }}</h2>
      <p v-if="placeStore.place" class="alerts__place">
        {{ t('alerts.place') }}: <strong>{{ placeName }}</strong>
      </p>
      <p v-else class="notice notice--warn">
        {{ t('alerts.noPlace') }}
        <RouterLink :to="path('home')">{{ t('alerts.choosePlace') }}</RouterLink>
      </p>

      <fieldset class="alerts__group">
        <legend>{{ t('alerts.level') }}</legend>
        <label v-for="level in levels" :key="level" class="choice">
          <input
            type="radio"
            name="alert-level"
            :value="level"
            :checked="alertStore.settings.level === level"
            @change="alertStore.update({ level })"
          />
          <BandLabel :band="level" :suffix="t('alerts.orWorse')" />
        </label>
      </fieldset>

      <fieldset class="alerts__group">
        <legend>{{ t('alerts.ahead') }}</legend>
        <label v-for="ahead in aheads" :key="ahead" class="choice">
          <input
            type="radio"
            name="alert-ahead"
            :value="ahead"
            :checked="alertStore.settings.ahead === ahead"
            @change="alertStore.update({ ahead })"
          />
          <span>{{ t(`alerts.ahead.${ahead}` as MessageKey) }}</span>
        </label>
      </fieldset>

      <div class="alerts__actions">
        <button
          type="button"
          class="button"
          :aria-pressed="alertStore.settings.enabled ? 'true' : 'false'"
          :disabled="!placeStore.place"
          @click="toggle"
        >
          {{ alertStore.settings.enabled ? t('alerts.disable') : t('alerts.enable') }}
        </button>
        <button
          v-if="permission === 'granted'"
          type="button"
          class="button button--quiet"
          @click="showTest"
        >
          {{ t('alerts.test') }}
        </button>
      </div>
    </section>

    <section id="status" v-reveal class="section" aria-labelledby="alerts-status">
      <h2 id="alerts-status">{{ t('alerts.status') }}</h2>
      <div role="status" aria-live="polite" class="alerts__status">
        <p v-if="alertStore.settings.enabled && placeStore.place">
          {{ t('alerts.on', { place: placeName }) }}
        </p>
        <p v-else>{{ t('alerts.off') }}</p>
        <p v-if="hitText" class="notice notice--warn">{{ hitText }}</p>
        <p v-if="permission === 'denied'" class="muted">{{ t('alerts.denied') }}</p>
        <p v-if="permission === 'unsupported'" class="muted">{{ t('alerts.unsupported') }}</p>
        <p v-if="alertStore.lastCheck" class="muted">
          {{
            t('alerts.lastCheck', {
              time: formatDateTime(alertStore.lastCheck, locale, placeStore.place?.timezone),
            })
          }}
        </p>
      </div>
    </section>

    <section id="how" v-reveal class="section" aria-labelledby="alerts-how">
      <h2 id="alerts-how">{{ t('alerts.howTitle') }}</h2>
      <ul class="alerts__how">
        <li>{{ t('alerts.how1') }}</li>
        <li>{{ t('alerts.how2') }}</li>
        <li>{{ t('alerts.how3') }}</li>
      </ul>
    </section>

    <NextSteps :pages="['map', 'about', 'support']" />
  </PageLayout>
</template>

<style scoped>
.alerts__panel {
  padding: clamp(1.25rem, 3vw, 2rem);
  border-radius: var(--radius-lg);
  display: grid;
  gap: 1.25rem 2rem;
}

.alerts__group {
  margin: 0;
  padding: 0;
  border: 0;
  display: grid;
  gap: 0.25rem;
}

.alerts__group legend {
  float: left;
  width: 100%;
  font-weight: 700;
  margin-bottom: 0.5rem;
  padding: 0;
}

.alerts__group legend + * {
  clear: both;
}

.choice {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 40px;
  cursor: pointer;
}

.choice input {
  width: 1.15rem;
  height: 1.15rem;
  accent-color: var(--accent);
}

.alerts__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.alerts__status {
  display: grid;
  gap: 0.6rem;
  margin-top: 1rem;
}

.alerts__how {
  margin: 1rem 0 0;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.5rem;
  max-width: var(--measure);
}
@media (min-width: 48rem) {
  .alerts__panel {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }

  .alerts__panel > :not(.alerts__group) {
    grid-column: 1 / -1;
  }

  .alerts__group {
    height: 100%;
    padding: 1rem 1.25rem;
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
  }
}
</style>
