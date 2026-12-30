---
type: Implementation Plan
title: 'GH-69: Web Explorer Accessibility Debt — Plan addendum 01'
description: Scope the developer added at Step 2 — fix the six Lighthouse heading-order failures
tags: [dev, plan, addendum, web-explorer, accessibility]
generated: { by: process:dev-implement, at: 2026-12-30T16:41:31Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:41:31Z }
---

# GH-69: Plan addendum 01 — heading order

[1-plan.md](1-plan.md) stays as approved. This addendum adds one step, authorised by the
developer at the Step 2 decision on 2026-12-30: "fix it, but keep h1 and h2... as h1 needed
for seo... and keep their look with css".

## Why

The Step 2 Lighthouse run on all routes found `heading-order` (NFR-A12) on six routes, outside
the ticket's parts. On each page one heading jumps from `h1` to `h3`:

- Four Team Adoption Path topics (code-review, context, quality, tools): a collapsible
  `Section` renders its title as a bare `<button>`, so the `Panel` `h3`s inside follow the
  `h1` directly.
- `/get-started/`: the install step titles are `h3` right after the `h1`.
- `/harness/operational-graph/`: the "What the graph is made of" part titles are `h3` right
  after the `h1`.

## Acceptance Criteria

- [ ] `AC-16` — Lighthouse `heading-order` passes on all six routes; each page keeps exactly one `h1`, and no existing `h1` or `h2` changes level
- [ ] `AC-17` — the changed headings look the same as before (before/after screenshots, in the Step 5 review set)

## Step 16 — Web Explorer: heading order

**Depends on:** Step 1. Runs before Step 4, since both touch `src/styles.css`. Step 15 runs after it.

**Changes:**

- `src/components/primitives-client.tsx` — a collapsible `Section` wraps its toggle `<button>` in an `<h2>` (the heading-contains-button disclosure pattern); the button keeps its classes, `aria-expanded` and its name
- `src/styles.css` — a neutral rule for that `h2` wrapper (no margin, inherited font), so the toggle looks unchanged
- `src/views/get-started/GetStarted.tsx`, `getStarted.css` — the step title `h3` becomes `h2`; the CSS selector follows, same size and weight
- `src/views/harness/operational-graph/OperationalGraph.tsx`, `operational-graph.css` — the part title `h3` becomes `h2`; the CSS selector follows

**Verification:**

> Run: `yarn nx run web-explorer:build`, then `node scripts/lighthouse.mjs --routes` with the six routes (in `apps/web-explorer`)
> Expected: no `heading-order` failure on any of them
>
> Run: `yarn nx run web-explorer:e2e` (affected specs)
> Expected: no regression; exactly one `h1` per page
>
> Screenshots of the six routes before and after, compared side by side
