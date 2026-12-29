# web-explorer

Promotional site for the Artisyn Implementation Harness: a Next.js 16 App Router app exported to static HTML, one pre-rendered page per route. Its pages are the landing page, Get started, the comic, the privacy page `/privacy/`, and the Onboarding and Harness sections. The Cookbook pages sit under `/cookbook/`. The recipes are Context Topology, Knowledge Flow, Operational Graph and Agents. The case studies are Dogfood, Migration, the Team Adoption Path ("Adoption (Greenfield)" in the menu) and Adoption ("Adoption (Brownfield)"). The Onboarding section is `/onboarding/` and six step pages. Step 4, the Solution Design Protocol, has a written guide and is indexed. The hub and the other five steps are stubs and `noindex`. The Harness section is a visual feature overview at `/harness/` and four overview pages. They are What is a harness at `/harness/what-is-an-ai-agent-harness/` and the agentic stack at `/harness/stack/`. Then come the AI-native SDLC at `/harness/sdlc/` and Ground to cloud at `/harness/cloud-agents/`. Six stub comparison pages sit at `/harness/vs/<slug>/`. The comparison pages are `noindex`. Old paths such as `/inside-the-loop/` and the retired `/harness/vs/pi/` are redirect pages. Served at the GitHub Pages project-site root and composed with Web Docs by Web Portal. Browser agents get WebMCP tools; see `/cookbook/agents/`.

## Run locally

```bash
yarn install
yarn nx run web-explorer:dev        # next dev → http://localhost:3000/artisyn-implementation-harness/
yarn nx run web-explorer:preview    # build, re-sign a copy, serve → http://localhost:4173/artisyn-implementation-harness/
```

`dev` has no CSP and no post-export step. `preview` serves the production build with GitHub Pages rules; Web Docs is not part of it, so local `/docs/` paths answer 404 and the docs search tool reports `docsAvailable: false`.

## Targets

| Target             | Command                                     | Does                                                                               |
| ------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `build`            | `yarn nx run web-explorer:build`            | `next build` → post-export step → site gate → bundle budget; writes `out/`         |
| `test`             | `yarn nx run web-explorer:test`             | `node --test` on the build scripts and agent tools                                 |
| `e2e`              | `yarn nx run web-explorer:e2e`              | Playwright (Chromium) on `out/` with GitHub Pages emulation                        |
| `lighthouse`       | `yarn nx run web-explorer:lighthouse`       | Lighthouse SEO and agent readiness on every route; reports in `lighthouse-report/` |
| `install-browsers` | `yarn nx run web-explorer:install-browsers` | `playwright install chromium` (run by `e2e` and `lighthouse`)                      |
| `typecheck`        | `yarn nx run web-explorer:typecheck`        | `next typegen && tsc --noEmit`                                                     |
| `lint`             | `yarn nx run web-explorer:lint`             | ESLint on `src`, `scripts`, `e2e`                                                  |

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

## Update the WCAG baseline

After fixing an accessibility violation, shrink `e2e/wcag-baseline.json` and commit it:

```bash
cd apps/web-explorer && WCAG_BASELINE=update yarn playwright test agent-accessibility
```

## Graph data

The Operational Graph page's graph is generated at build time, never committed. The `graph-data` target
runs `scripts/ci/graph-json.mjs --view dogfood` over the docs and `docs/.og/edges.tsv`
and writes `.generated/dogfood-graph.json` (git-ignored). `build`, `typecheck`, `lint`,
`test`, `serve` and `dev` depend on it, so there is nothing to refresh by hand.

## Links

→ `docs/Target Architecture (HLD)/v1/Containers/Web Explorer.md` — HLD for this container
→ `docs/Target Architecture (HLD)/v1/Containers/Analytics.md` — the consent-gated analytics it starts
→ `docs/System Architecture (LLD)/Web Explorer/00. Overview.md` — LLD: components and rendering model, with links to 01 Build and Gates, 02 Agent Interface, 03 Pages and Design System, 04 Test Targets
