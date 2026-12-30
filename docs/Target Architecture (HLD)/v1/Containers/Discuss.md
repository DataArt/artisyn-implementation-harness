---
id: f84dc7bb
type: Container
title: Discuss Container
description: Design intent for the Discuss container — giscus-based comments widget with no infra of its own
tags: [discuss, giscus, github-discussions, hld]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:37Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Discuss Container

Client-side comments widget (giscus, GitHub Discussions-backed) embedded on VitePress documentation pages. No infrastructure or compute of our own — giscus and GitHub host and operate everything behind this integration.

## Baseline diagram

```mermaid
flowchart LR
    subgraph BROWSER ["🖥️ Reader's Browser"]
        ROUTE["🧭 VitePress router\n(route.path)"]:::route
        PAGE["📄 Layout.vue\n(#doc-after slot)"]:::page
        WIDGET["💬 GiscusComments.vue\n(script inject/teardown)"]:::widget
    end

    subgraph GITHUB ["🐙 GitHub (GITHUB_ORG/GITHUB_REPO — public)"]
        DISCUSSIONS["🗨️ Discussions\n(Web Comments category)"]:::discussions
        APP["🔌 giscus GitHub App"]:::app
    end

    GISCUS["☁️ giscus.app\n(client.js + backend)"]:::giscus

    ROUTE -->|"watch(route.path)"| WIDGET
    PAGE --> WIDGET
    WIDGET -->|"inject <script data-term=decoded-pathname>"| GISCUS
    GISCUS -->|"reads via App install (any visitor)\nwrites gated by viewer's own repo permission"| APP
    APP --> DISCUSSIONS

    classDef route fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef page fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef widget fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef giscus fill:#D97706,stroke:#B45309,color:#fff
    classDef app fill:#0E7490,stroke:#0c4a6e,color:#fff
    classDef discussions fill:#065F46,stroke:#064e3b,color:#fff
```

::: details Text version

- In the reader's browser, the VitePress router watches `route.path` and updates `GiscusComments.vue` on each page change.
- `Layout.vue` renders `GiscusComments.vue` in its `#doc-after` slot.
- `GiscusComments.vue` injects and tears down the giscus script, with `data-term` set to the decoded pathname. The script comes from giscus.app (`client.js` and backend).
- giscus.app works through the giscus GitHub App. Any visitor can read through the App install. Writes are gated by the viewer's own repo permission.
- The giscus GitHub App reaches Discussions, in the Web Comments category of the public repo `GITHUB_ORG/GITHUB_REPO`.

:::

## Responsibilities

- Embed a client-side comments widget on VitePress `doc`-layout pages, mapped one discussion per page
- Keep the widget in sync with VitePress's client-side (SPA) navigation
- No server, database, or compute operated by this platform — giscus and GitHub own the runtime and storage

## Technology

| Component         | Choice                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Widget            | giscus — client-side script embed (`giscus.app/client.js`), no npm dependency                                                                          |
| Data store        | GitHub Discussions on the repo configured via `GITHUB_ORG`/`GITHUB_REPO` (public repo)                                                                 |
| Access control    | Asymmetric: posting requires GitHub repository permission (verified); reading is open to anyone who can view the public repo's Discussions (see NFR-6) |
| Theme integration | `apps/web-docs/.vitepress/theme/` (Web Docs container) — no dedicated NX app                                                                           |

## Constraints

- No infrastructure, server, or database of our own — giscus and GitHub own runtime, storage and moderation; this platform performs no server-side moderation of comment content (NFR-6)
- Reading comments is unrestricted beyond the public repo's visibility — giscus.app's backend fetches via the App's own installation token, not the viewer's identity, so no narrower read gate exists or is achievable within this integration
- Posting requires GitHub repository permission on the repo configured via `GITHUB_ORG`/`GITHUB_REPO`, enforced entirely by the giscus GitHub App — this platform cannot grant, revoke or audit that permission itself (NFR-6)
- Widget lifecycle is confirmed client-side only: script inject/teardown runs in the browser on every VitePress route change; no build-time or server-side rendering of comment content
- giscus's own post-sign-in OAuth flow returns a session token as a `?giscus=<token>` URL query parameter, briefly visible in browser history before `client.js` strips it, then persisted in `localStorage`; exchangeable at the giscus API for the signer's GitHub user-to-server token within the giscus app's scope. This is giscus's own client-side implementation, outside this platform's control — see NFR-10 for what is and isn't mitigated on this platform's side (the token is never captured by this platform's own logging, and a VitePress CSP `<meta>` tag narrows the XSS vector that would otherwise let it be read from `localStorage`)

## Key paths

| Path                                                     | Purpose                                          |
| -------------------------------------------------------- | ------------------------------------------------ |
| `apps/web-docs/.vitepress/theme/GiscusComments.vue`      | Owns the giscus script inject/teardown lifecycle |
| `apps/web-docs/.vitepress/theme/Layout.vue`              | Injects the widget into the `#doc-after` slot    |
| `docs/System Architecture (LLD)/Discuss/00. Overview.md` | Implementation detail                            |
