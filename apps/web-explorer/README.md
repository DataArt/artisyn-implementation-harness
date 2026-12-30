# web-explorer

Promotional site for the Artisyn Implementation Harness: a Next.js 16 App Router app exported to static HTML, one pre-rendered page per route. Served at the GitHub Pages project-site root and composed with Web Docs by Web Portal.

The header has five sections. Concepts (`/concepts/`) holds industry concepts and has no hub page. Harness (`/harness/`) is the product, and Cookbook (`/cookbook/`) shows how the harness is structured and used. Onboarding (`/onboarding/`) completes the four header menus. Blog (`/blog/`) is a plain header link to its page of post cards. Outside them sit the landing page, `/get-started/`, `/privacy/`, `/comic/` and `/agents/`. Only the footer links `/agents/`, which lists the WebMCP tools. No path redirects: a retired path serves the 404 page. The route groups are in the [HLD container doc](<../../docs/Target Architecture (HLD)/v1/Containers/Web Explorer.md>).

## Layout

| Path                                                                  | Holds                                                                                                           |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `src/paths.ts`, `src/routes.ts`                                       | Every path, then every route's title, description and index flag; the only place either is written              |
| `src/app/<section>/…`                                                 | One `page.tsx` per route                                                                                        |
| `src/views/<section>/<page>/`                                         | Page content; a page never imports another page's folder                                                        |
| `src/components/`, `src/charts/shared/`, `src/format.ts`, `src/data/` | Parts, chart pieces, helpers and data used by more than one page (`scripts/check-imports.test.mjs` enforces it) |

## Run locally

```bash
yarn install
yarn nx run web-explorer:dev        # next dev → http://localhost:3000/artisyn-implementation-harness/
yarn nx run web-explorer:preview    # build, re-sign a copy, serve → http://localhost:4173/artisyn-implementation-harness/
```

`dev` has no CSP and no post-export step. `preview` serves the production build with GitHub Pages rules; Web Docs is not part of it, so local `/docs/` paths answer 404 and the docs search tool reports `docsAvailable: false`.

## Targets

| Target             | Command                                     | Does                                                                                              |
| ------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `build`            | `yarn nx run web-explorer:build`            | `next build` → post-export step → site gate → bundle budget; writes `out/`                        |
| `test`             | `yarn nx run web-explorer:test`             | `node --test` on the build scripts and agent tools                                                |
| `e2e`              | `yarn nx run web-explorer:e2e`              | Playwright (Chromium) on `out/` with GitHub Pages emulation                                       |
| `lighthouse`       | `yarn nx run web-explorer:lighthouse`       | Lighthouse SEO, accessibility and agent readiness on every route; reports in `lighthouse-report/` |
| `install-browsers` | `yarn nx run web-explorer:install-browsers` | `playwright install chromium` (run by `e2e` and `lighthouse`)                                     |
| `typecheck`        | `yarn nx run web-explorer:typecheck`        | `next typegen && tsc --noEmit`                                                                    |
| `lint`             | `yarn nx run web-explorer:lint`             | ESLint on `src`, `scripts`, `e2e`                                                                 |

## Config

All variables are optional and are build inputs. `.env.example` lists them.

`build`, `e2e`, `lighthouse` and `preview` run the `dev` configuration by default. It loads `.env.dev` when the file exists. Put the site values there, `NEXT_PUBLIC_GTM_ID` included. `--configuration=ci` loads no file, so it builds the site without analytics:

```bash
yarn nx run web-explorer:build                    # dev: reads .env.dev
yarn nx run web-explorer:build --configuration=ci # no env file
```

Keep `NEXT_PUBLIC_GTM_ID` out of `.env`, `.env.local` and `.env.production*`. Nx loads `.env` and `.env.local` in every configuration, and Next alone reads `.env.production*`, which would inline the ID without the CSP hosts. `.env.local` may still hold the outbound links.

| Variable                               | Effect                                                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_REPO_URL`                 | Source repository link (falls back to the public repo)                                                                         |
| `NEXT_PUBLIC_DOCS_URL`                 | Documentation link (falls back to the published docs)                                                                          |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Adds the Search Console meta to every page                                                                                     |
| `NEXT_PUBLIC_GTM_ID`                   | Tag Manager container ID: the consent banner, the footer Privacy and Cookie settings, and the Google hosts in every page's CSP |
| `WEBMCP_ORIGIN_TRIAL_TOKEN`            | Adds the WebMCP origin-trial meta (production origin only)                                                                     |

CI reads the same values from the `web` environment; see [09 CI-CD](<../../docs/Engineering Guide/09 CI-CD.md>) for the promote command.

## WCAG check

The WCAG check is the axe case in `e2e`. Run it with the rest of the Playwright suite:

```bash
yarn nx run web-explorer:e2e
```

It runs axe with the WCAG 2.2 AA tags (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) on every route and the 404 page. Each page is scanned twice: on first load, and again in the expanded-state scan. That scan opens every disclosure, `<details>`, tab and Knowledge Flow selection. Any serious or critical violation fails the case. There is no baseline, so a change that adds a violation must fix it.

`lighthouse` also runs the accessibility category on every route. It fails on any failed or errored audit, so it also catches best-practice audits such as `heading-order`.

## Graph data

The Operational Graph page's graph is generated at build time, never committed. The `graph-data` target
runs `scripts/ci/graph-json.mjs --view dogfood` over the docs and `docs/.og/edges.tsv`
and writes `.generated/dogfood-graph.json` (git-ignored). `build`, `typecheck`, `lint`,
`test`, `serve` and `dev` depend on it, so there is nothing to refresh by hand.

## Links

→ `docs/Target Architecture (HLD)/v1/Containers/Web Explorer.md` — HLD for this container
→ `docs/Target Architecture (HLD)/v1/Containers/Analytics.md` — the consent-gated analytics it starts
→ `docs/System Architecture (LLD)/Web Explorer/00. Overview.md` — LLD: components and rendering model, with links to 01 Build and Gates, 02 Agent Interface, 03 Pages and Design System, 04 Test Targets, 05 Concepts and Blog
