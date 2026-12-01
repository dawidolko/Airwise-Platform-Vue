# Airwise: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-01)

Version 0.9.0. Built and checked: PL and EN pages, GIOŚ and Open-Meteo jobs with an hourly workflow, map, forecast, station and alert pages, live hero card, mobile menu, about sidebar, footer with back-to-top, strict CSP. `npm run verify` and `npm run test:e2e` (theme and menu, layout overflow at 320 to 1440 px, axe in both themes) pass. Lighthouse on the built site: desktop 98/100/100/100, mobile 92/100/100/100. OpenAQ waits for `OPENAQ_API_KEY`.

## Rules

- Code, docs and commit messages in English, Conventional Commits, no `Co-Authored-By` or "generated with" trailers.
- One multi-line header comment at the top of each source file, no comments inside function bodies.
- Every visible string in `lang/pl.json` and `lang/en.json`, same keys.
- Only real data from the sources in [data sources](data-sources.md). A source without its key is skipped cleanly and labelled "not connected yet" in the UI. Never commit or print a key.
- No new paid service, no account creation. Stage files by name, never force push, never skip a hook or weaken a test.
- One agent per repository at a time.

## References

- Structure, quality gates, deploy workflow, README shape: the public repository `dawidolko/ZbudujKompa`.
- Accessibility panel: `public/a11y/` (the same copy as in `dawidolko/CVForge-Platform`). Never claim it makes a site WCAG compliant.

## Tasks

- [ ] **OpenAQ** job verified once `OPENAQ_API_KEY` is set as an Actions secret.
- [ ] **Patronite.** Set `PATRONITE_URL` in `src/config.ts` and add the `custom:` entry to `.github/FUNDING.yml` once the owner gives the address.
- [ ] **Mobile performance** from 92 to 95: the first-paint fonts weigh about 180 KB; try subsetting Fraunces or a lighter fallback with size-adjust.
- [ ] **npm audit**: five moderate advisories (glob, minimatch in dev tooling); update when a non-breaking fix exists.
- [ ] **Terms** of every source checked again before 1.0.0.
- [ ] **Release 1.0.0** after the owner has used the live site.

## Done

- [x] Scripts, unit tests, browser tests (axe, layout, theme and menu), SEO tags, JSON-LD, sitemap, robots, llms.txt, CSP.
- [x] Deploy workflow behind quality gates, hourly data refresh workflow, Pages with the custom domain.
- [x] README with screenshots and banner, CHANGELOG, `.docs/`.
