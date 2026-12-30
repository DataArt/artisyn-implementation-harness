---
id: 2096885c
type: Non-Functional Requirements
title: Agent Readiness
description: How crawlers and AI agents find, read and act on Web Explorer pages
tags:
  [
    nfr,
    agent readiness,
    seo,
    sitemap,
    sitemap index,
    llms.txt,
    robots.txt,
    webmcp,
    lighthouse,
    web-explorer,
  ]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-document, at: 2026-12-30T19:18:06Z }
---

# Agent Readiness

Every Web Explorer page is readable without JavaScript and listed for crawlers and agents, and agents act on the site only through WebMCP tools. What the pages rank for (keywords, titles, off-site links) lives in [SEO Strategy](<SEO Strategy.md>). It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These targets govern Web Explorer pages at the project-site URL on GitHub Pages, and every crawler or AI agent that reads them. The site is public, so every path may be read. Pages marked `noindex` are left out of discovery files.

| Question                              | Answer                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Readable without JavaScript           | Yes. Every route is a pre-rendered `<route>/index.html` (NFR-18)                                                                                                                                                                                                                                                                                              |
| Paths allowed and off limits          | All paths may be read. `/comic/` is `noindex` and left out of discovery files (NFR-18)                                                                                                                                                                                                                                                                        |
| How agents find pages                 | `<site>/sitemap-index.xml`, written by Web Portal, lists Web Explorer's `<site>/sitemap.xml` and Web Docs' `<site>/docs/sitemap.xml`. Submit it in Google Search Console: a `robots.txt` line cannot point crawlers to it (see NFR-AR1 evidence). Web Explorer also publishes `llms.txt` (NFR-18). Target, not published today: `<site>/robots.txt` (NFR-AR1) |
| Titles, descriptions, structured data | Required on every indexable page (NFR-18)                                                                                                                                                                                                                                                                                                                     |
| Actions agents can take               | WebMCP tools registered by Web Explorer (NFR-AR2)                                                                                                                                                                                                                                                                                                             |
| How agent actions are limited         | Tools run in the visitor's browser and act only on public site content (NFR-AR2). No sign-in exists, and no server logs tool calls                                                                                                                                                                                                                            |

```mermaid
flowchart LR
    AGENT["Crawler or AI agent"]:::source
    ROBOTS["site path /robots.txt\ntarget, not published\n(NFR-AR1)"]:::target
    INDEX["sitemap-index.xml\n(Web Portal)"]:::pages
    SITEMAP["sitemap.xml"]:::pages
    DOCSMAP["docs/sitemap.xml"]:::pages
    LLMS["llms.txt"]:::pages
    PAGE["Pre-rendered page\nmetadata and JSON-LD"]:::pages
    TOOLS["WebMCP tools\n(NFR-AR2)"]:::gate

    AGENT -.-> ROBOTS
    AGENT --> INDEX --> SITEMAP --> PAGE
    INDEX --> DOCSMAP --> PAGE
    AGENT --> LLMS --> PAGE
    PAGE --> TOOLS

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef target fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
```

::: details Text version

- A crawler or AI agent has three entry points: `/robots.txt`, `sitemap-index.xml` and `llms.txt`.
- `/robots.txt` at the site path is a target, not published (NFR-AR1).
- `sitemap-index.xml` (Web Portal) leads to `sitemap.xml` and `docs/sitemap.xml`. Both lead to the pre-rendered pages.
- `llms.txt` also leads to the pre-rendered pages.
- Each pre-rendered page has metadata and JSON-LD, and leads to the WebMCP tools (NFR-AR2).

:::

## Requirements

Carried target keeps its original ID and wording. It covers the interface's pre-rendered HTML, sitemap and `llms.txt` targets.

| ID     | Category        | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Priority | Verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-18 | Discoverability | Every Web Explorer route is exported as its own pre-rendered `<route>/index.html` at a trailing-slash path URL, readable by a crawler without JavaScript (React Flow diagram views: a static placeholder at final size, followed by the diagram's Text version in the same HTML). Every indexable page carries a non-empty title and description, keywords, an absolute trailing-slash canonical URL under the project-site URL, `og:title`, `og:description`, `og:url`, `og:locale`, an absolute `og:image` whose file is published with numeric `og:image:width` and `og:image:height` and an `og:image:alt`, `twitter:card` = `summary_large_image` with `twitter:image:alt`, and exactly one schema.org JSON-LD block: `WebSite` + `SoftwareSourceCode` on the landing page, `BlogPosting` + `BreadcrumbList` on a blog post (headline, datePublished, dateModified, author, image, url, and isBasedOn the full article's URL), `WebPage` + `BreadcrumbList` on a page whose path has a registry page above it (the trail is Home, each registry ancestor, then the page, every breadcrumb a registry URL; today the Team Adoption Path topics, the written Onboarding step, and the pages under `/harness/`), `WebPage` + a Home › page `BreadcrumbList` on a page in a section with no hub page (today `/concepts/*`), `WebPage` elsewhere. Non-indexable pages (`/comic/`, the Onboarding hub and unwritten steps, the comparison stubs, the two concept placeholders) carry robots `noindex` and are absent from `sitemap.xml`, `llms.txt` and the agent index. Retired paths have no exported page and serve the site's `404.html`; no path redirects. `<site>/sitemap.xml` lists exactly the indexable pages, each with an ISO-8601 `<lastmod>`. `<site>/llms.txt` links every indexable page. **Target:** 100% of route-registry pages on every build; Lighthouse SEO score 100 on every indexable page | P1       | CI gate: `web-explorer:build` emits one `index.html` per route-registry entry; the metadata-completeness gate in `check-site.mjs`, run over every route-registry page plus `404.html`, fails the build on a missing or non-absolute tag, a missing `og:image` file, a `sitemap.xml` that does not list exactly the non-`noindex` pages or lacks a `<lastmod>`, `/comic/` without `noindex`, JSON-LD that does not parse or lacks the expected types or breadcrumbs (the expected trail is worked out independently of the post-export step), a `BlogPosting` without headline, datePublished, author, image, url or isBasedOn, or an `llms.txt` that misses an indexable page, links `/comic/` or fails Lighthouse's format rules (an H1, a Markdown link, at least 50 characters). Lighthouse gate: `web-explorer:lighthouse` (Lighthouse 13.4.1, every route, run in `ci-web.yml`'s "E2E and Lighthouse (affected)" step) fails when an indexable page scores below 100 on SEO, any SEO, accessibility or `agentic-browsing` audit fails or errors (`is-crawlable` is exempt on `noindex` pages), or no WebMCP tool is registered. It gates SEO, accessibility and agent readiness. It checks performance only when `--min-performance` is given. Operational evidence (manual, once, repo owner): a Google Search Console URL-prefix property for the project site, verified by the `google-site-verification` meta tag, reports `sitemap.xml` as read. |

Interface targets not covered by NFR-18, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md).

| ID      | Target        | Value                                                     | Unit / conditions                                                                                                       | Source                                                                        |
| ------- | ------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| NFR-AR1 | Crawl rules   | A valid `robots.txt` that states agent and crawler access | Served at the site path (`<site>/robots.txt`), reviewed when paths change                                               | [RFC 9309: Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309) |
| NFR-AR2 | Agent actions | Site actions exposed as WebMCP tools with clear schemas   | Only where agents act. Each tool is scoped client-side to public site content. Calls are not logged: there is no server | [WebMCP](https://github.com/webmachinelearning/webmcp)                        |

NFR-AR1 and NFR-AR2 restated 2026-12-08 (GH-28 review) to what a static GitHub Pages project site can serve.

## Verification

| ID      | Method                                                                                                       | Pass criteria                                                                             |
| ------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| NFR-AR1 | Fetch `<site>/robots.txt` and validate it                                                                    | It returns 200 and parses under RFC 9309                                                  |
| NFR-AR2 | Lighthouse gate in `web-explorer:lighthouse` (no registered tool fails it); call each tool from a test agent | Each tool's schema works. Each call reads public site content or opens a page on the site |

## Current evidence

| ID      | Evidence                                                                                                                                                                                                                                                                                                                                            |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-18  | Met (checked 2026-12-30): `check-site.mjs` reports metadata complete on 48 routes, and `sitemap.xml` and `llms.txt` list the 33 indexable URLs; `web-explorer:lighthouse` passes SEO, accessibility and agentic browsing on all 48 routes. The Knowledge Flow and Team Adoption Path hub Text versions are in the exported HTML with JavaScript off |
| NFR-AR1 | Not yet met (checked 2026-12-08). The build publishes no `robots.txt`, and `<site>/robots.txt` returns 404. Crawlers that follow RFC 9309 read only the origin root, which a project site cannot serve                                                                                                                                              |
| NFR-AR2 | Met (checked 2026-12-08): five tools in `apps/web-explorer/src/agent/definitions.ts` run in the visitor's browser. Four are read-only. `open_workflow` opens a docs article on the site                                                                                                                                                             |
