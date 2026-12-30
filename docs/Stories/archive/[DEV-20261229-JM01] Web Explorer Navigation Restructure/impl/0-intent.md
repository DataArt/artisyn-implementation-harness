---
type: Dev Intent
title: DEV-20261229-JM01 Web Explorer Navigation Restructure — Intent
description: What the Web Explorer navigation restructure and shared-component refactor must achieve, in the developer's terms
tags: [web-explorer, navigation, seo, concepts, refactor]
generated: { by: process:dev-context, at: 2026-12-29T22:20:00Z }
updated: { by: process:dev-context, at: 2026-12-29T22:20:00Z }
---

# DEV-20261229-JM01: Web Explorer Navigation Restructure — Intent

Ticket: `DEV-20261229-JM01` (local ID, no tracker record) · 2026-12-29 · Sources: [2-report.md → Context Sources](2-report.md#context-sources)

## Problem

The Web Explorer header mixes three kinds of page under the wrong labels. Industry concept pages (what a harness is, the agentic stack, the AI SDLC, the road to a software factory) sit under **Harness**, which should be about the product. Harness features (Operational Graph, Knowledge Flow) sit under **Cookbook**, which should be about how the harness is structured and used. A utility page (For AI agents) sits in the Cookbook menu. So a visitor can't tell "what the industry means" from "what this harness does", and search queries land on pages whose section says something else.

The code also reuses components straight out of another page's view folder instead of a shared place. The developer's example: `Rings` is defined in `views/alternatives/stack/AgenticStack.tsx`, and `views/alternatives/what-is/WhatIsHarness.tsx` imports it from there. Moving pages between sections makes such imports worse.

## Better looks like

The developer's definitions, agreed in this session:

- **Concepts**: industry standards and AI concepts, not about Implementation Harness.
- **Harness**: Implementation Harness features and the `vs` sections.
- **Cookbook**: how this harness can be structured, and cases of it in use.
- **Onboarding**: onboarding.
- **Blog**: short posts linking to where the harness was mentioned in media.

The test that places a page: would it still make sense if Implementation Harness didn't exist? Yes → Concepts.

The header reads: How It Works · Capabilities · Concepts ▾ · Harness ▾ · Cookbook ▾ · Onboarding ▾ · Blog, then on the right **[Get Started]** (filled button), Docs ↗, GitHub ↗ (GitHub at the far right).

Page moves agreed:

- To Concepts: What is an AI agent harness? · the agentic stack · AI-native SDLC · ground to cloud (software factory). Plus a new Concepts hub.
- To Harness: Operational Graph · Knowledge Flow.
- To the footer only: For AI agents.
- Context Topology, the Team Adoption Path and the case studies stay in Cookbook.

Every old URL keeps working through the existing moved-page stub (noindex, canonical, instant refresh). Moved pages link to their counterparts both ways.

Every component, helper or type used by more than one page lives in a shared place and is imported from there, never from another page's view folder. The cases found:

- `Rings`: `views/alternatives/stack/` → used by `what-is/`
- `CopyCommand`, `TerminalScenarios`, type `Scenario`: `views/landing/` → used by `cookbook/operational-graph/`
- `AdoptionJourney`, type `Stage`: `views/cookbook/case/adoption/` → used by `views/onboarding/`
- Helpers `minutes`, `pct`, `sum` and the migration figures (`FINDINGS_BY_STAGE`, `TIME`, `LIFECYCLES`): `views/cookbook/case/migration/` → used by `views/alternatives/`

Small SVG pieces defined more than once in `charts/` (`PersonIcon`, `RobotIcon` and similar) are also gathered, where the copies match or differ only by parameters.

Shared React components go to `src/components/`, and shared chart SVG pieces go to `src/charts/shared/`. `views/alternatives/` splits into `views/concepts/` and `views/harness/` to match the sections.

A **Blog shell** ships now: a `/blog/` hub page with an empty-state, and the Blog item in the header.

## Affected

- Visitors and search engines of the public site.
- HLD container **Web Explorer** (`apps/web-explorer/`): header, menus, footer, route registry, moved-page map, app routes, views, charts, WebMCP agent tools, e2e specs.
- Docs that name these routes: the Web Explorer LLD docs, the HLD Web Explorer container doc, the SEO Strategy intent map. Updating them is Document's job.
- Web Portal and Web Docs are not touched; the Docs link only moves position.

## Out of scope

Confirmed by the developer (2026-12-29):

- Writing the four new concept pages (Harness Engineering; Prompt vs Context vs Harness Engineering; What is Context Topology; Human Ownership).
- Blog posts and their content model (dates, RSS, `BlogPosting` data). Only the empty hub ships.
- The drafted content reworks of moved pages (agent frameworks added to the stack page, definition-first openings, ADLC as the lead). Moved pages keep titles that match their current content.

## Constraints

- The site is public; no gate on any route.
- No region in source or docs; `yarn` only.
- SEO Strategy NFR-SEO1/2/3 hold: one primary query per indexed page, titles only in `src/routes.ts`, one H1 per page.
- A moved URL never returns 404; it uses `components/Moved.tsx` and the `MOVED` map in `src/routes.ts`.
- Existing gates stay green: `check-site.mjs`, bundle budget, e2e (header menu, WebMCP, harness, WCAG baseline).
- This is a Next.js version with breaking changes; read its bundled docs before writing route code (`apps/web-explorer/AGENTS.md`).

## Open questions

Answered by the developer in the Context sign-off (2026-12-29):

1. **Scope**: restructure plus a Blog shell (empty `/blog/` hub and the header item). New concept pages, posts and content reworks are later stories.
2. **Slugs**: final keyword slugs now: `/concepts/what-is-an-ai-agent-harness/`, `/concepts/ai-harness-vs-agent-vs-framework/`, `/concepts/ai-software-factory/`, `/concepts/adlc/`.
3. **"Circle"**: meant `Rings` in the agentic stack page. The rule is to find every component reused from a view folder instead of a shared folder.
4. **Shared folder**: `src/components/` for React parts, `src/charts/shared/` for chart SVG parts.

Still open: whether the empty `/blog/` hub is indexed. Proposed: `noindex` until the first post, so search engines never see an empty page.

Added during Plan (2026-12-29), from the developer:

5. **Redirects**: retire every old redirect (the `Moved` stub pages under `app/` and the `MOVED` map). The developer first asked for Next.js `redirects` in `next.config`. That API is not supported with `output: 'export'` (bundled Next 16.4.6 docs, `01-app/02-guides/static-exports.md`, "Unsupported Features"). Given that, the developer chose **no redirects at all**: moved URLs return the site's 404 page. This replaces the earlier "every old URL keeps working" outcome and the "a moved URL never returns 404" constraint.
6. **Blog** (developer, during Plan, 2026-12-29): Blog is a dropdown, not a plain link, and ships with its first post. The post is derived from the developer's Medium article "Rethinking the Unit of Work in the Age of AI" (28 Dec 2026, saved HTML copy in `video-lessons/videos/unit-of-work-2/`). It is a short summary that links to the full article, not a copy. Since the Blog has a post, the hub is indexed. This replaces "Blog posts and their content model" in Out of scope; RSS stays out.
7. **New concept pages** (developer, at Plan sign-off, 2026-12-29): the four new concept pages are authored in this story: What is Harness Engineering?; Prompt Engineering vs Context Engineering vs Harness Engineering; What is Context Topology?; Human Ownership in Agentic Engineering. This replaces the first item of Out of scope. The content reworks of the moved pages stay out of scope. The developer also confirmed: retire the legacy `#/` hash redirect, and link the blog post to its LinkedIn post (`https://lnkd.in/p/ep_wZC3V`).
8. **Software factory page** (developer, during Implement, 2026-12-30): the page at `/concepts/ai-software-factory/` (the former "ground to cloud" page) is about the path to a software factory, so it moves back to the Cookbook under a name that says so. `/concepts/ai-software-factory/` becomes a short "coming soon" concept page with a brief definition.
9. **Agentic stack name and blog width** (developer, during Implement, 2026-12-30): rename `/concepts/ai-harness-vs-agent-vs-framework/` to "AI agentic stack" or similar; the blog post page looked cut off in width.
10. **Blog text width** (developer, 2026-12-30): the blog post text also spans the full container width, with no 760px cap.
11. **Agentic stack is a term** (developer, 2026-12-30): the AI agentic stack belongs in the Concepts Terms group, not Comparisons. Comparisons keeps the prompt vs context vs harness engineering page.
12. **Seven concepts, no hub** (developer, 2026-12-30): Concepts holds exactly the seven proposed concepts, and the `/concepts/` "All concepts" hub page is removed. "AI Harness vs AI Agent vs Agent Framework" gets a new "coming soon" placeholder page; "What is an AI agent harness?" and the AI agentic stack page move out of Concepts to Harness. Links that pointed to the hub now point to the Harness Engineering concept page. This replaces the Concepts hub outcome (AC-6 Concepts part, AC-17).
