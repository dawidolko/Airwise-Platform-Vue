# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source                     | What it gives                                   | Access         | Terms                                                            |
| -------------------------- | ----------------------------------------------- | -------------- | ---------------------------------------------------------------- |
| GIOŚ API                   | Polish stations, current measurements and index | Public, no key | Public data, attribution required; current data are not verified |
| OpenAQ API v3              | Measurements from stations worldwide            | Free key       | Licence per data provider                                        |
| Open-Meteo Air Quality API | Hourly air quality forecast for any point       | Public, no key | CC BY 4.0, free for non-commercial use                           |

Refresh: hourly.

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
