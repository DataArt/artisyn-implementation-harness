---
id: 8d0a2613
type: Implementation Plan
title: DEV-20261208-R5OO: Harness Applicability Guide — Plan
description: How to add the "which flow" section (none / dev / design then dev) to the Web Explorer /harness/ page and align the lifecycle docs with it
tags: [harness, applicability, web-explorer, plan]
generated: { by: process:dev-plan, at: 2026-12-08T10:05:00Z }
updated: { by: process:dev-plan, at: 2026-12-08T10:05:00Z }
---

# DEV-20261208-R5OO: Harness Applicability Guide — Plan

| Field   | Value                        |
| ------- | ---------------------------- |
| Ticket  | DEV-20261208-R5OO (local)    |
| Intent  | [0-intent.md](0-intent.md)   |
| Branch  | `docs/harness-applicability` |
| Created | 2026-12-08                   |

## Solution

Add a new first section, **01 Before you start: pick a flow**, to the `/harness/` hub
(`AlternativesHub.tsx`), above Concepts. Concepts, Features and vs become 02, 03 and 04.
The section is a server component, `Applicability.tsx`, in `src/views/alternatives/`,
fed by a new `FLOWS` constant in `data.ts`. It reuses the page's `al-` card styles and
adds a few rules to `alternatives.css`. It shows three cards in order of weight:

| Flow                 | Command            | When (signals)                                                                                                                             | Examples                                                                                |
| -------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| **No lifecycle**     | just ask           | Minutes of work, one place, easy to check and undo; no decision anyone needs to review                                                     | Typo or copy fix, rename, config value, a quick spike or question                       |
| **Dev**              | `/dev`             | A ticket-sized change in one container with a known approach; it needs a plan, tests, docs or review                                       | Feature, bug fix with a repro, refactor across files, dependency bump with code changes |
| **Design, then Dev** | `/design` → `/dev` | New container or integration, crosses containers, changes NFRs (security, reliability, cost), the approach is unclear, or it spans sprints | New service, auth model change, data migration, picking a framework                     |

Under the cards, one line says how to decide: _"Does it change the architecture? Design.
Does it need a plan, tests or review? Dev. Neither? Just ask."_ and links the Web Docs
lifecycle overview. The signals come from `docs/Harness/03 Lifecycles/02 Design
Lifecycle.md` ("When to use it"), the lifecycle overview table and the shipped
"Work outside a ticket" root instruction
(`skills/implementation-harness/canonical/root-instructions/INTERFACE.md`). The "No
lifecycle" card also says that the project's conventions still apply and that the docs
are aligned after the change.

The lifecycle overview docs (Harness and Engineering Guide twins) change "Dev
lifecycle always" to match, so the site and the docs say the same thing.

Container: **Web Explorer** only for the page; the two docs pages are content of the
Web Docs container. No wiring changes, so no diagram. Statically exported like the rest
of the page; no client JavaScript.

## Acceptance Criteria

- [ ] `AC-1` — On `/harness/`, a section headed "pick a flow" (id `al-flow`) is the first `mc-block` section, above Concepts. (e2e)
- [ ] `AC-2` — The section shows exactly three flow cards in this order: No lifecycle, Dev, Design then Dev; the Dev card shows `/dev` and the Design card shows `/design`. (e2e)
- [ ] `AC-3` — Each card lists its signals and at least two example tasks. (e2e: each card has a signals list and an examples list with ≥2 items)
- [ ] `AC-4` — The section kickers read 01 to 04 in order: pick a flow, Concepts, Features, vs. (e2e)
- [ ] `AC-5` — The section links the lifecycle overview in Web Docs. (e2e: link href contains `03%20Lifecycles`)
- [ ] `AC-6` — At 390px width the cards stack in one column with no horizontal page scroll. (e2e at a phone viewport: `scrollWidth <= clientWidth`)
- [ ] `AC-7` — `docs/Harness/03 Lifecycles/00 Overview.md` and `docs/Engineering Guide/Lifecycles/00 Overview.md` no longer say "Dev lifecycle always"; both name the "no lifecycle" option for small changes. (grep)
- [ ] `AC-8` — `yarn nx run web-explorer:lint`, `:typecheck`, `:build` (incl. site and bundle checks) and `:e2e` pass, the existing harness and agent-accessibility specs included. (command output)
- [ ] `AC-9` — No lifecycle behaviour changes: no file under `skills/` or `.claude/skills/` is touched. (`git diff --stat`)

## Steps

### Step 1 — Tests: the flow section on `/harness/`

**Changes:**

- `apps/web-explorer/e2e/harness.spec.ts` — new cases for AC-1 to AC-6; type: e2e, framework: Playwright with the existing `pages-emulation` helpers.

**Verification:**

> Run: `yarn nx run web-explorer:e2e -- e2e/harness.spec.ts`
> Expected: suite runs; the new cases fail because `#al-flow` does not exist; the existing harness cases still pass.

### Step 2 — Web Explorer data: `FLOWS`

Depends on Step 1.

**Changes:**

- `apps/web-explorer/src/views/alternatives/data.ts` — add a `Flow` type and a `FLOWS` constant (id, name, command, when, signals[], examples[]), with a comment naming the docs it comes from.

**Verification:**

> Run: `yarn nx run web-explorer:typecheck`
> Expected: passes.

### Step 3 — Web Explorer view: `Applicability.tsx` and its styles

Depends on Step 2.

**Changes:**

- `apps/web-explorer/src/views/alternatives/Applicability.tsx` — new server component rendering the three cards, the "how to decide" line and the docs link (via `workflowUrl` or the docs base URL the page already uses).
- `apps/web-explorer/src/views/alternatives/alternatives.css` — `al-flows` grid (3 columns, 1 under the page's existing mobile breakpoint), card accents per flow, using existing tokens.

**Verification:**

> Run: `yarn nx run web-explorer:lint` and `:typecheck`
> Expected: both pass.

### Step 4 — Web Explorer page: wire the section in

Depends on Step 3.

**Changes:**

- `apps/web-explorer/src/views/alternatives/AlternativesHub.tsx` — add the section first (`aria-labelledby="al-flow"`), renumber the kickers to 02, 03, 04, and update the component's doc comment.

**Verification:**

> Run: `yarn nx run web-explorer:build` then `yarn nx run web-explorer:e2e`
> Expected: build, site and bundle checks pass; Step 1 cases are green; the whole e2e suite (agent-accessibility and WCAG baseline included) passes.
>
> Or: `yarn nx run web-explorer:preview`, open `http://localhost:4173/artisyn-implementation-harness/harness/` and confirm the section sits above Concepts, on desktop and at phone width.

### Step 5 — Docs: align the lifecycle overview pages

Independent of Steps 2 to 4.

**Changes:**

- `docs/Harness/03 Lifecycles/00 Overview.md` and `docs/Engineering Guide/Lifecycles/00 Overview.md` — replace the "Any ticket → Dev lifecycle always" row with a small-change row ("No lifecycle: just ask") and a ticket row ("Dev"); add one sentence after "Design is optional" for the no-lifecycle case.

**Verification:**

> Run: `grep -n "Dev lifecycle always" "docs/Harness/03 Lifecycles/00 Overview.md" "docs/Engineering Guide/Lifecycles/00 Overview.md"`
> Expected: no matches; `grep -n "No lifecycle"` matches in both. `node docs/.og/cli.mjs index --dir . --doc <path>` succeeds for each.
