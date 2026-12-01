<!--
  The station map (MapLibre GL on OpenFreeMap tiles, loaded only in the
  browser). Each GIOŚ station is a dot in the colour of its index; a click
  opens a small card with a link to the station page. The map can be panned
  and zoomed with the keyboard, and the table under it lists the same stations
  for anyone who prefers not to use the map. OpenAQ locations are drawn as
  small rings when that source is connected.
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Map as MapLibreMap, GeoJSONSource } from 'maplibre-gl';
import { useI18n, type MessageKey } from '@/i18n';
import { bandFromGiosLevel } from '@/lib/aqi';
import type { Station } from '@/data/stations';
import type { OpenAqReading } from '@/data/openaq';

const props = defineProps<{ stations: Station[]; world: OpenAqReading[] }>();
const { t, path } = useI18n();

const container = ref<HTMLDivElement | null>(null);
const status = ref<'loading' | 'ready' | 'error'>('loading');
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
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

onMounted(async () => {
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
      center: [19.2, 52.0],
      zoom: 5.2,
      minZoom: 3,
      maxZoom: 13,
      cooperativeGestures: false,
      attributionControl: { compact: true },
    });
    map = instance;
    instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    instance.on('style.load', addLayers);
    instance.on('load', () => {
      status.value = 'ready';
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
      const feature = event.features?.[0];
      if (!feature) return;
      const { name, slug, band } = feature.properties as {
        name: string;
        slug: string;
        band: number;
      };
      const word = band >= 0 ? t(`band.${band}` as MessageKey) : t('band.none');
      new maplibregl.Popup({ closeButton: true, maxWidth: '260px' })
        .setLngLat(event.lngLat)
        .setHTML(
          `<strong>${escapeHtml(name)}</strong><br>${escapeHtml(word)}<br><a href="${path('station', slug)}">${escapeHtml(t('map.popupOpen'))}</a>`,
        )
        .addTo(instance);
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
});

watch(
  () => props.stations,
  () => {
    const source = map?.getSource('stations') as GeoJSONSource | undefined;
    source?.setData(stationFeatures());
  },
);

onBeforeUnmount(() => {
  observer?.disconnect();
  map?.remove();
});
</script>

<template>
  <div class="station-map">
    <div
      ref="container"
      class="station-map__canvas"
      role="region"
      :aria-label="t('map.region')"
      :aria-describedby="'map-hint'"
    ></div>
    <p id="map-hint" class="visually-hidden">{{ t('map.hint') }}</p>
    <p v-if="status === 'loading'" class="station-map__status muted" role="status">
      {{ t('map.loading') }}
    </p>
    <p v-else-if="status === 'error'" class="notice notice--warn" role="status">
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

.station-map__status {
  position: absolute;
  top: 1rem;
  left: 1rem;
  padding: 0.4rem 0.8rem;
  background: var(--surface);
  border-radius: var(--radius-sm);
}

.station-map :deep(.maplibregl-popup-content) {
  background: var(--surface);
  color: var(--ink);
  font-family: var(--font-body);
  border-radius: var(--radius-sm);
  padding: 0.75rem 2rem 0.75rem 0.9rem;
}

.station-map :deep(.maplibregl-popup-tip) {
  border-top-color: var(--surface);
  border-bottom-color: var(--surface);
}

.station-map :deep(.maplibregl-popup-close-button) {
  width: 32px;
  height: 32px;
  font-size: 1.2rem;
  color: var(--ink);
}
</style>
