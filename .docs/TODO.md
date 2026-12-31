# Airwise: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-31)

Version 0.11.3, live at https://airwise.dawidolko.pl. GIOŚ and Open-Meteo, both without a key; the data job has two slots an hour and starts a deploy after each change. The gates of the deploy (typecheck, lint, format, tests, browser tests, `npm audit` for high findings) passed on 2026-12-31.

Progress: 56% (5 of 9 tasks of this list are done, each counts as one).

## Who can take what

| Who                              | Open tasks | Start with                   |
| -------------------------------- | ---------- | ---------------------------- |
| An agent alone                   | 2          | npm audit.<br>Terms.         |
| An agent, then a person reads it | 0          | nothing                      |
| Any person                       | 0          | nothing                      |
| The owner                        | 2          | Patronite.<br>Release 1.0.0. |
| The lawyer                       | 0          | nothing                      |

## Rules

- Code, docs and commit messages in English, Conventional Commits, no `Co-Authored-By` or "generated with" trailers.
- One multi-line header comment at the top of each source file, no comments inside function bodies.
- Every visible string in `lang/pl.json` and `lang/en.json`, same keys.
- Only real data from the sources in [data sources](data-sources.md). Keyless sources only. Never commit or print a key.
- No new paid service, no account creation. Stage files by name, never force push, never skip a hook or weaken a test.
- One agent per repository at a time.

## References

- Structure, quality gates, deploy workflow, README shape: the public repository `dawidolko/ZbudujKompa`.
- Accessibility panel: `public/a11y/` (the same copy as in `dawidolko/CVForge-Platform`). Never claim it makes a site WCAG compliant.

## Tasks

- [x] **Keyless** (2026-12-03): OpenAQ removed with its job, map layer and status row.
- [ ] **Patronite.** The owner gives the profile address, or decides that GitHub Sponsors and Buy Coffee are enough. Then set `PATRONITE_URL` in `src/config.ts` and add the `custom:` entry to `.github/FUNDING.yml`, or remove the constant. Who: person (the owner).
- [x] **Mobile performance**: fonts subset to about 40 KB with .tools/scripts/subset_fonts.py.
- [ ] **npm audit.** Five moderate advisories in the development tools (glob, minimatch), the same number on 2026-12-31; update when a fix without a breaking change exists. Who: agent.
- [ ] **Terms** of every source checked again before 1.0.0; the last check in `.docs/data-sources.md` is from 2026-11-30. Who: agent.
- [ ] **Release 1.0.0** after the owner has used the live site. Who: person (the owner).

## Done

- [x] Scripts, unit tests, browser tests (axe, layout, theme and menu), SEO tags, JSON-LD (WebSite, WebApplication, Person, FAQPage, Dataset, BreadcrumbList with a visible trail, checked by the crawl test), sitemap, robots, llms.txt, CSP.
- [x] Deploy workflow behind quality gates, hourly data refresh workflow, Pages with the custom domain.
- [x] README with screenshots and banner, CHANGELOG, `.docs/`.
