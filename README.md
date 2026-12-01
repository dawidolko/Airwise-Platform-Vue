# Airwise

> 🌬️ **When is the air good enough to open the window**

Airwise reads air quality measurements and forecasts and turns them into decisions instead of numbers: when to air the flat, when to go for a run, when to keep a child indoors. In Poland it uses the stations of the Chief Inspectorate of Environmental Protection (GIOŚ); worldwide it uses OpenAQ, and the hourly forecast comes from Open-Meteo. It is the ground half of a pair with Skyboard, which watches the sky above.

![Status](https://img.shields.io/badge/status-planning-orange) ![Version](https://img.shields.io/badge/version-0.1.0-blue) ![Vue 3](https://img.shields.io/badge/Vue_3-2f3b52) ![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-2f3b52) ![License](https://img.shields.io/badge/License-MIT-green)

**Status:** planning. This release (v0.1.0) holds the plan, the structure and the data sources; the application is built in the next releases. Planned address: [airwise.dawidolko.pl](https://airwise.dawidolko.pl).

---

## 🎯 Planned Features

- **Plain answers**: "air the room now", "best time to run: 18:00", "keep the windows shut until 22:00", from the forecast
- **Your station**: the nearest station with PM2.5, PM10, NO₂ and O₃, and how they compare with WHO guidelines
- **Hour-by-hour forecast** for the next three days
- **Map** of every station with the current index
- **Alerts** in the browser when the index at your place crosses a level you choose

## 🌍 Poland First, Then Everywhere

GIOŚ covers Poland in detail, OpenAQ adds measurements from most countries, and Open-Meteo provides the forecast for any point on the map, so the site works wherever you are.

## 📡 Data Sources

| Source                     | What it gives                                   | Access         | Terms                                                            |
| -------------------------- | ----------------------------------------------- | -------------- | ---------------------------------------------------------------- |
| GIOŚ API                   | Polish stations, current measurements and index | Public, no key | Public data, attribution required; current data are not verified |
| OpenAQ API v3              | Measurements from stations worldwide            | Free key       | Licence per data provider                                        |
| Open-Meteo Air Quality API | Hourly air quality forecast for any point       | Public, no key | CC BY 4.0, free for non-commercial use                           |

Data refresh: **hourly**. Every screen names its source and the time of the last update. The terms of each source are checked again before launch.

The jobs read these keys from the environment (GitHub Actions secrets). Their names are in `.env.example`; no value is ever committed.

- `OPENAQ_API_KEY`

## 🏗️ Architecture

An hourly job collects the Polish measurements into `data/` for the map; the forecast for your exact place is fetched in the browser from Open-Meteo. The advice is computed on the device and nothing about your location leaves it.

## 🛠️ Technology Stack

| Area      | Choice                                    |
| --------- | ----------------------------------------- |
| Framework | Vue 3 with Vite, Pinia, TypeScript        |
| Map       | MapLibre GL                               |
| Charts    | Apache ECharts                            |
| Data jobs | Node 24 scripts, scheduled GitHub Actions |
| Hosting   | GitHub Pages                              |

## 🎨 Design

Soft and calm: a sky gradient that follows the air quality from clear blue to hazy amber, large plain-language answers and rounded cards.

## 📁 Project Structure

```
Airwise-Platform-Vue/
├── .docs/                 Architecture, data sources and roadmap notes
├── .github/FUNDING.yml    GitHub Sponsors button
├── data/                  Snapshots written by the fetch jobs (JSON), committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── public/                Static files served as they are
├── scripts/fetch/         One job per data source, run on a schedule
├── src/                   The application
├── .env.example           Names of the keys the jobs need (values never in git)
├── AGENTS.md              Rules for coding agents working in this repository
├── CHANGELOG.md
├── CNAME                  airwise.dawidolko.pl
└── LICENSE
```

## 🗺️ Roadmap

- [x] **v0.1.0**: plan, data sources, structure
- [ ] **v0.2.0**: data jobs and the first snapshots in `data/`
- [ ] **v0.3.0**: the main screens in Polish and English
- [ ] **v0.4.0**: accessibility pass, tests, SEO
- [ ] **v1.0.0**: public launch at [airwise.dawidolko.pl](https://airwise.dawidolko.pl)

## 🔗 Related Projects

- **[Skyboard](https://skyboard.dawidolko.pl)**: flights, delays and airports live

## 💖 Support

Airwise will be free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko).

## 📄 License

MIT, see [LICENSE](LICENSE). The data belongs to its sources and is used under their terms listed above.

## 👨‍💻 Author

**Dawid Olko**: [dawidolko.pl](https://dawidolko.pl) · [GitHub](https://github.com/dawidolko)
