---
id: 2f617a4e
type: Container
title: Web Docs Container
description: Design intent for the Web Docs container — the VitePress static documentation site, served under the /docs/ subpath, which also publishes an agent index and starts the consent banner
tags: [web-docs, vitepress, agent-index, csp, consent, hld]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:37Z }
updated: { by: process:dev-document, at: 2026-12-30T19:40:00Z }
---

# Web Docs Container

VitePress static documentation site at `apps/web-docs`, served under GitHub Pages' `/<repo>/docs/` subpath.

## Baseline diagram

```mermaid
flowchart LR
    subgraph SOURCE ["  Build inputs  "]
        CONFIG["⚙️ VitePress config\n.vitepress/config.ts"]:::config
        CONTENT["📝 Markdown content\ndocs/ (srcDir)"]:::content
        RULES["Plain English rules JSON\nDev skill"]:::content
        THEME["🎨 Theme & components\n.vitepress/theme/"]:::theme
        GRAPH["🕸️ Graph inputs\ndocs/.og/edges.tsv · docs/.ogignore"]:::content
        LIB["🍪 libs/site-consent\nbundled · ./csp host list"]:::lib
    end

    BUILD["🔨 Vite build\nyarn nx run web-docs:build"]:::build

    DIST["📦 Static output\n.vitepress/dist/\nagent-index.json · plain-english.json · graph.json"]:::dist

    DIST_PORTAL["📥 input to Web Portal\n(apps/web-portal/dist/docs/)"]:::portal

    CONFIG --> BUILD
    CONTENT --> BUILD
    RULES --> BUILD
    THEME --> BUILD
    GRAPH --> BUILD
    LIB --> BUILD
    BUILD --> DIST --> DIST_PORTAL

    classDef config  fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef content fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef theme   fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef build   fill:#D97706,stroke:#B45309,color:#fff
    classDef dist    fill:#065F46,stroke:#064e3b,color:#fff
    classDef portal  fill:#FAF5FF,stroke:#8E44AD,color:#0f172a
    classDef lib     fill:#8E44AD,stroke:#6C3483,color:#fff
```

::: details Text version

- Six build inputs feed the Vite build, `yarn nx run web-docs:build`:
  - VitePress config, `.vitepress/config.ts`
  - Markdown content, `docs/` (srcDir)
  - Plain English rules JSON from the Dev skill
  - Theme and components, `.vitepress/theme/`
  - Graph inputs, `docs/.og/edges.tsv` and `docs/.ogignore`
  - `libs/site-consent`, bundled, with its `./csp` host list
- The build writes the static output to `.vitepress/dist/`, with `agent-index.json`, `plain-english.json` and `graph.json`.
- The static output is an input to Web Portal, at `apps/web-portal/dist/docs/`.

:::

`apps/web-docs/.vitepress/dist/` is an input to Web Portal's composition step (see `Containers/Web Portal.md`), not uploaded to GitHub Pages directly.

## Responsibilities

- Render Markdown content from `docs/` as a static site via VitePress
- VitePress configuration, sidebar navigation, and theme in `apps/web-docs/`
- Produce a static build consumed by Web Portal's composition step, which is what GitHub Actions actually uploads and deploys — no server-side runtime
- Hosts the theme integration point for the Discuss container's comments widget (see `Containers/Discuss.md`)
- Starts the consent banner of the [Analytics](Analytics.md) container on every page when the build has `NEXT_PUBLIC_GTM_ID`. A footer on every page then shows **Privacy** and **Cookie settings**
- Publish the agent index `agent-index.json`, the headings and text of every built page, for Web Explorer's WebMCP tools (see [Web Explorer](Web%20Explorer.md#agent-interface))

## Technology

| Component        | Choice                                                                       |
| ---------------- | ---------------------------------------------------------------------------- |
| Site framework   | VitePress 1.x                                                                |
| Build tool       | Vite                                                                         |
| Content format   | Markdown                                                                     |
| Site title       | `DataArt ADLC Discovery` (tokenized in `config.ts`)                          |
| Site description | Evidence-led problem→solution framing, tokenized `DataArt` (see `config.ts`) |

## Navigation

Nav is 9 fixed items in `config.ts`, pointing into `Harness/` subsections (Security Scan included); every other top-level `docs/` section is reached via the homepage. Each nav entry targets a page inside its section, mostly the section's `00 Overview` page, never the section `index.md`. Sidebar per section is generated at build time by scanning the corresponding `docs/` subdirectory via the `scanSection` helper in `.vitepress/utils/sidebar.ts`, which `config.ts` calls. File numeric prefix (`00`, `01`, …) controls sidebar ordering. `index.md` and `README.md` files are excluded from sidebar items.

A section `index.md` is navigation; the section's prose lives in its `00 Overview.md`. The `index.md` rules are in [Knowledge Base Format](<../../../Harness/07 Operational Graph/05 Knowledge Base Format.md#section-index-md>).

## Boundary contracts

- Input: Markdown content under `docs/` (`srcDir`), VitePress config (`.vitepress/config.ts`), theme components (`.vitepress/theme/`), and the operational graph inputs (`docs/.og/edges.tsv`, `og.config.json`, `docs/.ogignore`). `docs/.og/cli.mjs check` runs before `vitepress build`. Any `edgeErrors` fail the build, so CI validates every merged `edges.tsv`
- The build takes the Dev skill's Plain English rules JSON as a static input. Web Portal includes it in the deploy artifact. GitHub Pages serves it at `/<repo>/docs/plain-english.json`. Documentation Principles links to that URL.
- Output: static HTML/CSS/JS in `apps/web-docs/.vitepress/dist/` — copied into `apps/web-portal/dist/docs/` by Web Portal's composition step, which is what `actions/upload-pages-artifact` and `actions/deploy-pages` actually publish. `config.ts`'s `buildEnd` hook writes `graph.json` into `dist/`. It is the versioned graph projection from the shared adapter `scripts/ci/graph-json.mjs`. The page carries only the document list and the projection's revision
- Output: `sitemap.xml`, written by VitePress on every build, one URL per built page; Web Portal ships it at `<site>/docs/sitemap.xml`. Web Portal's `<site>/sitemap-index.xml` lists it next to Web Explorer's root `sitemap.xml`
- Output: the agent index `agent-index.json`, written into `dist/` by the same `buildEnd` hook, one entry per built page, at most 5 MB; `web-docs:build` fails when it is empty, has an entry without a title or text, or is too large. Web Explorer's WebMCP tools fetch it from `/<repo>/docs/agent-index.json`; the entry shape is the contract both containers share, asserted by Web Portal. Detail: [Web Docs LLD](<../../../System Architecture (LLD)/Web Docs/00. Overview.md>)
- Runtime dependencies: `cytoscape` renders the operational graph on the Graph Explorer page from `graph.json`, fetched same-origin via `import.meta.env.BASE_URL` with a `?rev=<revision>` query and validated before display. No `sql.js` and no WASM; the page CSP has no `'wasm-unsafe-eval'`. [Graph Explorer](<../../../Harness/07 Operational Graph/04 Graph Explorer.md>)
- Guarantee: `web-docs:build` fails the build on any dead internal link, since `ignoreDeadLinks` is not set in `config.ts` (NFR-5)
- Guarantee: `web-docs:test` fails when a published Mermaid block has no `::: details Text version` container directly after it (NFR-A2). `scripts/ci/check-diagram-text.mjs` skips the same files as `srcExclude` in `config.ts`
- Input: `@artisyn-harness/site-consent`, a workspace library. Only a build with the ID bundles it, as its own dynamic-import chunk. `docsCsp` in `.vitepress/utils/analytics.ts` holds the whole page policy. With the ID, it adds the library's `./csp` host list (NFR-10)
- Output: the footer's **Privacy** link points at Web Explorer's `/privacy/`, outside the VitePress app; **Cookie settings** opens it when the library has not loaded. Both derive from `base`. The footer link and the consent banner's Privacy link carry `target="_self"`, so the VitePress router leaves the click to the browser and a full page load reaches Web Explorer
- Build-time config values (`VITE_GITHUB_ORG`, `VITE_GITHUB_REPO`, giscus repo/category IDs) are resolved at build time from `.env.dev` locally or the variables of the `web` GitHub Actions environment in CI — never read at request time, since the served artifact has no server runtime. The optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, shared with Web Explorer, is resolved the same way and adds the Google Search Console meta to every page. The optional `NEXT_PUBLIC_GTM_ID`, also shared with Web Explorer, is resolved the same way. It turns on the consent banner, the footer controls and the Google hosts in the page policy

## Constraints

- Served as static output only — no server-side runtime at request time; all rendering and link-checking happen at build time, consistent with `System Overview.md`'s static-content design principle
- VitePress `base` is set to `/<repo>/docs/` — the site is served under Web Portal's `/docs/` subpath, not at the Pages project-site root. Existing bookmarked/indexed `/<repo>/...` doc URLs break on this change; accepted, no redirect or compat stub added
- Nav is 9 fixed items hardcoded in `config.ts`; sidebar per section is generated at build time from directory scans, not configurable at runtime
- Site title and description are tokenized in `config.ts`, not hardcoded per environment
- The site is public — no auth gate sits in front of any route
- Misses under `/<repo>/docs/` are answered by Web Explorer's root `404.html` (composed by Web Portal), not by a Web Docs page
- One of three siblings in the Web layer: [Web Explorer](Web%20Explorer.md), Web Docs, [Web Portal](Web%20Portal.md) — each has its own container doc; client-side: [Analytics](Analytics.md)

## Key paths

| Path                                                                 | Purpose                                                                                  |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `apps/web-docs/`                                                     | VitePress config and theme                                                               |
| `docs/`                                                              | Markdown content (srcDir)                                                                |
| `apps/web-docs/.vitepress/dist/`                                     | Static build output (input to Web Portal's composition step)                             |
| `docs/.og/cli.mjs`                                                   | Operational graph CLI; its `check` runs before `vitepress build`                         |
| `scripts/ci/graph-json.mjs`                                          | Shared read-only graph adapter; builds the `graph.json` projection                       |
| `scripts/ci/check-diagram-text.mjs`                                  | Fails `web-docs:test` on a published Mermaid block without a Text version after it       |
| `apps/web-docs/.vitepress/utils/agent-index.ts`                      | Builds `agent-index.json` from the built pages, run by `buildEnd`                        |
| `apps/web-docs/.vitepress/utils/analytics.ts`                        | `docsCsp()`, the whole page policy, with the Google hosts only when the build has the ID |
| `apps/web-docs/.vitepress/theme/SiteFooter.vue`, `cookieSettings.ts` | The footer **Privacy** link and **Cookie settings** button                               |
