<!--
  Choosing a place: the browser's location (asked only when the visitor
  presses the button) or a search by town name through the Open-Meteo
  geocoding service. Results are buttons, the status is announced politely,
  and the chosen place is saved on this device only.
-->
<script setup lang="ts">
import { ref } from 'vue';
import { LocateFixed, Search } from '@lucide/vue';
import { useI18n } from '@/i18n';
import { searchPlaces, type PlaceResult } from '@/lib/forecast';
import { usePlaceStore } from '@/stores/place';

const emit = defineEmits<{ chosen: [] }>();
const { t, locale } = useI18n();
const placeStore = usePlaceStore();

const query = ref('');
const results = ref<PlaceResult[]>([]);
const status = ref<
  'idle' | 'locating' | 'searching' | 'empty' | 'error' | 'denied' | 'unavailable'
>('idle');
const lastQuery = ref('');

function useLocation() {
  if (!('geolocation' in navigator)) {
    status.value = 'unavailable';
    return;
  }
  status.value = 'locating';
  navigator.geolocation.getCurrentPosition(
    (position) => {
      placeStore.set({
        name: '',
        lat: position.coords.latitude,
        lon: position.coords.longitude,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Warsaw',
        kind: 'location',
      });
      status.value = 'idle';
      emit('chosen');
    },
    (error) => {
      status.value = error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable';
    },
    { maximumAge: 15 * 60 * 1000, timeout: 15000, enableHighAccuracy: false },
  );
}

async function search() {
  const text = query.value.trim();
  if (text.length < 2) return;
  status.value = 'searching';
  lastQuery.value = text;
  try {
    results.value = await searchPlaces(text, locale.value);
    status.value = results.value.length ? 'idle' : 'empty';
  } catch {
    results.value = [];
    status.value = 'error';
  }
}

function choose(result: PlaceResult) {
  placeStore.set({
    name: result.name,
    lat: result.lat,
    lon: result.lon,
    timezone: result.timezone,
    kind: 'search',
  });
  results.value = [];
  query.value = '';
  emit('chosen');
}
</script>

<template>
  <div class="picker">
    <button type="button" class="button" :disabled="status === 'locating'" @click="useLocation">
      <LocateFixed :size="18" aria-hidden="true" />
      {{ status === 'locating' ? t('place.locating') : t('place.useLocation') }}
    </button>
    <form class="picker__search" role="search" @submit.prevent="search">
      <div class="field">
        <label for="place-query">{{ t('place.searchLabel') }}</label>
        <div class="picker__row">
          <input
            id="place-query"
            v-model="query"
            type="search"
            autocomplete="address-level2"
            :placeholder="t('place.searchPlaceholder')"
            minlength="2"
            required
          />
          <button type="submit" class="button button--quiet" :disabled="status === 'searching'">
            <Search :size="18" aria-hidden="true" />
            {{ t('place.search') }}
          </button>
        </div>
      </div>
    </form>
    <p class="picker__status" role="status" aria-live="polite">
      <template v-if="status === 'searching'">{{ t('place.searching') }}</template>
      <template v-else-if="status === 'empty'">{{
        t('place.noResults', { query: lastQuery })
      }}</template>
      <template v-else-if="status === 'error'">{{ t('place.searchError') }}</template>
      <template v-else-if="status === 'denied'">{{ t('place.denied') }}</template>
      <template v-else-if="status === 'unavailable'">{{ t('place.unavailable') }}</template>
      <template v-else-if="results.length">{{
        t('place.resultsCount', { count: results.length })
      }}</template>
    </p>
    <ul v-if="results.length" class="picker__results" :aria-label="t('place.results')">
      <li v-for="result in results" :key="result.id">
        <button type="button" class="picker__result" @click="choose(result)">
          <strong>{{ result.name }}</strong>
          <span class="muted">{{
            [result.region, result.country].filter(Boolean).join(', ')
          }}</span>
        </button>
      </li>
    </ul>
    <p class="picker__privacy muted">{{ t('place.privacy') }}</p>
  </div>
</template>

<style scoped>
.picker {
  display: grid;
  gap: 1rem;
  justify-items: start;
}

.picker__search {
  width: 100%;
  max-width: 30rem;
}

.picker__row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.picker__row input {
  flex: 1 1 9rem;
}

.picker__row .button {
  flex: none;
}

.picker__status:empty {
  display: none;
}

.picker__results {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.4rem;
  width: 100%;
  max-width: 30rem;
}

.picker__result {
  display: grid;
  width: 100%;
  min-height: 44px;
  padding: 0.6rem 0.9rem;
  text-align: left;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  cursor: pointer;
}

.picker__result:hover {
  border-color: var(--accent);
}

.picker__privacy {
  font-size: var(--step--1);
}
</style>
