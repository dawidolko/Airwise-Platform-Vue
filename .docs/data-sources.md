# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source                     | What it gives                                   | Access         | Terms                                                            |
| -------------------------- | ----------------------------------------------- | -------------- | ---------------------------------------------------------------- |
| GIOŚ API                   | Polish stations, current measurements and index | Public, no key | Public data, attribution required; current data are not verified |
| Open-Meteo Air Quality API | Hourly air quality forecast for any point       | Public, no key | CC BY 4.0, free for non-commercial use                           |

Refresh: hourly.

## Rules

- Only public, keyless sources; the browser reads the committed snapshots, never a third-party API.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
