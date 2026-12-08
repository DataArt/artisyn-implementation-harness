---
id: 2096885c
type: Non-Functional Requirements
title: Agent Readiness
description: How crawlers and AI agents find, read and act on Web Explorer pages
tags: [nfr, agent readiness, seo, sitemap, llms.txt, robots.txt, webmcp, lighthouse, web-explorer]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
---

# Agent Readiness

Every Web Explorer page is readable without JavaScript and listed for crawlers and agents, and agents act on the site only through WebMCP tools.

## Scope

These targets govern Web Explorer pages at the project-site URL on GitHub Pages, and every crawler or AI agent that reads them. The site is public, so every path may be read. Pages marked `noindex` are left out of discovery files.

| Question                              | Answer                                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| Readable without JavaScript           | Yes. Every route is a pre-rendered `<route>/index.html` (NFR-18)                          |
| Paths allowed and off limits          | All paths may be read. `/comic/` is `noindex` and left out of discovery files (NFR-18)    |
| How agents find pages                 | `sitemap.xml` and `llms.txt` (NFR-18); `robots.txt` (NFR-AR1)                             |
| Titles, descriptions, structured data | Required on every indexable page (NFR-18)                                                 |
| Actions agents can take               | WebMCP tools registered by Web Explorer (NFR-AR2)                                         |
| How agent actions are limited         | Tools run in the visitor's browser and act only on public site content; no sign-in exists |

```mermaid
flowchart LR
    AGENT["Crawler or AI agent"]:::source
    ROBOTS["origin /robots.txt\n(NFR-AR1)"]:::fail
    SITEMAP["sitemap.xml"]:::pages
    LLMS["llms.txt"]:::pages
    PAGE["Pre-rendered page\nmetadata and JSON-LD"]:::pages
    TOOLS["WebMCP tools\n(NFR-AR2)"]:::gate

    AGENT --> ROBOTS
    AGENT --> SITEMAP --> PAGE
    AGENT --> LLMS --> PAGE
    PAGE --> TOOLS

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef fail fill:#FFE4E6,stroke:#E11D48,color:#881337
```

## Requirements

Carried target keeps its original ID and wording. It covers the interface's pre-rendered HTML, sitemap and `llms.txt` targets.

| ID     | Category        | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Priority | Verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NFR-18 | Discoverability | Every Web Explorer route is exported as its own pre-rendered `<route>/index.html` at a trailing-slash path URL, readable by a crawler without JavaScript (xyflow diagram views: a static placeholder at final size). Every indexable page carries a non-empty title and description, keywords, an absolute trailing-slash canonical URL under the project-site URL, `og:title`, `og:description`, `og:url`, `og:locale`, an absolute `og:image` whose file is published with numeric `og:image:width` and `og:image:height` and an `og:image:alt`, `twitter:card` = `summary_large_image` with `twitter:image:alt`, and exactly one schema.org JSON-LD block: `WebSite` + `SoftwareSourceCode` on the landing page, `WebPage` + `BreadcrumbList` on a page whose path has a registry page above it (the trail is Home, each registry ancestor, then the page, every breadcrumb a registry URL; today the Team Adoption Path topics under `/cookbook/team-adoption-path/`), `WebPage` elsewhere. Non-indexable pages (`/comic/`) carry robots `noindex` and are absent from `sitemap.xml`, `llms.txt` and the agent index. Redirect pages for moved paths carry robots `noindex, follow` and a canonical URL to the new path. `<site>/sitemap.xml` lists exactly the indexable pages, each with an ISO-8601 `<lastmod>`. `<site>/llms.txt` links every indexable page. **Target:** 100% of route-registry pages on every build; Lighthouse SEO score 100 on every indexable page | P1       | CI gate: `web-explorer:build` emits one `index.html` per route-registry entry; the metadata-completeness gate in `check-site.mjs`, run over every route-registry page plus `404.html`, fails the build on a missing or non-absolute tag, a missing `og:image` file, a `sitemap.xml` that does not list exactly the non-`noindex` pages or lacks a `<lastmod>`, `/comic/` without `noindex`, JSON-LD that does not parse or lacks the expected types or breadcrumbs, or an `llms.txt` that misses an indexable page, links `/comic/` or fails Lighthouse's format rules (an H1, a Markdown link, at least 50 characters). Lighthouse gate: `web-explorer:lighthouse` (Lighthouse 13.4.1, every route, run in `ci-web.yml`'s "E2E and Lighthouse (affected)" step) fails when an indexable page scores below 100 on SEO, any SEO audit fails (`is-crawlable` is exempt on `noindex` pages), any `agentic-browsing` audit fails, or no WebMCP tool is registered. It gates SEO and agent readiness, not performance. Operational evidence (manual, once, repo owner): a Google Search Console URL-prefix property for the project site, verified by the `google-site-verification` meta tag, reports `sitemap.xml` as read. |

Interface targets not covered by NFR-18, confirmed 2026-12-08.

| ID      | Target        | Value                                                     | Unit / conditions                                  | Source                                                                        |
| ------- | ------------- | --------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------- |
| NFR-AR1 | Crawl rules   | A valid `robots.txt` that states agent and crawler access | Origin root, reviewed when paths change            | [RFC 9309: Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309) |
| NFR-AR2 | Agent actions | Site actions exposed as WebMCP tools with clear schemas   | Only where agents act, each tool scoped and logged | [WebMCP](https://github.com/webmachinelearning/webmcp)                        |

## Verification

| ID      | Method                                                                                                       | Pass criteria                                            |
| ------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| NFR-AR1 | Fetch `robots.txt` at the site's origin and validate it                                                      | It returns 200 and parses under RFC 9309                 |
| NFR-AR2 | Lighthouse gate in `web-explorer:lighthouse` (no registered tool fails it); call each tool from a test agent | Each tool's schema works; each call is scoped and logged |

## Current evidence

| ID      | Evidence (checked 2026-12-08)                                                                                                                                                                            |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-AR1 | Not yet met. The origin's `robots.txt` returns 404. A project site cannot publish a file at the origin root                                                                                              |
| NFR-AR2 | Five tools in `apps/web-explorer/src/agent/definitions.ts`; four are read-only and `open_workflow` is not. Not yet met for logging: the tools run in the browser and the site has no server to log calls |
