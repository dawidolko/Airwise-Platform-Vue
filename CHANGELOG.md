# Changelog

## 0.9.0 (2026-12-01)

- The application: a live card on the home page, plain answers (airing, running, children) and the 72-hour ribbon for any place, a station map with a table, station pages, browser alerts, an about page with a sidebar, and a support page. Polish at `/`, English at `/en/`.
- Data from GIOŚ and Open-Meteo, refreshed hourly by a scheduled workflow; OpenAQ is skipped until its key is set. Stale snapshots are labelled.
- A mobile menu drawer, a footer with a back-to-top button, a strict Content-Security-Policy and a referrer policy.
- Tests: unit tests, axe on every main page in both themes, a layout overflow check at six widths and a theme and menu check.
- A GitHub Pages deploy behind quality gates, at airwise.dawidolko.pl.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (airwise.dawidolko.pl) and the GitHub Sponsors button.
