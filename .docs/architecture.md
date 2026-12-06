# Architecture

An hourly job collects the Polish measurements into `data/` for the map; the forecast for your exact place is fetched in the browser from Open-Meteo. The advice is computed on the device and nothing about your location leaves it.

## Stack

- **Framework:** Vue 3 with Vite, Pinia, TypeScript
- **Map:** MapLibre GL
- **Charts:** Apache ECharts
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages

## Installable app

`public/manifest.webmanifest` (Polish, starts at `/`) and `public/manifest-en.webmanifest` (English, starts at `/en/`) share one id and scope, a dark background and a full-bleed maskable icon (`public/icon-maskable-512.png`). `src/App.vue` links the manifest of the page language through Unhead, so every prerendered page carries its own and a route change keeps it in step. `public/sw.js` fetches pages and every other same-origin file network-first with a cached copy for offline use (the station data is bundled into the pages), serves only Vite's content-hashed `/assets/` files cache-first and never touches other origins such as the Open-Meteo API or the map tiles. The start pages, `/pwa.js` and the two `/support/` files are cached at install. `.tools/scripts/stamp-sw.mjs` runs at the end of `npm run build`, writes the commit into the cache name (each deploy drops the old cache) and strips the header comments of `sw.js` and `pwa.js` from `dist/`. `public/pwa.js`, loaded on every page from `index.html`, registers the worker, offers a reload when a new deploy is waiting (a notice styled in `src/styles/base.css`, kept clear of the floating buttons on the right) and drives the footer's install button, hidden unless the browser offers installation, with a Share hint on iOS. The CSP's `default-src 'self'` and `worker-src 'self'` already cover the manifest, the worker and the support stylesheet.

## Support placements

GitHub Sponsors and Buy Coffee appear in four places, and none of them opens by itself: the footer block and the support page (`src/components/SupportLinks.vue`, two equal buttons with `data-support` hooks), the header pill (`src/components/NavSupport.vue`: a panel that opens on hover, focus, click or tap, icon-only from 56rem to 1199 px, and a section at the end of the drawer below 56rem) and the shared floating button in `public/support/`, a byte-identical copy of the master in the dawidolko profile repository, left out of Prettier and ESLint like `public/a11y/`. It sits above the accessibility button on the right. Below 1360 px the footer ends with 8rem of room, so the two floating buttons never cover its last row.
