---
id: d2d1c7e4
type: Implementation Plan
title: DEV-20261229-JM01 Web Explorer Navigation Restructure — Plan
description: How the Web Explorer header, sections, routes and shared components are restructured
tags: [web-explorer, navigation, routes, refactor, seo]
generated: { by: process:dev-plan, at: 2026-12-29T23:10:00Z }
updated: { by: process:dev-plan, at: 2026-12-29T23:10:00Z }
---

# DEV-20261229-JM01: Web Explorer Navigation Restructure — Plan

| Field   | Value                                    |
| ------- | ---------------------------------------- |
| Ticket  | DEV-20261229-JM01                        |
| Intent  | [0-intent.md](0-intent.md)               |
| Branch  | `feat/dev-20261229-jm01-nav-restructure` |
| Created | 2026-12-29                               |

## Solution

All work stays in the **Web Explorer** container (`apps/web-explorer/`). First, a guard test and a refactor move every piece that more than one page uses out of a page's view folder. React parts go to `src/components/`, chart SVG parts to `src/charts/shared/`, and plain helpers to `src/format.ts`. The pages then move to sections that match the developer's definitions. Views move to `views/concepts/` and `views/harness/`; routes move to `/concepts/...`, `/harness/...` and `/agents/`. The route registry (`src/routes.ts`) and `ROUTE_PATHS` (`src/paths.ts`) stay the single place a path or title is written. So most in-page links follow automatically. All redirects are retired: the `Moved` stub pages, the `MOVED` map, the retired `vs` slugs and the old `#/` hash redirect. Old URLs then fall to the existing `404.html`. Next.js `redirects` are not used because `output: 'export'` does not support them. A Concepts hub is a new page, and four new concept articles are written for it (Harness Engineering; Prompt vs Context vs Harness Engineering; Context Topology; Human Ownership). One `CONCEPTS` list in `src/paths.ts` drives the Concepts menu and the hub, so each new page appears in both by adding one entry. The Blog gets a small posts module (`src/data/blog.ts`) that drives a Blog dropdown, a hub and one page per post. Its first post is a short summary of the developer's Medium article "Rethinking the Unit of Work in the Age of AI", with a link to the full article. The header is rebuilt in the agreed order, with Get Started as the one filled button, then Docs, then GitHub at the far right.

```mermaid
flowchart LR
    REG["routes.ts + paths.ts<br/>single source of paths and titles"]:::changed
    HDR["Header<br/>Concepts · Harness · Cookbook · Onboarding · Blog (all menus)<br/>Get Started · Docs · GitHub"]:::changed

    subgraph PAGES["app/ routes"]
        CON["/concepts/<br/>hub + 4 moved + 4 new pages"]:::changed
        HAR["/harness/<br/>hub · operational-graph<br/>knowledge-flow · vs/*"]:::changed
        COOK["/cookbook/<br/>context-topology<br/>team-adoption-path · case/*"]:::existing
        BLOG["/blog/<br/>hub + first post"]:::changed
        AG["/agents/<br/>footer link"]:::changed
    end

    subgraph SHARED["Shared, imported by pages"]
        COMP["src/components/<br/>Rings · CopyCommand<br/>TerminalScenarios · AdoptionJourney<br/>ExtLink · article.css"]:::changed
        CH["src/charts/shared/<br/>PersonIcon · RobotIcon · ..."]:::changed
        FMT["src/format.ts · src/data/<br/>helpers and case figures"]:::changed
    end

    OLD["Old URLs<br/>/harness/stack/ · /dogfood/ · #/..."]:::retired --> NF["404.html"]:::existing

    REG --> HDR
    REG --> PAGES
    PAGES --> SHARED

    classDef changed fill:#D1FAE5,stroke:#059669,color:#064E3B
    classDef existing fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef retired fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    style PAGES fill:#F8FAFC,stroke:#64748B,color:#334155
    style SHARED fill:#F8FAFC,stroke:#64748B,color:#334155
```

Green: new or changed. Blue: unchanged. Red: retired.

Decisions:

- Moved pages keep their current titles and H1s. Retitling and content rework are out of scope, so each page's title still matches its content. The concept slugs are final now.
- The new concept pages take the generic queries from the pages that hold them today, so no two pages share one (NFR-SEO1):
  - The Harness Engineering page takes "harness engineering"; the Harness hub is retitled to start with "AI agent harness features".
  - The three-way comparison takes "context engineering vs prompt engineering"; `/cookbook/team-adoption-path/context/` is retitled to match its body.
  - The Context Topology concept takes "context topology". `/cookbook/context-topology/` moves to the applied query "context topology example" with the title "Context topology in practice: ...". It stays the page the Medium article links to, and it links to the concept page.
  - Human Ownership takes "human-in-the-loop software development", which no page holds today.
- Concept articles stay vendor-neutral. They cite public sources and keep Implementation Harness to the closing links that the page drafts name (the Harness hub; for Human Ownership, also the sign-off and guarded-command docs). Each source URL is opened and checked while writing; none is cited from memory.
- The page drafts agreed in chat on 2026-12-29 ("New pages", pasted again by the developer at Plan sign-off) are the spec for the hub and the four new pages: queries, definitions, outlines and links. Concept copy comes from those drafts and from the developer's own articles where they define the term (the context topology and Unit of Work articles). The developer reviews the copy at the Implement sign-off.
- The migration case figures (`TIME`, `FINDINGS_BY_STAGE`, `LIFECYCLES`) move to `src/data/migration-case.ts`. Both the case study and the Harness hub read them, and the rule forbids importing them from a view folder.
- Chart pieces are merged only where the copies are identical or differ only by values that can become props. Copies with different geometry stay; Implementation Notes list them.
- The "For AI agents" page moves from `/cookbook/agents/` back to `/agents/`. It is not a recipe, and `/agents/` is free once its stub goes.
- The blog post is a summary of about 250 words written for this site, plus the cover image (copied into `public/images/blog/`), a key quote and links. The full text stays on Medium, so the two pages don't compete as duplicates. The post page is the canonical URL for the summary.
- The legacy `#/` hash redirect counts as an old redirect, so it is retired with the rest (Step 5). Say no at sign-off to keep it.

## Acceptance Criteria

- [ ] `AC-1` — The header in the exported `out/index.html` shows, in order: How It Works, Capabilities, Concepts ▾, Harness ▾, Cookbook ▾, Onboarding ▾, Blog ▾. On the right come Get Started (styled as a button), Docs ↗, then GitHub ↗ as the last element. Checked by `e2e/header-menu.spec.ts`.
- [ ] `AC-2` — The Concepts menu lists the hub, the four moved concept pages (`/concepts/what-is-an-ai-agent-harness/`, `/concepts/ai-harness-vs-agent-vs-framework/`, `/concepts/adlc/`, `/concepts/ai-software-factory/`) and the four new ones (`/concepts/harness-engineering/`, `/concepts/prompt-vs-context-vs-harness-engineering/`, `/concepts/context-topology/`, `/concepts/human-ownership/`). Each link opens a page with one H1; moved pages keep their current H1.
- [ ] `AC-3` — The Harness menu lists Feature overview, Operational Graph (`/harness/operational-graph/`), Knowledge Flow (`/harness/knowledge-flow/`) and the six comparisons under "vs". It lists no concept page.
- [ ] `AC-4` — The Cookbook menu lists Context Topology and the four case studies (Dogfood, Migration, Adoption Greenfield, Adoption Brownfield), and nothing else.
- [ ] `AC-5` — `/agents/` serves the For AI agents page and is linked from the footer. No header menu links to it.
- [ ] `AC-6` — `/concepts/` is an indexed hub linking all four concept pages. Its primary keyword is "agentic engineering concepts", which no other page owns, and its `routes.ts` title starts with it (NFR-SEO1/2). `/blog/` is an indexed hub listing posts newest first, with the primary keyword "AI engineering blog".
- [ ] `AC-7` — No redirect remains. `src/components/Moved.tsx`, the `MOVED` map, `RETIRED_ALTERNATIVES`, `public/legacy-hash-redirect.js` and its post-export injection are gone. The export has no `index.html` for any old path (`/harness/stack/`, `/harness/sdlc/`, `/harness/cloud-agents/`, `/harness/what-is-an-ai-agent-harness/`, `/cookbook/operational-graph/`, `/cookbook/knowledge-flow/`, `/cookbook/agents/`, `/dogfood/`, `/docs-flow/`, `/migration-case/`, `/inside-the-loop/`, `/inside-the-loop/<slug>/` for each of the ten Team Adoption Path slugs, `/harness/vs/pi/`, `/harness/vs/glean/`). Requesting one serves the 404 page.
- [ ] `AC-8` — No file under `src/views/<section>/<page>/` imports a module from another page's folder. Checked by a new node test that scans imports, CSS included, and passes. `Rings`, `CopyCommand`, `TerminalScenarios`, `AdoptionJourney`, `ExtLink`, the migration helpers and the shared article stylesheet are imported from `src/components/`, `src/format.ts` or `src/data/`. One stated exception: a file at section level (`views/<section>/<file>`, for example `views/concepts/concepts.css`) may be shared by that section's own pages.
- [ ] `AC-9` — Identical chart pieces (`PersonIcon`, `RobotIcon` and the others found equal) are defined once, in `src/charts/shared/`, and imported by every chart that used a copy.
- [ ] `AC-10` — `sitemap.xml`, `llms.txt`, `agent-index.json` and the WebMCP tools list only current paths. `check-site.mjs` passes.
- [ ] `AC-11` — `yarn nx run web-explorer:typecheck`, `:lint`, `:test`, `:build` and `:e2e` all pass. The e2e run includes the WCAG baseline with updated route keys and no new violations.
- [ ] `AC-12` — Out of scope stays out: there is no RSS feed, and no title or H1 changes on moved pages beyond those listed under Decisions.
- [ ] `AC-15` — Each new concept page opens with a one- or two-sentence definition in its first paragraph. It has one H1, cites at least two public sources with working links, names Implementation Harness only in its closing links (see Decisions), and has a `routes.ts` title that starts with its primary keyword. The comparison page has a table comparing the three disciplines. The Context Topology page links to `/cookbook/context-topology/`, and that page links back. The Harness Engineering page links to the What is an AI agent harness page. Human Ownership links to the Web Docs pages on lifecycle sign-offs (`Engineering Guide/Lifecycles/01 Dev Lifecycle`) and guarded commands (`Engineering Guide/01 Conventions`).
- [ ] `AC-17` — The Concepts hub is a glossary: each concept shows its one-sentence definition and a link, grouped as Terms (what is an AI agent harness, harness engineering, context topology, AI software factory, ADLC), Comparisons (the two "vs" pages) and Practice (human ownership).
- [ ] `AC-16` — No two indexed pages share a primary keyword after the retitles. The Harness hub title starts with "AI agent harness features", the adoption-path context topic no longer claims "context engineering vs prompt engineering", and the cookbook Context Topology title is the applied one ("context topology example").
- [ ] `AC-13` — The Blog menu lists the hub ("All posts", exact) and the first post. `/blog/rethinking-the-unit-of-work-in-the-age-of-ai/` shows one H1 with the article title, the date 28 December 2026, the cover image with alt text, a summary of about 250 words, and one key quote. It links "Read the full article on Medium" to the article URL, plus "Discuss on LinkedIn" to `https://lnkd.in/p/ep_wZC3V`. It also links to `/concepts/` and `/harness/`. The page has `BlogPosting` structured data (headline, datePublished, author, image, url, isBasedOn the Medium URL), and `check-site` validates it.
- [ ] `AC-14` — Posts are data: adding an entry to `src/data/blog.ts` adds its menu item, hub card, page, sitemap entry and structured data, with no other file edited.

## Steps

### Step 1 — Tests: header, sections, routes, no redirects, no cross-page imports

**Changes:**

- `apps/web-explorer/e2e/routes.ts`: the new route list (concepts hub and pages, harness feature pages, `/agents/`, `/blog/`, the first post), and a new `RETIRED_PATHS` list that includes ``...TEAM_ADOPTION_PATH_SLUGS.map((s) => `/inside-the-loop/${s}/`)``. `MOVED_ROUTES` and `RETIRED_ALTERNATIVE_SLUGS` are removed. Covers AC-6, AC-7.
- `apps/web-explorer/e2e/header-menu.spec.ts`: rewritten for the new order and the five disclosures (Concepts, Harness, Cookbook, Onboarding, Blog). It checks the entries of each menu, Get Started as a button, and GitHub as the last header element. The `aria-expanded` and Escape-closes checks, today Cookbook-only, run for every menu: Concepts, Harness, Cookbook, Onboarding and Blog (NFR-A5). Covers AC-1 to AC-5 and the menu part of AC-13.
- `apps/web-explorer/e2e/concepts.spec.ts` (new): each of the eight concept pages has one H1, a first paragraph and a link to `/harness/`. The hub shows the three groups with a definition per entry (AC-17). The comparison page has a table. Context Topology links to the cookbook page and back. Covers AC-15.
- `apps/web-explorer/e2e/blog.spec.ts` (new): the hub lists the post; the post page has its H1, date, cover alt text, the Medium link and the links to `/concepts/` and `/harness/`. Covers AC-13.
- `apps/web-explorer/scripts/post-export.test.mjs`: a case that a blog post entry gets `BlogPosting` JSON-LD. Covers AC-13, AC-14.
- `apps/web-explorer/e2e/harness.spec.ts` (lines 26, 76: `/harness/sdlc/`, `/harness/cloud-agents/`) and `e2e/webmcp.spec.ts` (line 155: `/cookbook/agents/`): pointed at `/concepts/adlc/`, `/concepts/ai-software-factory/` and `/agents/`.
- `apps/web-explorer/e2e/moved.spec.ts` becomes `retired.spec.ts`. Each retired path has no exported `index.html` and serves the 404 page. Covers AC-7.
- `apps/web-explorer/e2e/legacy-hash.spec.ts`: deleted. A plain `#how-it-works` anchor case moves to `navigation.spec.ts`, which already checks the anchors.
- `apps/web-explorer/scripts/check-imports.test.mjs` (new, node:test, picked up by the `test` target glob `scripts/*.test.mjs`). It scans `src/views/**` for relative imports, CSS included, that resolve into another page's folder. Covers AC-8.
- Type: e2e (Playwright, existing `pages-emulation` fixture) and unit (node:test).

**Verification:**

> Run: `yarn nx run web-explorer:test`
> Expected: `check-imports.test.mjs` fails and lists the known cross-page imports (`Rings`, `CopyCommand`, `TerminalScenarios`, `Scenario`, `AdoptionJourney`, `Stage`, the migration `data`/`parts`, `migration-case.css`, `stack.css`). The other node tests pass.
>
> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e --grep "main navigation|Concepts|Harness lists|Cookbook|retired"`
> Expected: the new cases fail because the routes and menus don't exist yet. Cases that are unchanged still pass.

### Step 2 — Refactor: shared React parts, helpers, data and styles out of view folders

Depends on Step 1. No visible change.

**Changes:**

- `src/components/Rings.tsx` (+ `rings.css`): from `views/alternatives/stack/AgenticStack.tsx` and its `as-rings*` rules in `stack.css`.
- `src/components/CopyCommand.tsx`, `src/components/TerminalScenarios.tsx` (exports type `Scenario`): from `views/landing/`. `views/landing/scenarios.ts` imports the type from there.
- `src/components/AdoptionJourney.tsx` (exports type `Stage`): from `views/cookbook/case/adoption/`.
- `src/components/ExtLink.tsx`: one copy replacing the two in `CloudAgents.tsx` and `SdlcExplorer.tsx` (merged only if they match).
- `src/components/article.css`: the `mc-*` article stylesheet, now `views/cookbook/case/migration/migration-case.css`, which seven pages in three sections import. Class names stay unchanged.
- `src/format.ts`: `minutes`, `pct`, `sum` and `dollars` from `views/cookbook/case/migration/parts.tsx`. `Legend` and `DataTable` stay in `parts.tsx`, which only the migration case uses.
- `src/data/migration-case.ts`: from `views/cookbook/case/migration/data.ts`.
- Every importer updated. Each concept page keeps its own `stack.css` import until Step 4 moves them into one section folder.

**Verification:**

> Run: `yarn nx run web-explorer:typecheck && yarn nx run web-explorer:lint && yarn nx run web-explorer:test`
> Expected: all pass, except that `check-imports` still lists the `stack.css` imports between concept pages, which Step 4 resolves.
>
> Run: `yarn nx run web-explorer:build`
> Expected: the build and `check-site` pass. The bundle budget passes.

### Step 3 — Refactor: shared chart pieces

Depends on Step 1. No visible change.

**Changes:**

- `src/charts/shared/icons.tsx`: `PersonIcon` and `RobotIcon`. Further files in `src/charts/shared/` for the other pieces found identical or props-only (`Node`, `Diag`, `Arrow`, `Box`, `DownArrow`) across `ReviewChain`, `OnboardingCompare`, `OnboardingChannels`, `XrayAnatomy`, `HarnessExplorer` and `LoopDiagram`.
- Each chart imports from there. Copies with different geometry stay where they are and are listed in Implementation Notes.

**Verification:**

> Run: `yarn nx run web-explorer:typecheck && yarn nx run web-explorer:lint`
> Expected: pass.
>
> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e --grep "team-adoption|onboarding|WCAG"`
> Expected: pass, and the WCAG counts are unchanged on the Team Adoption Path topic pages that hold these charts.
>
> Developer: open `/cookbook/team-adoption-path/code-review/` and `/cookbook/team-adoption-path/onboarding/` in `yarn nx run web-explorer:dev` and confirm the icons look as before.

### Step 4 — Views: split `views/alternatives/` into `views/concepts/` and `views/harness/`

Depends on Steps 2 and 3.

**Changes:**

- `views/concepts/`: `what-is/`, `stack/` → `ai-harness-vs-agent-vs-framework/`, `sdlc/` → `adlc/`, `cloud-agents/` → `ai-software-factory/`. The shared `stack.css` becomes `views/concepts/concepts.css`, a section stylesheet the four pages share inside one section.
- `views/harness/`: `AlternativesHub.tsx` → `HarnessHub.tsx`, `Comparison.tsx`, `Concepts.tsx`, `data.ts`, `visuals.tsx`, `alternatives.css` → `harness.css`. Plus `operational-graph/` and `knowledge-flow/` from `views/cookbook/`.
- `views/agents/` from `views/cookbook/agents/`.
- `src/agent/tools.ts`: the dynamic import path of the knowledge-flow scenarios.
- `check-imports.test.mjs` allows a section-level file (`views/<section>/<file>`) to be shared by that section's pages.

**Verification:**

> Run: `yarn nx run web-explorer:typecheck && yarn nx run web-explorer:lint && yarn nx run web-explorer:test`
> Expected: all pass, including `check-imports` (AC-8).

### Step 5 — Routes: new paths, retire every redirect

Depends on Step 4.

**Changes:**

- `src/paths.ts`: `ROUTE_PATHS` gets `concepts`, the four concept paths, `harness` feature paths, `agents: '/agents/'` and `blog: '/blog/'`. `RETIRED_ALTERNATIVES` is removed.
- `src/routes.ts`: entries for `/concepts/` (indexed; title starts with "Agentic engineering concepts") and `/blog/` (indexed; title starts with "AI engineering blog"), with updated `sources`. Moved entries keep their titles and descriptions. `MOVED` is removed.
- `src/app/`: route folders move to `concepts/...`, `harness/operational-graph/`, `harness/knowledge-flow/` and `agents/`. Deleted: `inside-the-loop/`, `docs-flow/`, `dogfood/`, `migration-case/` and the old `agents/` stub. `harness/vs/[slug]/page.tsx` drops its retired-slug branch.
- `src/components/Moved.tsx`: deleted.
- `public/legacy-hash-redirect.js` is deleted, and so is its injection in `scripts/post-export.mjs`, with that script's test cases updated.
- `e2e/wcag-baseline.json`: route keys renamed to the new paths. Counts stay the same.

**Verification:**

> Run: `yarn nx run web-explorer:build`
> Expected: `check-site` passes. `out/` holds the new paths. No `index.html` exists for any `RETIRED_PATHS` entry (`ls out/harness/stack out/dogfood` fails).
>
> Run: `yarn nx run web-explorer:test && yarn nx run web-explorer:e2e --grep "retired|webmcp|site"`
> Expected: pass. `sitemap.xml` and `llms.txt` list `/concepts/` and leave out `/blog/` (AC-6, AC-7, AC-10).

### Step 6 — Pages: Concepts hub

Depends on Step 5.

**Changes:**

- `src/paths.ts`: a `CONCEPTS` list (path, label, one-sentence definition, group: Terms, Comparisons or Practice), holding the four moved pages for now.
- `views/concepts/ConceptsHub.tsx` and `app/concepts/page.tsx`: one H1, a short neutral intro, a glossary entry per `CONCEPTS` item (label, one-sentence definition, link) grouped as Terms, Comparisons and Practice, and a closing link to the Harness hub.

**Verification:**

> Run: `yarn nx run web-explorer:build`
> Expected: `check-site` passes. `out/concepts/index.html` has exactly one `<h1` and links all four concept pages.

### Step 7 — Blog: posts module, hub, post page, first post

Depends on Step 5.

**Changes:**

- `src/data/blog.ts` (new): a typed `POSTS` list (slug, title, date, summary, quote, cover, Medium URL, optional LinkedIn URL, description), newest first. It holds one entry, derived from the Medium article.
- `src/paths.ts`: `blogPostPath(slug)`. `src/routes.ts`: one generated entry per post (indexed; title is the post title; the cover is the social image).
- `public/images/blog/unit-of-work.png`: the article's cover image (1400×788), copied from the saved Medium page.
- `views/blog/BlogHub.tsx` + `app/blog/page.tsx`: one H1, then a card per post (cover, date, title, one-line description).
- `views/blog/BlogPost.tsx` + `app/blog/[slug]/page.tsx` (`generateStaticParams` from `POSTS`, `dynamicParams = false`): H1, date, cover, summary, quote, then the "Read the full article on Medium" link, the LinkedIn link when set, and the related links to `/concepts/` and `/harness/`.
- `scripts/post-export.mjs`: `BlogPosting` JSON-LD for routes under `/blog/<slug>/`, with its test case from Step 1. `scripts/check-site.mjs` accepts the new type in its structured-data check.

**Verification:**

> Run: `yarn nx run web-explorer:test && yarn nx run web-explorer:build`
> Expected: the post-export case passes. `check-site` passes. The post's `index.html` has one `<h1`, `"@type":"BlogPosting"` and the Medium URL. `sitemap.xml` lists `/blog/` and the post.
>
> Run: `yarn nx run web-explorer:e2e --grep blog`
> Expected: `blog.spec.ts` passes (AC-13).

### Step 8 — Navigation: header, menus, footer

Depends on Steps 6 and 7.

**Changes:**

- `src/components/ConceptsMenu.tsx` (new): the hub entry (exact), then each `CONCEPTS` entry.
- `src/components/AlternativesMenu.tsx` → `HarnessMenu.tsx`: Feature overview, then a "Features" group (Operational Graph, Knowledge Flow), then "vs".
- `src/components/BlogMenu.tsx` (new): "All posts" (exact), then each post from `POSTS`.
- `src/components/CookbookMenu.tsx`: Context Topology, then "Case studies". Knowledge Flow, Operational Graph and Agents are removed.
- `src/components/Header.tsx`: nav order How It Works · Capabilities · Concepts · Harness · Cookbook · Onboarding · Blog, with Blog as a menu. A right-hand group holds Get Started (filled button), Docs ↗ and GitHub ↗, with GitHub last.
- `src/styles.css`: the button style for Get Started (WCAG AA contrast), and Docs styled like the GitHub link. The narrow-screen breakpoints are adjusted so the header doesn't overflow at the existing 960, 800 and 700px widths.
- `src/components/Footer.tsx`: For AI agents points to `/agents/`. The other links are unchanged.

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: the full e2e suite passes, including `header-menu.spec.ts` (AC-1 to AC-5) and the WCAG baseline with no new violations.
>
> Developer: in `yarn nx run web-explorer:dev`, check the header at desktop width and at about 1000, 900 and 750px. Nothing should overlap, and GitHub should sit at the far right.
>
> Developer (NFR-A19 manual passes): tab through the header and every menu with the keyboard only. Then view the site at 320px width and at 200% zoom. Every item must be reachable and nothing may be clipped.

### Step 9 — Cross-links between sections

Depends on Step 8.

**Changes:**

- Each moved concept page whose closing section pitches the product links to the Harness hub with link text that carries the hub's new keyword, "AI agent harness features in Implementation Harness" (NFR-SEO3, NFR-A13). Where it already links there, only the link text changes.
- The Harness hub's "ideas behind it" section links to `/concepts/`.
- `views/cookbook/context-topology/ContextTopology.tsx`: no change in this step; Step 12 adds its link to the concept page.

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: the full suite passes. `grep -c 'concepts/' out/harness/index.html` is at least 1. Each moved concept page's `index.html` contains a link to `/harness/`.

### Step 10 — Concept page: What is Harness Engineering?

Depends on Steps 6 and 9.

**Changes:**

- `views/concepts/harness-engineering/HarnessEngineering.tsx` + `app/concepts/harness-engineering/page.tsx`, a `routes.ts` entry (title starts with "Harness engineering"), and a `CONCEPTS` entry (Terms).
- Content: a definition first (the practice of designing everything around the model so a coding agent produces reliable work). Then where the term came from (OpenAI, Ryan Lopopolo, Feb 2026; Birgitta Böckeler on martinfowler.com, Apr 2026), what a harness engineer builds (instructions, context, tools, workflows, checks), how it differs from prompting, and signs a team needs it. It closes with links to the What is an AI agent harness page and the Harness hub.
- `src/routes.ts`: the Harness hub is retitled to start with "AI agent harness features" (H1 unchanged).

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e --grep concepts`
> Expected: `check-site` passes. The page's case in `concepts.spec.ts` passes. `grep -c '<h1' out/concepts/harness-engineering/index.html` is 1. Each cited URL answers with HTTP 200 when opened during writing (recorded in Implementation Notes).

### Step 11 — Concept page: Prompt Engineering vs Context Engineering vs Harness Engineering

Depends on Step 10.

**Changes:**

- `views/concepts/prompt-vs-context-vs-harness-engineering/` + its app route, `routes.ts` entry (title starts with "Prompt engineering vs context engineering vs harness engineering"), and a `CONCEPTS` entry (Comparisons).
- Content: one framing sentence (prompt engineering shapes one request, context engineering shapes what the model sees across a task, harness engineering shapes the system the agent works in; each contains the one before). Then a comparison table (unit of work, what you produce, who owns it, how it fails), one worked example taken through all three, and when each is enough. Sources include Anthropic's "Effective context engineering for AI agents".
- `src/routes.ts`: `/cookbook/team-adoption-path/context/` is retitled to match its body, so it no longer claims "context engineering vs prompt engineering".

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e --grep concepts`
> Expected: `check-site` passes. The page's case passes, including the table check.

### Step 12 — Concept page: What is Context Topology?

Depends on Step 10.

**Changes:**

- `views/concepts/context-topology/` + its app route, `routes.ts` entry (title starts with "Context topology", H1 "What is Context Topology?"), and a `CONCEPTS` entry (Terms).
- Content: the tool-independent definition from the developer's Medium article. Then the problem it solves (everything in one instruction file), the layers and when each loads, a small diagram, and how it relates to context engineering. It links to `/cookbook/context-topology/` as the worked example.
- `views/cookbook/context-topology/ContextTopology.tsx`: a link to the concept page in the first paragraph. `routes.ts`: the applied title "Context topology in practice: ..." for the query "context topology example".

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e --grep "concepts|context-topology"`
> Expected: `check-site` passes. The concept page and the cookbook page link to each other, and the existing `context-topology.spec.ts` still passes.

### Step 13 — Concept page: Human Ownership in Agentic Engineering

Depends on Step 10.

**Changes:**

- `views/concepts/human-ownership/` + its app route, `routes.ts` entry (title starts with "Human ownership in agentic engineering"; the description and first paragraph carry "human-in-the-loop"), and a `CONCEPTS` entry (Practice).
- Content: a definition (agents do the work; a named person owns every decision and every result). Then what stays human (intent, approval, accountability), where the gates sit in a lifecycle, how ownership differs from review, the unit of ownership vs the unit of verification (from the developer's Unit of Work article, linked), and anti-patterns (rubber-stamp approvals, agents merging their own work, evidence removed from a green build). It closes with links to the harness sign-offs and guarded commands in Web Docs, and to the Harness hub.

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: the full suite passes, including `concepts.spec.ts` for all eight pages (AC-15) and the WCAG baseline with no new violations. Each new page's `index.html` has one `<h1`.
>
> Developer: read the four new pages in `yarn nx run web-explorer:dev` and confirm the definitions and tone.

## Addendum 1 — Software factory page back to Cookbook (2026-12-30)

Requested by the developer during Implement (intent Q8). The plan above stays as approved; this adds Step 14.

Decisions:

- The former ground-to-cloud page moves to `/cookbook/path-to-ai-software-factory/`, titled "The path to an AI software factory: from one local agent to cloud agents". Its H1 and content stay. It holds the "AI software factory" query until the concept article exists.
- `/concepts/ai-software-factory/` becomes a placeholder: H1 "What is an AI Software Factory?", a two-sentence neutral definition, a "Coming soon" note, links to the Cookbook page and the Harness hub. It is `noindex` until its article is written, so no thin page competes for the query.
- The Cookbook menu lists it as a recipe ("Path to a Software Factory") after Context Topology, so the panel has six links.

Acceptance:

- [ ] `AC-18` — `/cookbook/path-to-ai-software-factory/` serves the former ground-to-cloud page with its H1 unchanged and an indexed registry entry; the Cookbook menu lists it after Context Topology. `/concepts/ai-software-factory/` has one H1, a definition paragraph, the text "Coming soon", links to the Cookbook page and `/harness/`, and carries `noindex`. Both pass the WCAG and production-policy e2e cases.

### Step 14 — Move the software factory page to Cookbook; concept placeholder

Depends on Step 9.

**Changes:**

- `views/concepts/ai-software-factory/` → `views/cookbook/path-to-ai-software-factory/` and `app/concepts/ai-software-factory/` → `app/cookbook/path-to-ai-software-factory/` (`git mv`); its section stylesheet import changes from `concepts.css` to a page-local copy of the rules it uses, so `check-imports` stays green.
- `src/paths.ts`: `pathToSoftwareFactory` path; `cloudAgents` keeps `/concepts/ai-software-factory/` for the placeholder. `src/routes.ts`: the Cookbook entry (moved title, description, sources) and the placeholder entry (`index: false`).
- `views/concepts/ai-software-factory/AiSoftwareFactory.tsx` + its app route: the placeholder page.
- `CookbookMenu.tsx`: the new recipe. `e2e/header-menu.spec.ts` (Cookbook has six links), `e2e/harness.spec.ts` (its software-factory cases follow the page to the Cookbook path), `e2e/routes.ts` (new route; placeholder in `NOINDEX_ROUTES`), `e2e/concepts.spec.ts` (placeholder case).

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: build and `check-site` pass; `check-imports` green; the moved page and the placeholder pass their cases (AC-18); no new failure beyond those owned by Steps 10 to 13.

## Addendum 2 — Agentic stack rename and blog width (2026-12-30)

Requested by the developer during Implement (intent Q9). Adds Step 15.

Decisions:

- `/concepts/ai-harness-vs-agent-vs-framework/` becomes `/concepts/agentic-stack/`; the Concepts entry label becomes "AI agentic stack" (still in Comparisons). The page title "The agentic stack: AI harness, coding agent, model" and its H1 already match, so they stay. AC-2's path list changes accordingly. No redirect, per intent Q5; the old path was never published.
- The blog post page capped the whole article at 760px and pinned it left, which looked cut off on wide screens. The hero and cover now span the container like the other article pages; only the reading text keeps the 760px line length.

Acceptance:

- [ ] `AC-19` — `/concepts/agentic-stack/` serves the agentic stack page; the Concepts menu and hub label it "AI agentic stack"; no exported page exists at `/concepts/ai-harness-vs-agent-vs-framework/`. The blog post's hero and cover are as wide as the container at 1440px, with no horizontal scroll at 390px.

### Step 15 — Rename the agentic stack page; blog post width

Depends on Step 14.

**Changes:**

- `views/concepts/ai-harness-vs-agent-vs-framework/` → `views/concepts/agentic-stack/` and `app/concepts/ai-harness-vs-agent-vs-framework/` → `app/concepts/agentic-stack/` (`git mv`); `ROUTE_PATHS.agenticStack`; the `CONCEPTS` label; `routes.ts` sources; every import; `e2e/routes.ts`, `e2e/header-menu.spec.ts`, `e2e/concepts.spec.ts`, `e2e/harness.spec.ts` and the WCAG baseline key if any.
- `views/blog/blog.css`: drop the 760px cap on `.bl-post`; cap `.bl-summary`, `.bl-quote`, `.bl-links`, `.bl-related` instead.

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: build, `check-site` and `check-imports` pass; AC-19 holds (checked by export inspection and a screenshot at 1440px and 390px); no new failure beyond those owned by Steps 10 to 13.

## Addendum 3 — Seven concepts, no hub (2026-12-30)

Requested by the developer during Implement (intent Q12). Adds Step 16; supersedes the Concepts hub parts of AC-2, AC-6 and AC-17, and the Concepts hub of Step 6.

Decisions:

- Concepts holds exactly seven pages, in the developer's order: Harness Engineering, AI Harness vs AI Agent vs Agent Framework, Prompt vs Context vs Harness Engineering, Context Topology, AI Software Factory, ADLC, Human Ownership. The Concepts menu lists them flat, with no "All concepts" entry.
- `/concepts/` (the hub) is removed with its registry entry; it returns 404 like the other removed pages. Concept pages get a Home › page breadcrumb.
- `/concepts/ai-harness-vs-agent-vs-framework/` is a new `noindex` "coming soon" placeholder, like the software factory one.
- "What is an AI agent harness?" returns to its original published URL `/harness/what-is-an-ai-agent-harness/`; the AI agentic stack page moves to `/harness/agentic-stack/`. Both appear in the Harness menu in their own group.
- The `as-` concept shell stylesheet is now shared across three sections (concepts, harness, cookbook), so `views/concepts/concepts.css` moves to `src/components/concept-shell.css` and the Cookbook page's local copy (`as-shell.css`) is deleted.
- The blog post's and the Harness hub's links to `/concepts/` now point to `/concepts/harness-engineering/`.

Acceptance:

- [ ] `AC-20` — The Concepts menu lists exactly the seven concept pages in the developer's order and no hub link. No exported page exists at `/concepts/`. `/concepts/ai-harness-vs-agent-vs-framework/` has one H1, a definition paragraph, "Coming soon", a link to `/harness/`, and `noindex`. `/harness/what-is-an-ai-agent-harness/` and `/harness/agentic-stack/` serve the moved pages and are listed in the Harness menu. No page links to `/concepts/`.

### Step 16 — Seven concepts, hub removed, two pages to Harness

Depends on Step 15.

**Changes:**

- `git mv`: `views/concepts/what-is/` → `views/harness/what-is-an-ai-agent-harness/`, `views/concepts/agentic-stack/` → `views/harness/agentic-stack/`, the matching `app/` route folders, `views/concepts/concepts.css` → `components/concept-shell.css`; `git rm` the hub (`views/concepts/ConceptsHub.tsx`, `app/concepts/page.tsx`) and `views/cookbook/path-to-ai-software-factory/as-shell.css`.
- `src/paths.ts`: paths for the moved pages, `CONCEPTS` reduced to the seven in order (new entries for pages written in Steps 10 to 13 are added by those steps), the vs placeholder path. `src/routes.ts`: hub entry removed, moved entries, placeholder entry (`index: false`).
- `views/concepts/ai-harness-vs-agent-vs-framework/` + its app route: the placeholder.
- `ConceptsMenu.tsx` (flat list from `CONCEPTS`), `HarnessMenu.tsx` (new group with the two moved pages), the blog post and Harness hub links.
- e2e: `routes.ts` (routes, `NOINDEX_ROUTES`, `RETIRED_PATHS` gains `/concepts/`, `/concepts/what-is-an-ai-agent-harness/`, `/concepts/agentic-stack/` and loses `/harness/what-is-an-ai-agent-harness/` and `/concepts/ai-harness-vs-agent-vs-framework/`), `header-menu.spec.ts`, `concepts.spec.ts` (hub cases removed, seven pages), `blog.spec.ts` (related link), WCAG baseline keys if any.

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: build, `check-site` and `check-imports` pass; AC-20 holds; remaining fails only those owned by Steps 10 to 13 and the two pre-existing consent cases.
