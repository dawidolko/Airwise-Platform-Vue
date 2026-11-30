# Architecture

An hourly job collects the Polish measurements into `data/` for the map; the forecast for your exact place is fetched in the browser from Open-Meteo. The advice is computed on the device and nothing about your location leaves it.

## Stack

- **Framework:** Vue 3 with Vite, Pinia, TypeScript
- **Map:** MapLibre GL
- **Charts:** Apache ECharts
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages
