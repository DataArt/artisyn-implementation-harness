---
id: 77376e1f
type: System Overview
title: System Overview
description: Purpose, containers, and data flow for the ADLC Discovery Tool platform
tags:
  [
    system-overview,
    containers,
    data-flow,
    hld,
    log-hub,
    harness-release-pipeline,
    agent-index,
    analytics,
    site-consent,
  ]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:37Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# System Overview

## Purpose

ADLC Discovery Tool is a static documentation site delivering an AI-first SDLC adoption programme. The site hosts discovery materials, workshop outputs, and design decisions, and is open-sourced via GitHub Pages.

## Containers

| Container                  | Responsibility                                                                                                                                                                                                                                                                                    | Stack                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Web Explorer               | Promotional multi-route site, pre-rendered to one static page per route at build time; exposes WebMCP tools to browser agents                                                                                                                                                                     | Next.js 16 (App Router, static export) · React 19 · Tailwind 4 · Motion                         |
| Web Docs                   | Static documentation site rendered from Markdown via VitePress; publishes `agent-index.json` for Web Explorer's tools                                                                                                                                                                             | VitePress 1.x · Vite                                                                            |
| Web Portal                 | Build-time composition of Web Explorer's and Web Docs's static builds into one deployable artifact tree — no application source, no runtime of its own                                                                                                                                            | Nx (`nx:run-commands`) · TypeScript                                                             |
| Discuss                    | Client-side comments widget on doc pages, backed by GitHub Discussions — no infra of our own                                                                                                                                                                                                      | giscus (external)                                                                               |
| Analytics                  | Consent-gated Google Tag Manager and GA4, loaded client-side only after the visitor accepts the consent banner, on both web containers — no infra of our own                                                                                                                                      | Google Tag Manager · GA4 (external) · `libs/site-consent`                                       |
| Implementation Harness E2E | Test harness validating the `implementation-harness` skill package and the repo's release tooling — deterministic unit/integration coverage plus live agent E2E runs                                                                                                                              | Vitest · Nx · TypeScript                                                                        |
| Log Hub                    | Dev tooling: opt-in, repo-managed local Log Hub server (Docker Compose) plus a local-scope Claude Code hook that uploads session telemetry; no presence in the deployed site                                                                                                                      | Docker Compose · TypeScript scripts run via `tsx` · Nx (`nx:run-commands`) · Claude Code plugin |
| Harness Release Pipeline   | CI tooling and the repo's only release lane: each PR stamps the harness version (`yarn harness:version`, checked by `version-gate`); on merge `deploy-harness.yml` builds and attests it, and after approval in the `release` environment tags and publishes it to its five distribution channels | GitHub Actions · Nx Release                                                                     |

Implementation Harness E2E is dev/CI tooling, not a runtime participant in the browser-facing request flow below — it tests the `implementation-harness` skill (source `skills/implementation-harness/`) against disposable fixture workspaces and has no presence in the deployed site. Its deterministic layers run inside the PR workflows `ci-web.yml` and `ci-harness.yml`; its agent E2E layer runs only from a developer's own environment. See `Containers/Implementation Harness E2E.md`.

Log Hub is dev tooling, not a runtime participant in the browser-facing request flow below — it runs only on a contributor's own machine, is opt-in, and never runs in CI runtime or the GitHub Pages build. It is not registered in `apps/web-portal`'s composed deploy tree. See `Containers/Log Hub.md`.

## System diagram

```mermaid
flowchart LR
    Dev(["👤 Developer"]):::client
    Browser(["🌐 Browser"]):::client

    GH["📦 GitHub Repo\nmain branch"]:::repo

    subgraph CI_BOX ["  GitHub Actions — Deploy web (every push to main; deploys when the site is affected)  "]
        EXP_BUILD["⚙️ web-explorer:build\nnext build + post-export + gates"]:::ci
        DOCS_BUILD["⚙️ web-docs:build"]:::ci
        PORTAL_BUILD["⚙️ web-portal:build\n(assemble + assert)"]:::ci
        UPLOAD["📤 upload-pages-artifact\napps/web-portal/dist\n(build job)"]:::ci
        CFGP["🛠️ configure-pages\n(deploy job)"]:::ci
        DEPLOY["🚀 deploy-pages\n(deploy job)"]:::ci
    end

    PAGES["🌍 GitHub Pages\n/<repo>/ → Web Explorer\n/<repo>/docs/ → Web Docs"]:::pages

    Dev -->|"git push"| GH
    GH -->|"triggers"| EXP_BUILD
    GH -->|"triggers"| DOCS_BUILD
    EXP_BUILD --> PORTAL_BUILD
    DOCS_BUILD --> PORTAL_BUILD
    PORTAL_BUILD --> UPLOAD --> CFGP --> DEPLOY
    DEPLOY --> PAGES
    Browser -->|"HTTPS"| PAGES
    classDef client fill:#DBEAFE,stroke:#93C5FD,color:#1E3A8A
    classDef repo   fill:#F1F5F9,stroke:#CBD5E1,color:#1E293B,font-weight:bold
    classDef ci     fill:#F1F5F9,stroke:#CBD5E1,color:#1E293B
    classDef pages  fill:#CFFAFE,stroke:#67E8F9,color:#0E7490

    style CI_BOX fill:#F8FAFC,stroke:#CBD5E1,color:#1E293B
```

::: details Text version

- Developer runs `git push` to the GitHub Repo, `main` branch.
- Deploy web in GitHub Actions runs on every push to `main` and deploys when the site is affected.
- The push triggers two builds: `web-explorer:build` (`next build`, post-export step and gates) and `web-docs:build`.
- Both builds feed `web-portal:build`, which assembles and asserts the site.
- The build job then runs `upload-pages-artifact` with `apps/web-portal/dist`.
- The deploy job runs `configure-pages`, then `deploy-pages`.
- `deploy-pages` publishes to GitHub Pages: `/<repo>/` serves Web Explorer and `/<repo>/docs/` serves Web Docs.
- The Browser reaches GitHub Pages over HTTPS.

:::

**Runtime data flow between containers.** In the browser, Web Explorer's WebMCP tools fetch Web Docs's agent index (`/<repo>/docs/agent-index.json`) by URL, same-origin, on their first call. Web Portal asserts that file's entry contract at build time. See [Web Explorer → Agent interface](Containers/Web%20Explorer.md#agent-interface). The Web Docs footer links Web Explorer's `/privacy/` page, and its **Cookie settings** falls back to it. After the visitor accepts, the browser loads Google Tag Manager and GA4 sends the visit to Google ([Analytics](Containers/Analytics.md)).

**Shared library.** Web Explorer and Web Docs both bundle `libs/site-consent` (`@artisyn-harness/site-consent`), a private Nx workspace library. It holds the consent banner, the stored choice, the Tag Manager loader and the Google host list that both page policies add. Each app ships its own copy, so neither reads a file the other serves for it. The containers share only the agent index contract, this library, the `/privacy/` link and the stored consent choice (one `localStorage` key on the shared origin). The library is a component of the Analytics container, not a container of its own.

_Not shown here: the comments runtime flow (`Containers/Discuss.md`); the consent-gated analytics flow from the browser to Google (`Containers/Analytics.md`); the dev-tooling telemetry flow (`Containers/Log Hub.md`); and the harness release lane — CI tooling, not a request-flow participant: `deploy-harness.yml` builds on push to `main`, separately from this Pages deploy, and after a reviewer approves ships the npm package, the Release ZIP and the tag the marketplace and `gh skill` pin, while skills.sh installs from the default branch (`Containers/Harness Release Pipeline.md`)._

## Design principles

- Region is deployment configuration — never hardcoded in source or documentation
- Content is pre-rendered to static files at build time — no request-time rendering, no database, no runtime compute we operate (excludes third-party client-side widgets that call external services directly from the browser, e.g. giscus and Google Tag Manager after consent; also excludes opt-in, contributor-machine-only dev tooling with no deployed-site presence, e.g. Implementation Harness E2E, Log Hub)
- The operational graph reaches the browser as static JSON built at build time: `graph.json` in Web Docs and the Operational Graph page's data in Web Explorer. No database file or WASM query engine ships

## Tooling

Binding workspace decisions that apply across all containers.

| Tool        | Version        | Pinned by                                 |
| ----------- | -------------- | ----------------------------------------- |
| Node.js     | 24             | `.nvmrc`                                  |
| Yarn        | 4.x            | `packageManager` in root `package.json`   |
| NX          | 23.x           | root `package.json` devDependencies       |
| Module mode | ESM            | `"type": "module"` in root `package.json` |
| ESLint      | v9 flat config | `eslint.config.js` at workspace root      |

TypeScript base: `tsconfig.base.json` — `module: ES2022`, `moduleResolution: bundler`. Each container extends this base and overrides for its own emit target.
