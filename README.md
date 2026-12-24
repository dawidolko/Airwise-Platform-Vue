<p align="center">
  <a href="https://airwise.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="Airwise: air quality where you are, hour by hour, with a plain answer" width="100%"></a>
</p>

# Airwise

> **When is the air good enough to open the window**

Airwise reads air quality measurements and forecasts and turns them into decisions instead of numbers: when to air the flat, when to go for a run, when to keep a child indoors. In Poland it uses the stations of the Chief Inspectorate of Environmental Protection (GIOŚ); the hourly forecast for any place comes from Open-Meteo. It is the ground half of a pair with Skyboard, which watches the sky above.

[![Deploy](https://github.com/dawidolko/Airwise-Platform-Vue/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/Airwise-Platform-Vue/actions/workflows/deploy.yml)
![Vue 3](https://img.shields.io/badge/Vue_3-42b883?logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-2f3b52)
![WCAG](https://img.shields.io/badge/WCAG%202.2-AA-16A34A?logo=accessibleicon&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://airwise.dawidolko.pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Screenshots

| Light                                                                                                             | Dark                                                                           |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![Airwise home page in light mode, with the photographic hero and live widgets](docs/screenshots/home-light.webp) | ![Airwise home page in dark mode](docs/screenshots/home-dark.webp)             |
| ![The answers and the hour-by-hour forecast for Warsaw](docs/screenshots/forecast.webp)                           | ![The station map](docs/screenshots/map.webp)                                  |
| ![Mobile, light](docs/screenshots/mobile-light.webp)                                                              | ![Mobile, dark, with the answer for Warsaw](docs/screenshots/mobile-dark.webp) |

## Features

- **Plain answers**: "air the room now", "best time to run: 18:00", "keep the windows shut until 22:00", from the forecast
- **Your station**: the nearest station with PM2.5, PM10, NO₂ and O₃, and how they compare with WHO guidelines
- **Hour-by-hour forecast** for the next three days
- **Map** of every station with the current index
- **Alerts** in the browser when the index at your place crosses a level you choose
- **Live card** on the home page: the air in Warsaw this hour and the 18 voivodeship capitals by band, with the date of the snapshot; a snapshot older than three refresh intervals is labelled stale
- Polish at `/`, English at `/en/`, light and dark theme, keyboard use throughout, a table next to every map and chart

## Poland First, Then Everywhere

GIOŚ covers Poland in detail and Open-Meteo provides the forecast for any point on the map, so the site works wherever you are. Both are public and need no key.

## Data Sources

| Source                     | What it gives                                   | Access         | Terms                                                            |
| -------------------------- | ----------------------------------------------- | -------------- | ---------------------------------------------------------------- |
| GIOŚ API                   | Polish stations, current measurements and index | Public, no key | Public data, attribution required; current data are not verified |
| Open-Meteo Air Quality API | Hourly air quality forecast for any point       | Public, no key | CC BY 4.0, free for non-commercial use                           |

Data refresh: **hourly**. Every screen names its source and the time of the last update. The terms of each source are checked again before launch.

No API keys are needed: both sources are public, and the browser reads only the committed snapshots.

## Accessibility

Airwise aims for WCAG 2.2 level AA in both themes. Axe-core runs on every main page in Polish and English, in light and dark, and with the mobile menu open; there is a skip link, visible focus, one h1 per page and `prefers-reduced-motion` is respected. Automated tests find only part of the problems, so this is a goal, not a certificate. The accessibility button in the corner changes display settings on the device and does not by itself make a site compliant.

## Getting Started

```bash
nvm use            # Node 24
npm ci
npm run dev        # http://localhost:5173
npm run fetch:all  # refresh the GIOŚ and Open-Meteo snapshots in data/
npm run verify     # secrets, types, lint, format, tests, data shape, build
npm run test:e2e   # theme and menu, layout overflow, axe (needs a build)
```

## Architecture

An hourly job collects the Polish measurements into `data/` for the map; the forecast for your exact place is fetched in the browser from Open-Meteo. The advice is computed on the device and nothing about your location leaves it.

## Technology Stack

| Area      | Choice                                    |
| --------- | ----------------------------------------- |
| Framework | Vue 3 with Vite, Pinia, TypeScript        |
| Map       | MapLibre GL                               |
| Charts    | Apache ECharts                            |
| Data jobs | Node 24 scripts, scheduled GitHub Actions |
| Hosting   | GitHub Pages                              |

## Design

Soft and calm. The page is a sky over cool paper: a sky gradient that follows the air quality from clear blue to hazy amber, large plain-language answers and rounded cards. One face, Atkinson Hyperlegible Next, carries every answer, heading and number, because the readers who need this most (people with asthma, parents, older readers) need it legible first. The six index bands are the only colours that carry meaning, always with a word. Inner pages put their sections in a sticky row of pills, and every control shares one 44 px height and one rounded shape.

## Project Structure

```
Airwise-Platform-Vue/
├── .docs/                 Architecture, data sources and roadmap notes
├── .github/               FUNDING.yml and the deploy and data-refresh workflows
├── .tools/scripts/        Secret scan, brand assets and README screenshots
├── data/                  Snapshots written by the fetch jobs (JSON), committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── public/                Static files served as they are
├── scripts/fetch/         One job per data source, run on a schedule
├── src/                   The application
├── .env.example           Empty: no keys are needed
├── AGENTS.md              Rules for coding agents working in this repository
├── CHANGELOG.md
├── CNAME                  airwise.dawidolko.pl
└── LICENSE
```

## Deployment

Pushes to `main` run the quality gates (secret scan, types, lint, formatting, unit tests, data shape, `npm audit`, build, browser tests) and then publish `dist/` to GitHub Pages at [airwise.dawidolko.pl](https://airwise.dawidolko.pl). A scheduled workflow refreshes the snapshots every hour, commits them and starts the deploy. The Content-Security-Policy is set in a meta tag because GitHub Pages sends no headers.

## Related Projects

- **[Skyboard](https://skyboard.dawidolko.pl)**: flights, delays and airports live

## Support

Airwise is free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). The data belongs to its sources and is used under their terms listed above.

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
