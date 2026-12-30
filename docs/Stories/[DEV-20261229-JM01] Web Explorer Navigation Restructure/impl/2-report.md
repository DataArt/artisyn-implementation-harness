---
type: Implementation Report
title: DEV-20261229-JM01 Web Explorer Navigation Restructure — Report
description: Living implementation report for the Web Explorer navigation restructure and shared-component refactor
tags: [web-explorer, navigation, seo, refactor]
generated: { by: process:dev-context, at: 2026-12-29T22:03:11Z }
updated: { by: process:dev-context, at: 2026-12-29T22:03:11Z }
---

# DEV-20261229-JM01: Web Explorer Navigation Restructure — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | DEV-20261229-JM01 (local ID, no tracker record)                                                                |
| Branch | `feat/dev-20261229-jm01-nav-restructure`                                                                       |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement ✅ · 🧪 Test 🔄 · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                                                    | How found                | What it supplied                                                                                                                                   | Gaps                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Developer messages, this session (nav restructure discussion and `/dev` input)                                                                            | Developer                | Section definitions, header order, page moves, Concepts list, Docs/GitHub placement, refactor request ("Circle")                                   | No tracker ticket; "Circle" not matched to a component                              |
| [SEO Strategy](<../../../Target Architecture (HLD)/v1/Non-Functional Concerns/Web/SEO Strategy.md>)                                                       | Search                   | Intent map, NFR-SEO1..6, query ownership per page                                                                                                  | Intent map will change with the moves                                               |
| [HLD README](<../../../Target Architecture (HLD)/README.md>)                                                                                              | Search (Step 3.6)        | Active version v1; container Web Explorer                                                                                                          | —                                                                                   |
| `node docs/.og/cli.mjs search --term "web explorer navigation"`                                                                                           | Graph query              | One unrelated hit                                                                                                                                  | Graph gave no related docs; fell back to grep over `apps/web-explorer/` and `docs/` |
| `apps/web-explorer/src/components/Header.tsx`, `NavMenu.tsx`, `AlternativesMenu.tsx`, `CookbookMenu.tsx`, `OnboardingMenu.tsx`, `Footer.tsx`              | Search                   | Current header order and menu entries                                                                                                              | —                                                                                   |
| `apps/web-explorer/src/routes.ts`, `paths.ts`, `components/Moved.tsx`, `app/*/page.tsx`                                                                   | Search                   | Route registry, `MOVED` map, redirect-stub pattern, current URLs and titles                                                                        | —                                                                                   |
| `apps/web-explorer/src/views/alternatives/**`, `views/cookbook/**`                                                                                        | Search                   | How product-specific each page is (concept vs feature)                                                                                             | —                                                                                   |
| `apps/web-explorer/src/charts/*`, cross-import scan of `src/`                                                                                             | Script scan              | Duplicated components (`PersonIcon`, `RobotIcon`, `Node`, `Diag`, `Arrow`, `Box`, `DownArrow`, `ExtLink`, `Legend`, `Chip`) and cross-view imports | Not all duplicates are identical; checked per plan                                  |
| `apps/web-explorer/src/agent/tools.ts`, `e2e/routes.ts`, `e2e/header-menu.spec.ts`, `e2e/webmcp.spec.ts`, `e2e/harness.spec.ts`, `e2e/wcag-baseline.json` | Search                   | Places that name moved routes and must follow                                                                                                      | —                                                                                   |
| `apps/web-explorer/AGENTS.md`                                                                                                                             | Search                   | Next.js version has breaking changes; read bundled docs first                                                                                      | —                                                                                   |
| `docs/System Architecture (LLD)/Web Explorer/*`, `docs/Target Architecture (HLD)/v1/Containers/Web Explorer.md`                                           | Search (built dist hits) | Docs naming these routes, for Document                                                                                                             | Not read in depth yet                                                               |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

| #   | Step                                                                 | Status  | Notes                                                             | Test | Docs |
| --- | -------------------------------------------------------------------- | ------- | ----------------------------------------------------------------- | ---- | ---- |
| 1   | Tests: header, sections, routes, no redirects, no cross-page imports | ✅ Done | Specs and check-imports by @web-explorer; red as expected         |      |      |
| 2   | Refactor: shared React parts, helpers, data and styles               | ✅ Done | Shared parts in components/, format.ts, data/; e2e unchanged      |      |      |
| 3   | Refactor: shared chart pieces                                        | ✅ Done | PersonIcon, RobotIcon, Diag, DownArrow shared; SVG byte-identical |      |      |
| 4   | Views: split alternatives into concepts and harness                  | ✅ Done | views/concepts, views/harness, views/agents; check-imports green  |      |      |
| 5   | Routes: new paths, retire every redirect                             | ✅ Done | Routes moved, all redirects retired; retired.spec green           |      |      |
| 6   | Pages: Concepts hub                                                  | ✅ Done | Glossary hub from CONCEPTS; WCAG clean                            |      |      |
| 7   | Blog: posts module, hub, post page, first post                       | ✅ Done | Posts module, hub, first post, BlogPosting; blog.spec green       |      |      |
| 8   | Navigation: header, menus, footer                                    | ✅ Done | Five menus, CTA group, GitHub icon; header fits 390-1440px        |      |      |
| 9   | Cross-links between sections                                         | ✅ Done | Concept pages link /harness/; hub links /concepts/                |      |      |
| 10  | Concept page: What is Harness Engineering?                           | ✅ Done | Harness Engineering page; Harness hub keyword kept                |      |      |
| 11  | Concept page: Prompt vs Context vs Harness Engineering               | ✅ Done | Three-way comparison with table and three sources                 |      |      |
| 12  | Concept page: What is Context Topology?                              | ✅ Done | Context Topology concept; cookbook retitled and linked back       |      |      |
| 13  | Concept page: Human Ownership in Agentic Engineering                 | ✅ Done | Human Ownership page with docs links                              |      |      |
| 14  | Addendum 1: software factory page to Cookbook; concept placeholder   | ✅ Done | Path page in Cookbook; noindex concept placeholder                |      |      |
| 15  | Addendum 2: agentic stack rename; blog post width                    | ✅ Done | Agentic stack renamed and in Terms; blog full width               |      |      |
| 16  | Addendum 3: seven concepts, hub removed, two pages to Harness        | ✅ Done | Seven concepts; hub removed; two pages to Harness                 |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1h 46m 19s · Wait: 16m 10s · Unclassified: 16m 13s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work       | Wait   | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags           |
| ---------- | ------------------------ | ------------------------ | ----------- | ---------- | ------ | ------------ | ------------- | ------------------- | -------- | ------------- | --------------- |
| context    | 2026-12-29T22:03:12.047Z | 2026-12-29T22:14:56.066Z | 11m 44s     | 2m 28s     | 9m 16s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| ceremony   | 2026-12-29T22:15:04.845Z | 2026-12-29T22:17:01.532Z | 1m 57s      | 24s        | 1m 32s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| plan       | 2026-12-29T22:17:01.683Z | 2026-12-29T22:33:38.721Z | 16m 37s     | 11m 41s    | 4m 56s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| implement  | 2026-12-29T22:33:38.866Z | unavailable              | unavailable | 1h 31m 45s | 26s    | unavailable  | unavailable   | from_tracking_start | 1        | 4             | ⚠️ failed check |
| test       | unavailable              | unavailable              | unavailable | 0s         | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —               |
| document   | unavailable              | unavailable              | unavailable | 0s         | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —               |
| completion | unavailable              | unavailable              | unavailable | 0s         | 0s     | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —               |

Quality (recorded inventory): findings 32 · open 6 · PR findings 0 · critical 0 · debt 2 · tests written unavailable · latest failed cases unavailable · failed test runs 1. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1h 46m 19s · Wait: 16m 10s · Unclassified: 16m 13s

| Step                                                  | Started (UTC)            | Completed (UTC)          | Elapsed | Work    | Wait | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags           |
| ----------------------------------------------------- | ------------------------ | ------------------------ | ------- | ------- | ---- | ------------ | ------------- | ------------------- | -------- | ------------- | --------------- |
| step-01: Tests                                        | 2026-12-29T22:34:49.369Z | 2026-12-29T22:47:09.584Z | 12m 20s | 12m 20s | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 1             | ⚠️ failed check |
| step-02: Refactor shared React parts                  | 2026-12-29T22:47:09.878Z | 2026-12-29T22:58:20.469Z | 11m 11s | 11m 11s | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-03: Refactor shared chart pieces                 | 2026-12-29T22:58:20.667Z | 2026-12-29T23:00:40.486Z | 2m 20s  | 2m 20s  | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-04: Views split                                  | 2026-12-29T23:00:40.704Z | 2026-12-29T23:03:44.909Z | 3m 4s   | 3m 4s   | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-05: Routes and retire redirects                  | 2026-12-29T23:03:45.095Z | 2026-12-29T23:09:57.527Z | 6m 12s  | 6m 12s  | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-06: Concepts hub                                 | 2026-12-29T23:09:58.126Z | 2026-12-29T23:12:54.942Z | 2m 57s  | 2m 57s  | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-07: Blog                                         | 2026-12-29T23:12:55.148Z | 2026-12-29T23:18:16.002Z | 5m 21s  | 5m 21s  | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-08: Navigation                                   | 2026-12-29T23:18:17.660Z | 2026-12-29T23:29:44.705Z | 11m 27s | 11m 27s | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-09: Cross-links                                  | 2026-12-29T23:29:44.941Z | 2026-12-29T23:33:44.947Z | 4m 0s   | 4m 0s   | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-10: Concept Harness Engineering                  | 2026-12-29T23:42:54.989Z | 2026-12-30T00:07:13.296Z | 24m 18s | 24m 18s | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 3             | ⚠️ failed check |
| step-11: Concept Prompt vs Context vs Harness         | 2026-12-30T00:07:13.501Z | 2026-12-30T00:07:13.832Z | 0s      | 0s      | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-12: Concept Context Topology                     | 2026-12-30T00:07:14.033Z | 2026-12-30T00:07:14.359Z | 0s      | 0s      | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-13: Concept Human Ownership                      | 2026-12-30T00:07:14.555Z | 2026-12-30T00:07:14.881Z | 0s      | 0s      | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-14: Addendum 1: software factory to Cookbook     | 2026-12-29T23:35:31.450Z | 2026-12-29T23:42:54.243Z | 7m 23s  | 7m 23s  | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-15: Addendum 2: agentic stack rename, blog width | 2026-12-29T23:42:54.445Z | 2026-12-29T23:42:54.792Z | 0s      | 0s      | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |
| step-16: Addendum 3: seven concepts, no hub           | 2026-12-30T00:07:15.092Z | 2026-12-30T00:07:15.433Z | 0s      | 0s      | 0s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —               |

<!-- dev-metrics-step:end -->

## Review Findings

| ID     | Stage     | Origin                | Kind        | Deviation type | Severity | Classification | Finding                                                                                                                                                                                                                           | Evidence                                                                             | Resolution | TD   | Decision                                                                                                                                            |
| ------ | --------- | --------------------- | ----------- | -------------- | -------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-001 | plan      | plan-audit            | design      | —              | medium   | introduced     | `/concepts/` indexed without a primary keyword (NFR-SEO1, `Web/SEO Strategy.md:154`)                                                                                                                                              | Plan Step 6, AC-6                                                                    | fixed      | —    | Auto-applied, no scope change: keyword "agentic engineering concepts" in AC-6 and Step 5; @architect r3 confirmed                                   |
| RF-002 | plan      | plan-audit            | bug         | —              | medium   | introduced     | `e2e/harness.spec.ts:26,76` and `e2e/webmcp.spec.ts:155` hardcode moved paths; the Step 5 run would fail                                                                                                                          | Plan Steps 1, 5                                                                      | fixed      | —    | Auto-applied, no scope change: both specs added to Step 1; @architect r3 confirmed                                                                  |
| RF-003 | plan      | plan-audit            | bug         | —              | low      | introduced     | `RETIRED_PATHS` and AC-7 missed the ten `/inside-the-loop/<slug>/` stubs                                                                                                                                                          | `src/routes.ts:96-98`                                                                | fixed      | —    | Auto-applied, no scope change: added to Step 1 and AC-7; @architect r3 confirmed                                                                    |
| RF-004 | plan      | plan-audit            | design      | —              | medium   | introduced     | New menus lacked keyboard checks (NFR-A5, `Web/Accessibility.md:42`); NFR-A19 manual passes not listed                                                                                                                            | Plan Steps 1, 8                                                                      | fixed      | —    | Auto-applied, no scope change: Escape and aria-expanded cases for every menu; NFR-A19 checks in Step 8; @architect r3 confirmed                     |
| RF-005 | plan      | plan-audit            | design      | —              | medium   | introduced     | Cross-link text had no keyword (NFR-SEO3, `Web/SEO Strategy.md:156`)                                                                                                                                                              | Plan Step 9                                                                          | fixed      | —    | Auto-applied, no scope change: link text "Harness engineering in Implementation Harness"; @architect r3 confirmed                                   |
| RF-006 | plan      | plan-audit            | improve     | —              | info     | advisory       | `check-imports` section-level exception not stated in AC-8                                                                                                                                                                        | Plan Step 4, AC-8                                                                    | fixed      | —    | Auto-applied, no scope change: exception named in AC-8; @architect r3 confirmed                                                                     |
| RF-007 | plan      | plan-audit            | deviation   | contradiction  | medium   | introduced     | `Web/Agent Readiness.md:69` (NFR-18) requires redirect pages for moved paths; the developer chose no redirects                                                                                                                    | Intent Q5                                                                            | open       | —    | Developer decision (intent Q5). For Document: replace with "retired paths serve `404.html`"; add `/concepts/*`, `/harness/*` to the breadcrumb note |
| RF-008 | plan      | plan-audit            | deviation   | contradiction  | medium   | introduced     | `Containers/Web Explorer.md:64` principle "redirect legacy `#/` links; old paths answer with redirect pages"; lines 27, 35 route count and menus                                                                                  | Intent Q5                                                                            | open       | —    | Developer decision (intent Q5). For Document: rewrite principle, route count, menus                                                                 |
| RF-009 | plan      | plan-audit            | docs        | —              | medium   | introduced     | `Web/SEO Strategy.md` diagram (42-49) and intent map (123-136) list old paths; off-site links to retired URLs now 404 (NFR-SEO6)                                                                                                  | @architect r1                                                                        | open       | —    | For Document: new paths, Concepts hub row, note to re-point off-site links                                                                          |
| RF-010 | plan      | plan-audit            | docs        | —              | low      | introduced     | `Web/Accessibility.md` NFR-A17 route count; NFR-A5 and NFR-A10 name `CookbookMenu.tsx` and `/cookbook/knowledge-flow/`                                                                                                            | @architect r1                                                                        | open       | —    | For Document                                                                                                                                        |
| RF-011 | plan      | plan-audit            | docs        | —              | low      | introduced     | LLD `Web Explorer/00` to `04` and `07 Terminology.md` name old paths                                                                                                                                                              | @architect r1                                                                        | open       | —    | For Document                                                                                                                                        |
| RF-012 | plan      | plan-audit            | design      | —              | low      | introduced     | Escape-closes check left out Onboarding (NFR-A5, `Web/Accessibility.md:42`)                                                                                                                                                       | Plan Step 1                                                                          | fixed      | —    | Auto-applied, no scope change: every menu listed (Concepts, Harness, Cookbook, Onboarding, Blog)                                                    |
| RF-013 | plan      | plan-audit            | docs        | —              | low      | introduced     | New primary keywords ("agentic engineering concepts", "AI engineering blog", the post) are in no keyword cluster (`SEO Strategy.md:108-114`)                                                                                      | @architect r3                                                                        | open       | —    | For Document: add to the intent map with RF-007 to RF-011                                                                                           |
| RF-014 | implement | implementation-review | improve     | —              | low      | introduced     | `routes.ts` `sources` miss moved shared files: migration case and Harness hub (`src/data/migration-case.ts`), adoption case (`components/AdoptionJourney.tsx`), agentic stack (`components/Rings.tsx`); sitemap lastmod would lag | Step 5 satellite review, `src/routes.ts:213-219,253-256,354,363`                     | fixed      | —    | Fixed in Step 8 run: sources added; node tests and build green                                                                                      |
| RF-015 | implement | implementation-review | improve     | —              | low      | introduced     | `post-export.mjs` `root` option now only repeats `jsonLd` after the hash redirect removal                                                                                                                                         | Step 5 satellite review, `scripts/post-export.mjs:119,128,144,325`                   | fixed      | —    | Fixed in Step 8 run: root option removed, tests updated; node tests green                                                                           |
| RF-016 | implement | implementation-review | improve     | —              | info     | advisory       | `check-site.mjs` checks registry to export but not export to registry, so a stray page at a retired path is caught only by e2e                                                                                                    | Step 5 satellite review, `scripts/check-site.mjs:390-397`                            | tech-debt  | TD-2 | New gate is outside this story's scope; TD-2                                                                                                        |
| RF-017 | implement | implementation-review | docs        | —              | info     | introduced     | Stale comments and test fixtures name retired paths (`team-adoption-path.css:3`, `knowledgeFlow.css:9`, `Comic.tsx:14`, `check-imports.test.mjs` fixtures)                                                                        | Step 5 satellite review                                                              | fixed      | —    | Fixed in Step 8 run: comments and fixtures updated; check-imports green                                                                             |
| RF-018 | implement | implementation-review | performance | —              | medium   | introduced     | Blog cover was a 2 MB PNG used above the fold and as og:image                                                                                                                                                                     | `public/images/blog/unit-of-work.png`                                                | fixed      | —    | Fixed: JPEG q45, 200 KB, 1400×788; build green, cover renders (screenshot)                                                                          |
| RF-019 | implement | implementation-review | design      | —              | medium   | introduced     | Medium and LinkedIn links open a new tab without the "(opens in a new tab)" screen-reader note the site uses                                                                                                                      | `views/blog/BlogPost.tsx:47-64`; convention in `components/ExtLink.tsx:22`           | fixed      | —    | Fixed in Step 9 run: sr-only new-tab notes; blog.spec green                                                                                         |
| RF-020 | implement | implementation-review | performance | —              | low      | introduced     | First blog card cover is lazy-loaded although above the fold                                                                                                                                                                      | `views/blog/BlogHub.tsx:31`                                                          | fixed      | —    | Fixed in Step 9 run: first card eager, later lazy                                                                                                   |
| RF-021 | implement | implementation-review | design      | —              | low      | introduced     | Hub card thumbnail repeats the long alt text next to the linked title                                                                                                                                                             | `views/blog/BlogHub.tsx:28`                                                          | fixed      | —    | Fixed in Step 9 run: hub thumbnail alt=""                                                                                                           |
| RF-022 | implement | implementation-review | improve     | —              | low      | advisory       | BlogPosting author has no url; dateModified missing (Google recommended fields)                                                                                                                                                   | `scripts/post-export.mjs:275`                                                        | fixed      | —    | Fixed in Step 9 run: author url and dateModified in exported JSON-LD                                                                                |
| RF-023 | implement | implementation-review | improve     | —              | low      | introduced     | LinkedIn link used the lnkd.in shortener instead of the canonical post URL (NFR-SEO6)                                                                                                                                             | `src/data/blog.ts:49`                                                                | fixed      | —    | Fixed: canonical linkedin.com/posts URL; blog.spec green                                                                                            |
| RF-024 | implement | implementation-review | docs        | —              | low      | introduced     | Concepts entry label "AI harness vs AI agent vs agent framework" did not match its definition (harness, agent, model)                                                                                                             | `src/paths.ts:75`                                                                    | fixed      | —    | Fixed: definition names harness, agent and agent framework                                                                                          |
| RF-025 | implement | implementation-review | design      | —              | medium   | introduced     | Addendum 3 promised a Home › page breadcrumb for concept pages; none built, so concept pages have no BreadcrumbList after the hub removal                                                                                         | `scripts/post-export.mjs:234-240`                                                    | fixed      | —    | Fixed: `breadcrumbTrail` gives `/concepts/*` Home › page; exported JSON-LD checked; check-site and tests updated, green                             |
| RF-026 | implement | implementation-review | design      | —              | medium   | introduced     | Human Ownership body links "Lifecycle sign-offs" and "Guarded commands" open product docs without saying so (NFR-A13, neutrality)                                                                                                 | `views/concepts/human-ownership/HumanOwnership.tsx:107-113`                          | fixed      | —    | Fixed: link text names the Implementation Harness docs                                                                                              |
| RF-027 | implement | implementation-review | improve     | —              | low      | introduced     | Docs URL builder repeated in three places; `DocsLink` copies `ExtLink`                                                                                                                                                            | `HumanOwnership.tsx:11-12,51-58`, `agent/workflows.ts:65-66`, `GraphExplorer.tsx:46` | fixed      | —    | Fixed: `docsPageUrl` in `env.ts` used by workflows, GraphExplorer and Human Ownership; ExtLink reused                                               |
| RF-028 | implement | implementation-review | improve     | —              | low      | introduced     | What is an AI agent harness still lists `harness-engineering` keyword, now the concept page's term                                                                                                                                | `src/routes.ts:262`                                                                  | fixed      | —    | Fixed: keyword removed                                                                                                                              |
| RF-029 | implement | implementation-review | docs        | —              | low      | introduced     | Software factory menu definition differs from the placeholder lead                                                                                                                                                                | `src/paths.ts:79`, `AiSoftwareFactory.tsx:21-23`                                     | fixed      | —    | Fixed: one sentence, rendered from CONCEPTS                                                                                                         |
| RF-030 | implement | implementation-review | docs        | —              | info     | introduced     | Stale comments: brand word breakpoint (780 vs 900px), RETIRED_PATHS description                                                                                                                                                   | `src/styles.css:211`, `e2e/routes.ts:98`                                             | fixed      | —    | Fixed: comments updated                                                                                                                             |
| RF-031 | implement | implementation-review | improve     | —              | low      | introduced     | Shared colour values copied into `rings.css` and `adoption-journey.css` (NFR-DS1)                                                                                                                                                 | `components/rings.css:5-9`, `components/adoption-journey.css:6-7`                    | fixed      | —    | Fixed: shared tokens in `styles.css` :root; computed colours identical on 6 pages (Playwright probe)                                                |
| RF-032 | implement | implementation-review | improve     | —              | info     | introduced     | `views/harness/Concepts.tsx` name collides with the Concepts section                                                                                                                                                              | `src/views/harness/Concepts.tsx`                                                     | fixed      | —    | Fixed: `HarnessIdeas.tsx`; old file removed                                                                                                         |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Delivery Summary

The Web Explorer header now reads How It Works · Capabilities · Concepts · Harness · Cookbook · Onboarding · Blog, then Get Started, Docs and a GitHub icon. Concepts holds the seven industry concepts in the developer's order: four new articles written from verified public sources, ADLC, and two "coming soon" placeholders. Harness holds the product: feature overview, Operational Graph, Knowledge Flow, the two background pages and the comparisons. Cookbook holds Context Topology, the Path to a Software Factory and the case studies. The Blog has its first post, a summary of "Rethinking the Unit of Work in the Age of AI". Every redirect was retired (the developer chose 404s over redirects; Next.js redirects do not work with a static export). Pieces used by more than one page now live in `components/`, `format.ts`, `data/` and `charts/shared/`, and a node test (`check-imports`) keeps it that way.

## Implementation Notes

### Step 1 — Tests

Written by `@web-explorer`. It has no shell and could not spawn the `@architect` satellite review; for a test-only step that review is skipped and recorded here. Deleted `e2e/moved.spec.ts` and `e2e/legacy-hash.spec.ts`; the anchor case moved to `navigation.spec.ts`. Red as expected: node 53/55 (check-imports lists 21 cross-page imports; the BlogPosting case), e2e 281 pass and 89 fail, all in route-dependent specs.

Traps for later steps:

- `AdoptionCase.tsx` and `AdoptionJourney.tsx` also use migration `parts` (Legend, DataTable), so `parts` is shared too.
- `onboarding/journey.ts` imports type `Stage` from adoption `data`.
- The WCAG baseline keys must be renamed in Step 5.
- `post-export.test.mjs` still checks the hash `redirectSrc`.

Contract for Step 7: route entry `post: { datePublished, author, isBasedOn }`, JSON-LD `@graph` = BlogPosting + BreadcrumbList. Get Started carries the class `header-cta`.

### Step 2 — Refactor: shared React parts, helpers, data and styles

Moves by `git mv`, import fixes by `@web-explorer`. New shared homes: `components/CopyCommand.tsx`, `components/TerminalScenarios.tsx` (+ `components/terminal-scenario.ts` for the `Scenario` types, plain `.ts` so `node --test` can load it), `components/AdoptionJourney.tsx` (+ `adoption-journey.css`, exports type `Stage`), `components/Rings.tsx` + `rings.css`, `components/ExtLink.tsx` (the two copies differed only by class name, now a prop), `components/article.css` (was `migration-case.css`), `src/format.ts` (`minutes`, `pct`, `sum`, `dollars`), `src/data/migration-case.ts`.

Divergences from the plan, both small: `TerminalScenarios` no longer defaults to the landing scenarios (that default was a components-to-views import), so the landing page passes `scenarios`, `order` and `initial` explicitly; `parts.tsx` keeps `Legend` and `DataTable` because only the migration case uses them (the plan's wording), and `components/primitives.tsx`'s `Legend` renders different markup, so it was not reused. `ExtLink` relies on `.as-sr-only` from `stack.css`; both users load it (noted as TD-1 candidate if another section uses ExtLink). Satellite review skipped: no behaviour change, verified by identical e2e results.

Verified: typecheck and lint pass; node tests 53/55 with `check-imports` now listing only the three `stack.css` imports Step 4 resolves; build passes (check-site, bundle budget); e2e failures identical to the Step 1 baseline (89, all route-dependent).

### Step 3 — Refactor: shared chart pieces

By `@web-explorer`. Merged into `src/charts/shared/`: `PersonIcon` and `RobotIcon` (`icons.tsx`, from OnboardingCompare and OnboardingChannels, identical), `Diag` and `DownArrow` (`shapes.tsx`; Diag takes OnboardingCompare's version, which gives the same path for Channels' three downward lines). Left in place, different geometry or markup: ReviewChain's `PersonIcon`/`RobotIcon`, `Node`, `Arrow` (three different shapes), `Box`, `Chip` (an SVG group vs an HTML list item).

Verified: typecheck, lint and build pass. The `<svg>` markup of the three Team Adoption Path pages that render these charts (onboarding 10, harness 19, improvement 12 SVGs) is byte-identical before and after, so the plan's visual check is met by evidence and auto-approved. Found `charts/LoopDiagram.tsx` is not rendered anywhere (TD-1).

### Step 4 — Views: split alternatives into concepts and harness

Moves by `git mv`, import fixes by `@web-explorer`. `views/concepts/` holds `what-is/`, `ai-harness-vs-agent-vs-framework/`, `adlc/`, `ai-software-factory/` and the section stylesheet `concepts.css` (was `stack.css`). `views/harness/` holds `HarnessHub.tsx` (renamed from `AlternativesHub`), `Comparison.tsx`, `Concepts.tsx`, `data.ts`, `visuals.tsx`, `harness.css`, `operational-graph/` and `knowledge-flow/`. `views/agents/` holds the For AI agents page. Route files still sit at their old URLs; only their imports changed. `routes.ts` `sources` now list each page's own files, so a change to one Harness feature page no longer dates the hub.

Verified: typecheck and lint pass; node tests 54/55, `check-imports` passes (AC-8); the one red case is BlogPosting, for Step 7.

### Step 5 — Routes: new paths, retire every redirect

Stubs and moves by `git rm` / `git mv`, code by `@web-explorer`. Deleted: `app/inside-the-loop/`, `app/docs-flow/`, `app/dogfood/`, `app/migration-case/`, the old `app/agents/` stub, `components/Moved.tsx`, `public/legacy-hash-redirect.js`. Routes moved to `/concepts/what-is-an-ai-agent-harness/`, `/concepts/ai-harness-vs-agent-vs-framework/`, `/concepts/adlc/`, `/concepts/ai-software-factory/`, `/harness/operational-graph/`, `/harness/knowledge-flow/`, `/agents/`. `ROUTE_PATHS` updated, `MOVED` and `RETIRED_ALTERNATIVES` removed, the `vs` route lost its retired branch, `post-export.mjs` no longer injects the hash script (tests updated), WCAG baseline keys renamed with counts unchanged.

Divergence, small: the registry entries for `/concepts/` and `/blog/` move to Steps 6 and 7, with their pages, because the site gate requires exported HTML for every registry route.

Verified: typecheck, lint, build pass; node 54/55 (BlogPosting case for Step 7); no retired path has an exported `index.html`; e2e 326 pass / 44 fail. `retired.spec.ts` and `webmcp.spec.ts` pass. The remaining fails belong to Steps 6 to 13, except two `consent.spec.ts` cases.

Pre-existing, not introduced: the two "consent without NEXT_PUBLIC_GTM_ID" cases fail locally because `next build` picks the GTM ID up from `apps/web-explorer/.env.dev` while the Playwright process does not have it. They failed identically in the Step 1 baseline before any source change.

### Step 6 — Pages: Concepts hub

By `@web-explorer`. `CONCEPTS` list in `src/paths.ts` (path, label, one-sentence definition, group), holding the four moved pages; `/concepts/` registry entry titled "Agentic engineering concepts: a glossary of AI harness terms"; `views/concepts/ConceptsHub.tsx` and `app/concepts/page.tsx`. The page reuses `components/article.css` and `concepts.css` classes, so no new CSS. The ADLC definition was changed from "agentic development lifecycle" to "AI-driven development lifecycle", the expansion the SEO Strategy doc uses. Side effect: the four concept pages now get a Home › Concepts › page breadcrumb in their JSON-LD.

Verified: typecheck, lint, build pass; `out/concepts/index.html` has one `<h1`, links all four concept pages and is not noindex; its WCAG and production-policy e2e cases pass (3/3). The hub's group case stays red until Step 13 adds Practice.

### Step 7 — Blog: posts module, hub, post page, first post

By `@web-explorer`; summary text written by the orchestrator from the saved Medium article. `src/data/blog.ts` (`POSTS`, `formatPostDate` in en-GB/UTC for a deterministic build), `blogPostPath`, `/blog/` and per-post registry entries (the post entry carries `post` and uses the cover as its social image), `views/blog/BlogHub.tsx`, `views/blog/BlogPost.tsx`, `views/blog/blog.css` (`bl-` prefix, tokens only), `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`. Cover copied to `public/images/blog/unit-of-work.png` (1400×788). `post-export.mjs` emits `BlogPosting` + `BreadcrumbList` for post entries; `check-site.mjs` validates it (new case in `check-site.test.mjs`). `og:type` stays `website` for posts, as for every page.

Verified: typecheck, lint, test (all node cases green now), build pass; the post's `index.html` has one `<h1`, `"@type":"BlogPosting"` and `isBasedOn`; `sitemap.xml` lists `/blog/` and the post; e2e `-g blog`: `blog.spec.ts` and the blog WCAG and site cases pass (15); the 3 failures are the Blog menu cases owned by Step 8.

### Step 8 — Navigation: header, menus, footer

By `@web-explorer`, plus two orchestrator fixes. New `ConceptsMenu.tsx` (All concepts, then Terms, Comparisons, Practice groups from `CONCEPTS`), `HarnessMenu.tsx` (replaces `AlternativesMenu.tsx`: Feature overview, Features, vs), `BlogMenu.tsx` (All posts, then `POSTS`); `CookbookMenu.tsx` trimmed to Context Topology and the four case studies; `Header.tsx` order How It Works · Capabilities · Concepts · Harness · Cookbook · Onboarding · Blog, then Get Started (`header-cta`, new token `--accent-strong: #6A59E8`, the shade `article.css` already uses for white text at about 5:1) and Docs (outlined) inside the nav, then GitHub last. The footer already pointed For AI agents at `/agents/`.

Breakpoint troubleshooting. The worker's breakpoints were estimates. A Playwright measurement of the built header (scroll width and item overlap) showed horizontal overflow at 1000px (99px), 1121px (6px), 900px (4px), 860px (18px) and 781px (23px). Fix: the landing shortcuts hide at ≤1140px (was 960), the nav gap is 10px at ≤960px, and the brand word becomes screen-reader-only at ≤900px (was 780). Re-measured at 701 to 1440px: no overflow, no overlap. One wasted rebuild: `yarn nx` was run from `apps/web-explorer`, which has no `nx` script, so that measurement read the stale export and was discarded.

Developer request during the step: the GitHub button became an icon link (`simple-icons` `siGithub`, `currentColor`, 22px). Its text "GitHub (opens in a new tab)" stays for screen readers and the header test. Re-measured at 390 to 1440px with no overflow.

Also applied the Step 5 review fixes RF-014, RF-015 and RF-017 (registry `sources`, the redundant post-export `root` option, stale comments and test fixtures).

Verified: typecheck, lint, node tests and build pass; e2e 344 pass and 26 fail, all owned by Steps 9 to 13 plus the two pre-existing consent cases; header-menu, navigation and agent-accessibility specs pass except the cases waiting on the four new concept pages; the WCAG baseline holds on every existing page. The developer's visual check of the header at about 1000, 900 and 750px, and the NFR-A19 keyboard, 320px and 200% zoom passes, go to the Implement sign-off.

### Step 9 — Cross-links between sections

By `@web-explorer`. The /harness/ link on What is an AI agent harness and on the agentic stack page was an existing link, now with the text "AI agent harness features in Implementation Harness"; ADLC and the software factory page got a second closing `as-back` link. The Harness hub's "ideas behind it" section links to `/concepts/` with the existing `al-more-link` class. Also applied the Steps 6–7 review fixes RF-019 to RF-022 (new-tab screen-reader notes on the blog links, eager first card, decorative hub thumbnail, BlogPosting `author.url` and `dateModified`).

Verified: typecheck, lint, test, build pass; each moved concept page's export links `/harness/` once and the hub links `/concepts/`; the post's JSON-LD has `dateModified` and the author URL; e2e 346 pass, remaining fails owned by Steps 10 to 13 plus the two pre-existing consent cases.

### Step 14 — Addendum 1: software factory page to Cookbook; concept placeholder

Folders moved by `git mv`, code by `@web-explorer`. The former ground-to-cloud page is now `/cookbook/path-to-ai-software-factory/` ("The path to an AI software factory: from one local agent to cloud agents"), with a page-local `as-shell.css` copy of the concept rules it used so `check-imports` stays green, and its eyebrow changed from "HARNESS ·" to "COOKBOOK ·". `ROUTE_PATHS.cloudAgents` became `softwareFactory` (the placeholder) plus a new `pathToSoftwareFactory`. The ADLC page's "Next: from where we are to the factory" link now points at the Cookbook page. `/concepts/ai-software-factory/` is a `noindex` placeholder: H1 "What is an AI Software Factory?", a two-sentence definition, "Coming soon", links to the Cookbook page and the Harness hub. The Cookbook menu lists "Path to a Software Factory" after Context Topology.

Verified: typecheck, lint, test, build pass; both pages export one `<h1`; the placeholder has `noindex` and "Coming soon"; e2e 355 pass, all remaining fails owned by Steps 10 to 13 plus the two pre-existing consent cases (AC-18).

### Step 15 — Addendum 2: agentic stack rename; blog post width

`/concepts/ai-harness-vs-agent-vs-framework/` became `/concepts/agentic-stack/` (`git mv`, imports by `@web-explorer`); its Concepts label is "AI agentic stack" and the old path is in `RETIRED_PATHS`. Two developer follow-ups during the step: the agentic stack is a term, not a comparison, so it moved to the Terms group after "What is an AI agent harness?" with a definition of the stack itself (intent Q11); and the blog post text also spans the full container width (intent Q10), so `blog.css` has no width cap at all.

Verified: typecheck and build pass; no export at the old path; the hub's Terms group lists what-is, agentic-stack, ai-software-factory, adlc; measured blog widths at 1440px (hero and text both 1144px) and 390px (354px, no horizontal scroll) (AC-19).

### Step 10 — Concept page: What is Harness Engineering?

Copy written by the orchestrator from sources opened on 2026-12-30 (`concept-copy.md` in the story folder), pages built by `@web-explorer` with shared section parts `views/concepts/ConceptParts.tsx` (closing links, Sources list) and `views/concepts/concept-pages.css` (`cp-` prefix, tokens only). Tables reuse the `mc-practices` style. Sources: OpenAI (Lopopolo, 11 Feb 2026) and Böckeler on martinfowler.com (2 Apr 2026), both loaded with HTTP 200. The Harness hub is retitled "AI agent harness features: Implementation Harness, feature by feature" (its description now starts with the same keyword), so "harness engineering" belongs to this page alone (AC-16).

Troubleshooting: the first build of Steps 10 to 13 failed typecheck and lint on an unused `Link` import in `HumanOwnership.tsx`; removed, rebuilt green. The e2e run before the fix had tested the stale export and was discarded.

Verified: typecheck, lint, test, build pass; e2e 378 pass / 2 fail (the pre-existing consent cases); `concepts.spec.ts` per-page, sources and link cases pass for this page.

### Step 11 — Concept page: Prompt vs Context vs Harness Engineering

Copy written by the orchestrator from sources opened on 2026-12-30 (`concept-copy.md` in the story folder), pages built by `@web-explorer` with shared section parts `views/concepts/ConceptParts.tsx` (closing links, Sources list) and `views/concepts/concept-pages.css` (`cp-` prefix, tokens only). Tables reuse the `mc-practices` style. Sources: Anthropic's prompt engineering overview (301 to platform.claude.com, final URL cited), its context engineering article (29 Sep 2025) and its harness design study (24 Mar 2026), all loaded. The comparison table has a caption and row and column headers. The adoption-path context topic is retitled "Context in the repository: the main asset, not prompts", which matches its body, so "context engineering vs prompt engineering" belongs to this page alone (AC-16).

Verified: the same run as Step 10; the table case and per-page cases pass.

### Step 12 — Concept page: What is Context Topology?

Copy written by the orchestrator from sources opened on 2026-12-30 (`concept-copy.md` in the story folder), pages built by `@web-explorer` with shared section parts `views/concepts/ConceptParts.tsx` (closing links, Sources list) and `views/concepts/concept-pages.css` (`cp-` prefix, tokens only). Tables reuse the `mc-practices` style. The developer's Medium article returns 403 to automated fetches, so the definition, layers and shapes come from the developer's own cookbook page in the repo (`views/cookbook/context-topology/data.ts`), copied rather than imported because a concept page may not import another section's page folder; the article is linked as a source. The cookbook page links to the concept in its first paragraph (new class `ct-concept-link`) and is retitled "Context topology in practice: shape your repositories before you launch".

Verified: the same run as Step 10; the two pages link to each other and the existing `context-topology.spec.ts` passes.

### Step 13 — Concept page: Human Ownership in Agentic Engineering

Copy written by the orchestrator from sources opened on 2026-12-30 (`concept-copy.md` in the story folder), pages built by `@web-explorer` with shared section parts `views/concepts/ConceptParts.tsx` (closing links, Sources list) and `views/concepts/concept-pages.css` (`cp-` prefix, tokens only). Tables reuse the `mc-practices` style. Sources: the developer's Unit of Work article, Böckeler and OpenAI. The Web Docs links ("Lifecycle sign-offs", "Guarded commands") are built from `docsUrl` like `agent/workflows.ts` does (encoded segments plus `.html`). The one standalone quote is a blockquote with an attribution line.

Verified: the same run as Step 10; the docs-links case and per-page cases pass; all seven concept pages pass the WCAG and production-policy cases.

### Step 16 — Addendum 3: seven concepts, hub removed, two pages to Harness

Moves and deletions by the orchestrator (`git mv`; the hub files and the Cookbook page's `as-shell.css` were created in this story and never committed, so they were removed with `rm`), code by `@web-explorer`. `/concepts/` hub removed with its registry entry; `CONCEPTS` is a flat list of seven in the developer's order and the Concepts menu has no hub entry; `/concepts/ai-harness-vs-agent-vs-framework/` is a `noindex` placeholder; "What is an AI agent harness?" is back at its original URL `/harness/what-is-an-ai-agent-harness/` and the agentic stack is at `/harness/agentic-stack/`, both in a "Background" group of the Harness menu; `views/concepts/concepts.css` became `components/concept-shell.css`; hub links now point to `/concepts/harness-engineering/`.

Metrics note: Step 10 had been started just before the developer asked for this change and the recorder cannot pause a step, so Step 16's work ran under Step 10's open timer and Step 16 is recorded after Step 13. Its timings in Step Metrics are therefore not meaningful.

Verified: typecheck, lint, test, build pass; e2e 357 pass before the concept pages and 378 after; no exported page at `/concepts/`; the Concepts menu lists the seven in order (AC-20).

## Tech Debt

| #    | Description                                                                                                                          | Type    | Tracker | Finding | Owner              | Next action                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------- | ------- | ------------------ | -------------------------------------------------------- |
| TD-1 | `src/charts/LoopDiagram.tsx` is not rendered by any page (found in Step 3); delete it or use it                                      | cleanup | —       | —       | web-explorer owner | Confirm unused, then delete in a follow-up change        |
| TD-2 | Make `check-site.mjs` fail on any exported `index.html` that has no registry entry (export to registry), so AC-7 is a build gate too | cleanup | —       | RF-016  | web-explorer owner | Add the reverse check and its test in a follow-up change |

<!--
Type values: blocker · dependency · cleanup · security · performance · ux
Tracker: fill in once a task is created (e.g. GH-XX), otherwise —
Rows are added here by the Implement stage (references/04-implement.md, tech debt while working on a step) as debt is discovered.
-->

## Test Results

| Project | Build | Tests | Typecheck | Lint | Written | Passed | Failed | Skipped | Evidence |
| ------- | ----- | ----- | --------- | ---- | ------- | ------ | ------ | ------- | -------- |

<!-- One row per non-overlapping project/suite scope, updated to its latest run.
Written = new test cases in this change, not files/assertions. Passed/Failed/Skipped
= latest runner case counts. Use unavailable when unknown, never infer counts from
exit status. Explicit 0 requires evidence; — is not measured. Evidence links runner
output and the diff supporting Written. Historical failed runs remain in stat.checks.
-->

## Documentation

| Doc / section | Tier | Action | Why | Done |
| ------------- | ---- | ------ | --- | ---- |

<!-- Written by the Document stage (references/06-document.md Step 3) before any doc
is touched; Done is ticked as @docs-writer returns each row. Tier is one from
Documentation/02 Structure.md. Action: new · updated · retired. Why points at the
plan Solution, an implementation note or an RF row. Empty means no doc impact was
identified, not that docs were skipped; say so in a line below the table. -->

## Efforts Spent

| Date | Phase | Human time | AI tokens | Notes |
| ---- | ----- | ---------- | --------- | ----- |
