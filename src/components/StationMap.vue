<!--
  The station map (MapLibre GL on OpenFreeMap tiles, loaded only in the
  browser). Each GIOŚ station is a dot in the colour of its index; choosing
  one selects it, rings it and moves the map to it, and the page shows its
  details in a side panel. The controls (zoom in and out, show all of Poland,
  full screen) are large buttons drawn over the map. The map can also be
  panned and zoomed with the keyboard, and the table under it lists the same
  stations. OpenAQ locations are drawn as small rings when that source is
  connected.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from '@lucide/vue';
import type { Map as MapLibreMap, GeoJSONSource } from 'maplibre-gl';
import { useI18n } from '@/i18n';
import { bandFromGiosLevel } from '@/lib/aqi';
import type { Station } from '@/data/stations';
import type { OpenAqReading } from '@/data/openaq';

const props = defineProps<{
  stations: Station[];
  world: OpenAqReading[];
  selected: string | null;
}>();
const emit = defineEmits<{ select: [slug: string | null] }>();
const { t } = useI18n();

const dots = computed(() =>
  props.stations.map((station) => ({
    id: station.id,
    x: (station.lon - 14.0) * 0.616 * 15.76,
    y: (54.9 - station.lat) * 15.76,
    band: bandFromGiosLevel(station.index?.level) ?? 'none',
  })),
);

const HOME_VIEW = { center: [19.2, 52.0] as [number, number], zoom: 5.2 };
const wrapper = ref<HTMLDivElement | null>(null);
const fullscreen = ref(false);

const container = ref<HTMLDivElement | null>(null);
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle');
let map: MapLibreMap | null = null;
let observer: MutationObserver | null = null;

const STYLE = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function isDark() {
  const attr = document.documentElement.dataset.theme;
  return attr === 'dark';
}

function stationFeatures() {
  return {
    type: 'FeatureCollection' as const,
    features: props.stations.map((station) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [station.lon, station.lat] },
      properties: {
        name: station.name,
        slug: station.slug,
        band: bandFromGiosLevel(station.index?.level) ?? -1,
      },
    })),
  };
}

function worldFeatures() {
  return {
    type: 'FeatureCollection' as const,
    features: props.world.map((reading) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [reading.lon, reading.lat] },
      properties: { pm25: reading.pm25 },
    })),
  };
}

function bandColor() {
  return [
    'match',
    ['get', 'band'],
    0,
    cssVar('--band-0'),
    1,
    cssVar('--band-1'),
    2,
    cssVar('--band-2'),
    3,
    cssVar('--band-3'),
    4,
    cssVar('--band-4'),
    5,
    cssVar('--band-5'),
    cssVar('--band-none'),
  ];
}

function addLayers() {
  if (!map) return;
  if (!map.getSource('stations')) {
    map.addSource('stations', { type: 'geojson', data: stationFeatures() });
  }
  if (props.world.length && !map.getSource('world')) {
    map.addSource('world', { type: 'geojson', data: worldFeatures() });
    map.addLayer({
      id: 'world',
      type: 'circle',
      source: 'world',
      paint: {
        'circle-radius': 3,
        'circle-color': 'transparent',
        'circle-stroke-color': cssVar('--ink-soft'),
        'circle-stroke-width': 1,
      },
    });
  }
  if (!map.getLayer('stations')) {
    map.addLayer({
      id: 'stations',
      type: 'circle',
      source: 'stations',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 5, 10, 9],
        'circle-color': bandColor() as never,
        'circle-stroke-color': cssVar('--surface'),
        'circle-stroke-width': 1.5,
      },
    });
  }
  if (!map.getLayer('selected')) {
    map.addLayer({
      id: 'selected',
      type: 'circle',
      source: 'stations',
      filter: ['==', ['get', 'slug'], props.selected ?? ''],
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 11, 10, 15],
        'circle-color': 'transparent',
        'circle-stroke-color': cssVar('--ink'),
        'circle-stroke-width': 3,
      },
    });
  }
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function applySelection() {
  if (!map?.getLayer('selected')) return;
  map.setFilter('selected', ['==', ['get', 'slug'], props.selected ?? '']);
}

function focusSelected() {
  const station = props.stations.find((item) => item.slug === props.selected);
  if (!map || !station) return;
  const target = {
    center: [station.lon, station.lat] as [number, number],
    zoom: Math.max(map.getZoom(), 8.5),
  };
  if (reducedMotion()) map.jumpTo(target);
  else map.flyTo({ ...target, duration: 700, essential: false });
}

function zoomBy(delta: number) {
  if (!map) {
    void start();
    return;
  }
  map?.easeTo({ zoom: (map.getZoom() ?? 5) + delta, duration: reducedMotion() ? 0 : 250 });
}

function resetView() {
  if (!map) {
    void start();
    return;
  }
  map.easeTo({ ...HOME_VIEW, duration: reducedMotion() ? 0 : 500 });
}

async function toggleFullscreen() {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await wrapper.value?.requestFullscreen();
}

function onFullscreenChange() {
  fullscreen.value = document.fullscreenElement === wrapper.value;
  map?.resize();
}

let started = false;

async function start() {
  if (started) return;
  started = true;
  status.value = 'loading';
  try {
    const [maplibregl, worker] = await Promise.all([
      import('maplibre-gl'),
      import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
      import('maplibre-gl/dist/maplibre-gl.css'),
    ]);
    maplibregl.setWorkerUrl(worker.default);
    if (!container.value) return;
    const instance = new maplibregl.Map({
      container: container.value,
      style: isDark() ? STYLE.dark : STYLE.light,
      center: HOME_VIEW.center,
      zoom: HOME_VIEW.zoom,
      minZoom: 3,
      maxZoom: 13,
      cooperativeGestures: false,
      attributionControl: { compact: true },
    });
    map = instance;
    instance.on('style.load', addLayers);
    instance.on('load', () => {
      status.value = 'ready';
      focusSelected();
    });
    instance.on('error', (event) => {
      if (status.value === 'loading' && !(event.error?.message ?? '').includes('glyph')) {
        status.value = 'error';
      }
    });
    instance.on('mouseenter', 'stations', () => {
      instance.getCanvas().style.cursor = 'pointer';
    });
    instance.on('mouseleave', 'stations', () => {
      instance.getCanvas().style.cursor = '';
    });
    instance.on('click', 'stations', (event) => {
      const slug = event.features?.[0]?.properties?.slug;
      if (typeof slug === 'string') emit('select', slug);
    });
    observer = new MutationObserver(() => {
      instance.setStyle(isDark() ? STYLE.dark : STYLE.light);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  } catch {
    status.value = 'error';
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', onFullscreenChange);
});

watch(
  () => props.selected,
  () => {
    if (!map) {
      void start();
      return;
    }
    applySelection();
    focusSelected();
  },
);

watch(
  () => props.stations,
  () => {
    const source = map?.getSource('stations') as GeoJSONSource | undefined;
    source?.setData(stationFeatures());
  },
);

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange);
  observer?.disconnect();
  map?.remove();
});
</script>

<template>
  <div ref="wrapper" class="station-map" :data-fullscreen="fullscreen ? 'true' : 'false'">
    <div
      ref="container"
      class="station-map__canvas"
      role="region"
      :aria-label="t('map.region')"
      :aria-describedby="'map-hint'"
    ></div>
    <div class="station-map__controls" role="group" :aria-label="t('map.region')">
      <button
        type="button"
        class="map-btn"
        :data-tip="t('map.zoomIn')"
        :aria-label="t('map.zoomIn')"
        @click="zoomBy(1)"
      >
        <Plus :size="22" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="map-btn"
        :data-tip="t('map.zoomOut')"
        :aria-label="t('map.zoomOut')"
        @click="zoomBy(-1)"
      >
        <Minus :size="22" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="map-btn"
        :data-tip="t('map.reset')"
        :aria-label="t('map.reset')"
        @click="resetView"
      >
        <RotateCcw :size="20" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="map-btn"
        :data-tip="fullscreen ? t('map.exitFullscreen') : t('map.fullscreen')"
        :aria-label="fullscreen ? t('map.exitFullscreen') : t('map.fullscreen')"
        @click="toggleFullscreen"
      >
        <component :is="fullscreen ? Minimize2 : Maximize2" :size="20" aria-hidden="true" />
      </button>
    </div>
    <div v-if="status !== 'ready'" class="station-map__poster">
      <svg
        class="station-map__preview"
        viewBox="0 0 100 96"
        role="img"
        :aria-label="t('map.preview')"
        preserveAspectRatio="xMidYMid meet"
      >
        <circle
          v-for="dot in dots"
          :key="dot.id"
          :cx="dot.x"
          :cy="dot.y"
          r="0.9"
          :style="{ fill: `var(--band-${dot.band})` }"
        />
      </svg>
      <button
        type="button"
        class="button station-map__load"
        :disabled="status === 'loading'"
        @click="start"
      >
        {{ status === 'loading' ? t('map.loading') : t('map.load') }}
      </button>
    </div>
    <p id="map-hint" class="visually-hidden">{{ t('map.hint') }}</p>
    <p v-if="status === 'error'" class="notice notice--warn" role="status">
      {{ t('map.error') }}
    </p>
  </div>
</template>

<style scoped>
.station-map {
  position: relative;
}

.station-map__canvas {
  width: 100%;
  height: clamp(22rem, 60vh, 36rem);
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  overflow: hidden;
  background: var(--surface-2);
}

.station-map__poster {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
}

.station-map__preview {
  position: absolute;
  inset: 4% 0;
  width: 100%;
  height: 92%;
  opacity: 0.85;
}

.station-map__load {
  position: relative;
  box-shadow: 0 4px 16px rgb(0 0 0 / 25%);
}

.station-map[data-fullscreen='true'] .station-map__canvas {
  height: 100vh;
  border-radius: 0;
}

.station-map__controls {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 2;
  display: grid;
  gap: 0.5rem;
}

.map-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 2px solid var(--ink);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 2px 8px rgb(0 0 0 / 28%);
  cursor: pointer;
  transition:
    transform 0.15s ease,
    background-color 0.15s ease;
}

.map-btn:hover {
  background: var(--accent);
  color: var(--accent-ink);
  transform: scale(1.06);
}

.map-btn::after {
  content: attr(data-tip);
  position: absolute;
  right: calc(100% + 0.5rem);
  top: 50%;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  background: var(--ink);
  color: var(--paper);
  font-size: 0.8125rem;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translateY(-50%);
  transition: opacity 0.15s ease;
}

.map-btn:hover::after,
.map-btn:focus-visible::after {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .map-btn,
  .map-btn::after {
    transition: none;
  }
  .map-btn:hover {
    transform: none;
  }
}
</style>
