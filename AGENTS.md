# Airwise

Air quality where you are, hour by hour, with a plain answer: air the room now, run at 18:00, or keep the windows shut. GIOŚ and Open-Meteo, no API keys.

## Rules

- English code, commit messages and docs; every visible string in `lang/pl.json` and `lang/en.json`.
- One header comment at the top of each source file, no comments inside function bodies.
- Data jobs live in `scripts/fetch/`, one file per source, and write only into `data/`. They never call a keyed API from the browser.
- API keys come from the environment (GitHub Actions secrets); never commit a value, never print one in a log.
- Every screen shows its data source and the time of the last update.
- Respect each source's terms in `.docs/data-sources.md`; headlines and links only where a source is editorial.
- Commits: Conventional Commits, no AI trailers.

## Work list

Start with `.docs/TODO.md`.
