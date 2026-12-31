# Changelog

## Unreleased

- Support has two choices, GitHub Sponsors and Buy Coffee. The empty place kept for a Patronite link is gone, together with its texts.

## 0.11.3 (2026-12-29)

The city numbers are current even when the data job is late.

- GitHub skips many of the hourly data jobs, so the home page often said that its data was out of date. When the stored forecast of the 18 cities is older than two hours, the browser now asks Open-Meteo for it; if that fails, the stored one stays with its time and its label.
- The data job has two slots an hour instead of one.
- The site is published again after each data refresh: the audit in CI stopped it because `html-minifier-terser`, which vite-ssg installs, has faults and no patched version. This build never minifies HTML, so `.tools/no-minifier` stands in its place.

## 0.11.2 (2026-12-26)

New pictures for shared links and a readable three-digit index.

- Shared links have a new picture: the page itself above a band with the logo, the name and the address.
- A three-digit air quality index no longer covers its label in the "Index now" card.

## 0.11.1 (2026-12-25)

Small fixes.

- The Polish letter ó is drawn in the site's own typeface; it was missing from the font files, so a browser took it from another one.
- `parse5` is held at 8.1.1 or newer, the first version without the denial of service of GHSA-wp8c-jm64-5g84, so the audit in CI passes again.
- The update notice fits a phone: the words and the close button on one row, "Refresh" over the full width below, so nothing runs out of the box at 320 px.
- The support button hides while the accessibility panel is open, so the two no longer stand on each other.

## 0.11.0 (2026-12-07)

- Support: GitHub Sponsors and Buy Coffee (buycoffee.to) as two equal buttons with their marks in the footer ("Wesprzyj projekt" / "Support the project") and on the support page, both opening in a new tab; `.github/FUNDING.yml` lists both.
- Support in the header: a heart pill ("Wesprzyj" / "Support") before the language switch opens a small panel with GitHub Sponsors and Buy Coffee on hover, focus, click or tap, and closes on Escape, a click elsewhere or focus leaving it; up to 1199 px it shows only the heart, and the drawer ends with the two options as full-width buttons. The header stays on one row at every width.
- The shared floating support button sits above the accessibility button on the right (`public/support/`), and the footer leaves room for both below 1360 px.
- Airwise can be installed as an app: a manifest per language (replacing `site.webmanifest`) with a maskable icon, a service worker that keeps pages network-first (offline falls back to the last copy) and caches only hashed build files, a notice with a reload button when a new version is deployed, and an "Install app" button in the footer that appears only where the browser offers installation (with a Share hint on iOS).
- The menu test checks that Tab never reaches the page behind the open drawer, however many items the drawer holds.
- Search: every page has a title of 50 to 60 characters with the brand at the end and a description of 140 to 160 that ends with what to do next, in both languages; station pages pick the wording that fits the station's name.
- Inner pages show a breadcrumb trail above the header (Home, the section, the station) and carry the same trail as BreadcrumbList data; the home page adds the author (Person) and its visible FAQ (FAQPage).
- JSON-LD goes through one serialiser that escapes `<`, `>`, `&` and the line separators, so no data value can close its script tag.
- The crawl test checks titles, descriptions, one h1, canonicals, Open Graph tags, JSON-LD parsing and breadcrumb and FAQ data against the page on every sitemap URL.
- Type: one face, Atkinson Hyperlegible Next, drawn by the Braille Institute so similar letters never blur, replaces Fraunces and Onest; headings and answers are heavy and tight, every number tabular. First-paint fonts drop from about 50 KB to 26 KB.
- Inner pages: the section sidebar becomes a sticky row of pills under the page header, so the map, the tables and the forecast get the full width.
- The six-band bar under every section heading is gone; the band colours stay where they carry a value.
- Alerts: the note spans the page, and the two choices sit side by side in their own frames with the title inside.
- Data sources: the two cards fill the row, the state reads first and the update time sits on the bottom edge of each card.
- Header: the menu button keeps its icon and label on one line and shows only the icon on narrow phones, so the header stays on one row; the photo header figures stay in one row on a phone.

- Keyless: OpenAQ is gone with its job, map layer, status row and every "waiting for a key" message. Airwise runs on GIOŚ and Open-Meteo only, both public and keyless.
- The index scale is the site's visual language: every band word is a chip on a wash of its own colour.
- Controls: one 44 px height and one rounded shape for inputs, selects, buttons and the header group; selects have their own chevron with room, the search field and its button share a line, the page-size label no longer wraps, focus rings use the accent, `color-scheme` follows the chosen theme.
- Labels are in sentence case instead of capitals; the photo header figures sit in an even grid; forecast day labels no longer overlap on phones.

- Polish pages: the forecast table headers, the photo titles and the public-domain licence name are Polish, and the "air the room from" phrase reads "jutro od 13:00" instead of "od jutro 13:00".
- The map, alerts, about and support pages open with a framed photo header (kicker, title, lead and, on the map, live station counts) over a measured dark scrim.
- A station carousel on the home page (the twelve stations with the highest PM2.5 this hour) and on every station page (the nearest stations), with scroll snapping, previous and next buttons inside the frame, keyboard and swipe, and instant scrolling under reduced motion. The home carousel mounts only when it nears the screen, so the first screen stays as light as before.
- On phones the city table, the station table and the readings table become stacked cards with labels; the station table keeps its sort buttons as chips.
- The station page shows its Polish index in a colour-coded card, the hero station widget lists the latest PM2.5, PM10 and NO₂, the support page has a card for each way to help, and the footer line no longer shows a stray full stop.

## 0.10.0 (2026-12-02)

- A photographic hero (Bieszczady sunrise, CC BY-SA 4.0) with three live widgets: the index now with a sparkline, the 72-hour ribbon and the nearest station. New home sections: top-five cleanest and worst capitals, how it works, who it is for, data source status, FAQ and a closing call to action. Image credits are listed on the about page and in `public/credits.json`.
- English URL slugs in both languages: `/map/`, `/stations/<slug>/`, `/alerts/`, `/about/`, `/support/`. The old Polish paths (`/mapa/`, `/stacje/...`, `/alerty/`, `/o-danych/`, `/wsparcie/`) serve a small noindex redirect page generated from `scripts/build/redirects.json`.
- Inner pages: a section sidebar with scroll-spy, a page header with source and date, a next-steps strip, a map with large zoom, reset and full-screen buttons and a station side panel, a paginated station table (10, 25 or 50 rows, state in the address), section reveals, a count-up on the index and page transitions, all off under reduced motion.
- Performance: first-paint fonts cut from about 180 KB to about 40 KB (Fraunces pinned to the soft display cut, Onest limited to weights 400 to 700, Basic Latin plus Polish letters).
- The station map starts from a static preview of all stations and loads MapLibre on a click, which removes its blocking time. `/stations/` and `/stacje/` redirect to the map's station table.
- Scrollable tables are keyboard focusable. Tests: a crawl of internal links, the redirects and hreflang pairs, axe at 360 px, and a measured contrast check of the hero text over the photograph.

## 0.9.0 (2026-12-01)

- The application: a live card on the home page, plain answers (airing, running, children) and the 72-hour ribbon for any place, a station map with a table, station pages, browser alerts, an about page with a sidebar, and a support page. Polish at `/`, English at `/en/`.
- Data from GIOŚ and Open-Meteo, refreshed hourly by a scheduled workflow; OpenAQ is skipped until its key is set. Stale snapshots are labelled.
- A mobile menu drawer, a footer with a back-to-top button, a strict Content-Security-Policy and a referrer policy.
- Tests: unit tests, axe on every main page in both themes, a layout overflow check at six widths and a theme and menu check.
- A GitHub Pages deploy behind quality gates, at airwise.dawidolko.pl.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (airwise.dawidolko.pl) and the GitHub Sponsors button.
