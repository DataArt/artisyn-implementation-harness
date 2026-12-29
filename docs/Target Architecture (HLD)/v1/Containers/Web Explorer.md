---
id: 3a7c9e1d
type: Container
title: Web Explorer Container
description: 'Design intent for the Web Explorer container: the promotional multi-route site, a Next.js App Router static export with one pre-rendered page per route, per-page CSP and SEO metadata, and an agent interface of WebMCP tools, llms.txt and agent indexes, and the consent banner and /privacy/ page of the Analytics container'
tags:
  [
    web-explorer,
    nextjs,
    static-export,
    csp,
    seo,
    webmcp,
    llms-txt,
    agent-index,
    lighthouse,
    consent,
    privacy,
    hld,
  ]
generated: { by: process:okf-migration, at: 2026-11-09T02:09:56Z }
updated: { by: process:docs-writer, at: 2026-12-29T20:14:00Z }
---

# Web Explorer Container

Promotional multi-route site at `apps/web-explorer`: a Next.js 16.4 App Router app exported to static files, one `<route>/index.html` per route at a trailing-slash path URL. It has 40 routes and the root `404.html`. The routes are `/`, `/get-started/`, `/comic/`, `/privacy/` and three sections:

| Section    | Routes                                                                                                                                                                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Onboarding | `/onboarding/` plus 6 step pages                                                                                                                                                                                                                                                 |
| Harness    | `/harness/`, What is a harness `/harness/what-is-an-ai-agent-harness/`, the agentic stack `/harness/stack/`, the AI-native SDLC `/harness/sdlc/`, Ground to cloud `/harness/cloud-agents/` plus 6 comparison pages                                                               |
| Cookbook   | `/cookbook/context-topology/`, `/cookbook/team-adoption-path/` plus 10 topic pages, `/cookbook/knowledge-flow/`, `/cookbook/operational-graph/`, `/cookbook/agents/`, and the case studies `/cookbook/case/dogfood/`, `/cookbook/case/migration/` and `/cookbook/case/adoption/` |

Route paths mirror the header's Onboarding, Cookbook and Harness menus. All routes are indexable except `/comic/`, the Onboarding hub, the Onboarding steps without a written guide and the 6 comparison pages. One Onboarding step, the Solution Design Protocol, has a written guide; the other five and the comparison pages are stubs. `404.html` is `noindex`. Each of the 15 pre-Cookbook paths (`/inside-the-loop/` and its 10 topics, `/docs-flow/`, `/agents/`, `/dogfood/`, `/migration-case/`) is a `noindex, follow` redirect page to its new path, so published links keep working. The retired comparison paths `/harness/vs/pi/` and `/harness/vs/glean/` redirect the same way to `/harness/stack/`. Implementation: [LLD Overview](<../../../System Architecture (LLD)/Web Explorer/00. Overview.md>).

```mermaid
flowchart LR
    SRC["⚛️ src/app · src/views\nroute registry · src/agent"]:::source
    LIB["🍪 libs/site-consent\nbundled · ./csp host list"]:::lib
    BUILD["🔨 web-explorer:build\nnext build → post-export step\n→ site gate → gzip budget"]:::build
    OUT["📦 out/\npages · 404.html · sitemap.xml\nllms.txt · agent-index.json"]:::dist
    PORTAL["🧱 Web Portal\nassembles + deploys"]:::portal
    AGENT(["🤖 Browser agent"]):::client
    DIDX["📦 /docs/agent-index.json\n(Web Docs)"]:::dist

    SRC --> BUILD --> OUT --> PORTAL
    LIB --> BUILD
    AGENT -->|"WebMCP tool call"| OUT
    OUT -.->|"tools fetch at runtime"| DIDX

    classDef source fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef build  fill:#D97706,stroke:#B45309,color:#fff
    classDef dist   fill:#065F46,stroke:#064e3b,color:#fff
    classDef portal fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef client fill:#DBEAFE,stroke:#93C5FD,color:#1E3A8A
    classDef lib    fill:#8E44AD,stroke:#6C3483,color:#fff
```

Any gate failure stops `web-explorer:build`, so Web Portal never assembles or deploys an unchecked site. Build and gates: [LLD 01](<../../../System Architecture (LLD)/Web Explorer/01. Build and Gates.md>).

## Responsibilities

- Pre-render every page with Server Components; `'use client'` only for state, effects, handlers, browser APIs or `motion`. Route with App Router file routes; redirect legacy `#/<path>` links on `/` only; old pre-Cookbook paths answer with redirect pages.
- Generate per-page metadata, `sitemap.xml` (git `lastmod`), `llms.txt` and schema.org JSON-LD from the route registry (NFR-18).
- Give every exported page its own hashed meta Content Security Policy (NFR-16). It adds the Google Tag Manager and GA4 hosts only when the build has `NEXT_PUBLIC_GTM_ID`.
- Start the consent banner of the [Analytics](Analytics.md) container on every page when the build has the ID. The footer then shows **Privacy** and **Cookie settings**.
- Render `/privacy/`, the site's one privacy page, for both apps: what is measured, the cookies and storage, **Withdraw consent**, and the DataArt Privacy Policy. Built without the ID, it says the site sets no analytics cookies.
- Register five WebMCP tools for browser agents and publish `agent-index.json`; document them on `/cookbook/agents/`.
- Render the Operational Graph page with a read-only view of this repo's operational graph and a replay of its CLI.
- Render the Dogfood page: the delivery loop, a worked release, the 4.x release log and repo counts, fully server-rendered.
- Render the Migration case page: the measured record of the Vite → Next.js migration, server-rendered except for one client component, the lifecycle explorer.
- Render the Onboarding section: a hub and six ordered step pages. A step page stays `noindex` until its guide is written.
- Render the Harness section: its concepts and a visual feature overview of the harness in ten feature groups, each with its own diagram, and one comparison page per engineering harness. Its What is a harness page defines an AI agent harness for search. It covers harness vs agent vs model, the seven parts of an engineering harness, examples and the open-source install. Its agentic stack page places each compared tool on one of four shelves: engineering harness, coding agent, model access, model. A comparison page stays `noindex` while it is a stub. A comparison cites the other tool's own docs and the date it was checked.
- Render the Adoption case page: an enterprise team's stage-by-stage adoption of the harness, from published results and team telemetry, fully server-rendered.
- Keep the first-load JavaScript and CSS of `/` within a gzip budget (NFR-19).

## Agent interface

Browser agents call five WebMCP tools — `search_documentation`, `get_page`, `get_install_instructions`, `open_workflow` (the only one that acts: it navigates to a Web Docs lifecycle article) and `get_harness_capabilities`. Every page registers them once on the browser's native `modelContext`. Tool code and both agent indexes load on the first call; the site index is required, the Web Docs index is optional. Contracts and loading: [LLD 02](<../../../System Architecture (LLD)/Web Explorer/02. Agent Interface.md>).

## Technology

| Component  | Choice                                                                         |
| ---------- | ------------------------------------------------------------------------------ |
| Framework  | Next.js `~16.4.6` (App Router, `output: 'export'`, Turbopack), React 19        |
| Styling    | Tailwind CSS 4, vendored Inter and DM Sans via `next/font/local`, Motion       |
| Agent API  | Browser-native WebMCP, no SDK                                                  |
| Build-time | `parse5` for the post-export step and gates                                    |
| Checks     | Playwright + axe-core (`e2e`), Lighthouse 13.4.1 (`lighthouse`), Chromium only |

## Boundary contracts

| Kind      | Contract                                                                                                                                                                                                                                                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input     | App source, route registry, vendored fonts, the harness version from `skills/implementation-harness/package.json`                                                                                                                                                                                                                                          |
| Input     | Operational graph data for the Operational Graph page, generated at build time by the cached `graph-data` target through the shared adapter `scripts/ci/graph-json.mjs` from `docs/` Markdown, `docs/.og/edges.tsv`, `docs/.ogignore` and `og.config.json`; never committed. An implicit dependency on `docs` makes a docs-only change affect Web Explorer |
| Input     | Build variables `NEXT_PUBLIC_REPO_URL`, `NEXT_PUBLIC_DOCS_URL`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_GTM_ID`, `WEBMCP_ORIGIN_TRIAL_TOKEN`; each invalidates the Nx cache                                                                                                                                                                   |
| Input     | `@artisyn-harness/site-consent`, a workspace library bundled into the build as its own dynamic-import chunk; `/` does not reference it for first load. The post-export step and the site gate read its `./csp` host list ([Analytics](Analytics.md))                                                                                                       |
| Input     | At runtime, Web Docs's `/docs/agent-index.json` (optional)                                                                                                                                                                                                                                                                                                 |
| Output    | `/privacy/`, linked by the Web Docs footer and its **Cookie settings** fallback                                                                                                                                                                                                                                                                            |
| Output    | `out/` for Web Portal: pages, `404.html`, `sitemap.xml`, `llms.txt`, `agent-index.json` (entries `{ path, url, title, description, headings, text }`, shared with Web Docs), `.nojekyll`, `_next/`                                                                                                                                                         |
| Guarantee | No raw `<script>` or `dangerouslySetInnerHTML` in source (NFR-7); `build` fails on any metadata, security-policy, structured-data, agent-index or budget gate                                                                                                                                                                                              |
| Guarantee | `e2e` fails the PR on CSP violations, hydration errors, broken routing, WebMCP regressions and WCAG regressions beyond the baseline (NFR-A17); `lighthouse` fails it below SEO 100 or on a failed agentic-browsing audit                                                                                                                                   |

## Constraints

- Static output only: no rewrites, response headers, middleware or server actions; GitHub Pages limits apply (NFR-17)
- The base path is a literal in `src/site.ts`, as Web Docs's `base` is in its config; the privacy URL and the GA cookie path derive from it
- `build`, `e2e`, `lighthouse` and `preview` run the `dev` configuration by default, which loads `.env.dev` when it exists; `ci` loads no file. `NEXT_PUBLIC_GTM_ID` belongs in `.env.dev` only, never in `.env`, `.env.local` or `.env.production*`
- `preview`, `e2e` and `lighthouse` never modify `out/`; local copies are re-signed and carry no origin-trial meta
- Builds send no telemetry (`NEXT_TELEMETRY_DISABLED=1`); one root Yarn workspace and lockfile
- Siblings in the Web layer: [Web Docs](Web%20Docs.md), [Web Portal](Web%20Portal.md); client-side: [Analytics](Analytics.md)
