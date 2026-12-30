---
type: Implementation Report
title: 'GH-69: Web Explorer Accessibility Debt — Report'
description: Living implementation report for GH-69, clearing the Web Explorer WCAG 2.2 AA baseline and Known limitations
tags: [dev, web-explorer, accessibility]
generated: { by: process:dev-context, at: 2026-12-30T15:53:42Z }
updated: { by: process:dev-context, at: 2026-12-30T15:53:42Z }
---

# GH-69: Web Explorer Accessibility Debt — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | [GH-69](https://github.com/DataArt/artisyn-implementation-harness/issues/69)                                   |
| Branch | `feat/gh-69-web-explorer-accessibility-debt`                                                                   |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan ✅ · 🔨 Implement 🔄 · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                   | How found                 | What it supplied                                                                                            | Gaps                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [GH-69](https://github.com/DataArt/artisyn-implementation-harness/issues/69)                                             | Tracker (`@scrum-master`) | Summary, parts A–E, Lighthouse element list, edge cases, 8 ACs, related GH-25/40/41                         | Approach "not yet discussed"; open question on Web Docs palette; no comments, no Confluence links |
| Developer message `/dev GH-69` and sign-off answers                                                                      | Developer                 | Run the full lifecycle; Web Explorer palette only; every Mermaid diagram in scope; banner fix on both sites | —                                                                                                 |
| `apps/web-explorer/e2e/wcag-baseline.json`                                                                               | Named in ticket           | 18 pages; 153 `color-contrast`, 4 `nested-interactive`, 17 `target-size`, 7 `label-content-name-mismatch`   | Matches the ticket's counts                                                                       |
| `apps/web-explorer/e2e/routes.ts`                                                                                        | Search                    | Live routes; `/docs-flow/` and `/inside-the-loop/` are retired paths                                        | Ticket and `ACCESSIBILITY.md` use the old page names                                              |
| `ACCESSIBILITY.md` → Known limitations                                                                                   | Named in ticket           | Six limitations, four of them part D                                                                        | Names "Docs flow" and "Inside the loop", now Knowledge Flow and Team Adoption Path                |
| `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Web/Accessibility.md`                                         | Named in ticket           | NFR-A1, A2, A7, A10, A14, A16, A17, A18, A22 text and status rows                                           | NFR-A7 marked met, which Lighthouse contradicts                                                   |
| `docs/Target Architecture (HLD)/README.md`, `v1/Containers/`                                                             | Search                    | Containers in scope: Web Explorer, Web Docs (Mermaid), Analytics (`libs/site-consent`)                      | —                                                                                                 |
| `docs/Stories/design/approved/[DESIGN-20261121-UU4L] Web Explorer Next.js Static Export/impl/2-report.md` → RF-055, TD-2 | Named in ticket           | Origin of the baseline; accent `#7C6CF0` measures 3.9–4.2:1                                                 | Uses `/docs-flow/` and older counts (148 elements)                                                |
| `apps/web-explorer/src/components/SkipLink.tsx`, `<main>` elements under `src/`                                          | Search                    | Skip link `href="#main"`; no page has `id="main"` (landing uses `id="top"`)                                 | Likely cause of the Lighthouse skip-link failure; not yet proven                                  |
| `apps/web-explorer/src/charts/InsideLoopMap.tsx`, `src/views/harness/knowledge-flow/flow.ts`                             | Search                    | The two React Flow diagrams                                                                                 | —                                                                                                 |
| `docs/**/*.md` Mermaid count                                                                                             | Search                    | ~77 permanent docs (189 with Stories) contain Mermaid                                                       | Scope of the part D text equivalents is open                                                      |
| `docs/System Architecture (LLD)/Web Explorer/00. Overview.md`, `03. Pages and Design System.md`, `04. Test Targets.md`   | Search                    | LLD homes for skip link, design tokens, baseline ratchet                                                    | Read headers only; deep read in Plan                                                              |
| Operational graph `search --term accessibility`                                                                          | Graph query               | Returned only guide/story docs, not the NFR or LLD pages                                                    | Fell back to grep/glob                                                                            |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

| #   | Step                                                     | Status     | Notes | Test | Docs |
| --- | -------------------------------------------------------- | ---------- | ----- | ---- | ---- |
| 1   | Tests: red cases for the Web Explorer outcomes           | ⏳ Pending |       |      |      |
| 2   | Web Explorer: Lighthouse accessibility gate              | ⏳ Pending |       |      |      |
| 3   | Web Explorer: skip link target                           | ⏳ Pending |       |      |      |
| 4   | Web Explorer: contrast tokens and shared widgets         | ⏳ Pending |       |      |      |
| 5   | Web Explorer: page palettes and colour review            | ⏳ Pending |       |      |      |
| 6   | Web Explorer: Knowledge Flow nodes                       | ⏳ Pending |       |      |      |
| 7   | Web Explorer: hero terminal pause                        | ⏳ Pending |       |      |      |
| 8   | Web Explorer: text versions of the React Flow diagrams   | ⏳ Pending |       |      |      |
| 9   | Analytics: banner on short viewports and focus clear     | ⏳ Pending |       |      |      |
| 10  | Web Docs: diagram text check                             | ⏳ Pending |       |      |      |
| 11  | Docs: Mermaid text versions in Target Architecture (HLD) | ⏳ Pending |       |      |      |
| 12  | Docs: Mermaid text versions in System Architecture (LLD) | ⏳ Pending |       |      |      |
| 13  | Docs: Mermaid text versions in Harness                   | ⏳ Pending |       |      |      |
| 14  | Docs: Mermaid text versions in Engineering Guide         | ⏳ Pending |       |      |      |
| 15  | Web Explorer: remove the WCAG ratchet                    | ⏳ Pending |       |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 18m 21s · Wait: 7m 21s · Unclassified: 12s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait  | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ------ | ----- | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-30T15:53:34.706Z | 2026-12-30T16:01:03.065Z | 7m 28s      | 1m 27s | 6m 1s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-30T16:01:14.563Z | 2026-12-30T16:02:43.934Z | 1m 29s      | 48s    | 42s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | 2026-12-30T16:02:43.986Z | unavailable              | unavailable | 16m 6s | 38s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s     | 0s    | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s     | 0s    | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s     | 0s    | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s     | 0s    | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 24 · open 4 · PR findings 0 · critical 0 · debt 1 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 18m 21s · Wait: 7m 21s · Unclassified: 12s

| Step | Started (UTC) | Completed (UTC) | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---- | ------------- | --------------- | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |

<!-- dev-metrics-step:end -->

## Review Findings

| ID     | Stage | Origin     | Kind        | Deviation type | Severity | Classification | Finding                                                                                                                          | Evidence                                                                                                                                                       | Resolution | TD   | Decision                                                                                                                                                                  |
| ------ | ----- | ---------- | ----------- | -------------- | -------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-001 | plan  | plan-audit | design      | —              | high     | introduced     | Team Adoption Path text version would live inside the `ssr: false` map, so it is missing from the exported HTML (NFR-A2, NFR-18) | `TeamAdoptionPathHub.tsx:13-19`                                                                                                                                | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 8 renders it in `TeamAdoptionPathHub.tsx`; AC-6 adds a JavaScript-off case                                             |
| RF-002 | plan  | plan-audit | design      | —              | high     | introduced     | New `--accent-text` would clash with existing `--accentText` (text on the accent) (NFR-DS1)                                      | `styles.css:5`                                                                                                                                                 | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Token renamed `--accent-ink`                                                                                                |
| RF-003 | plan  | plan-audit | design      | —              | medium   | introduced     | `#A99FF7` would live twice (`--harness-tone` and the new token); raw literals in touched rules (NFR-DS1, NFR-DS3)                | `styles.css:27-28`, `article.css`, `concept-shell.css`                                                                                                         | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 4 points `--harness-tone` at `--accent-ink`, tokenises touched literals, lists leftovers as DS3 debt                   |
| RF-004 | plan  | plan-audit | design      | —              | low      | advisory       | Theme parity: no new `--consent-*` input may be added without both apps mapping it (NFR-DS2)                                     | Design System.md, Shared consent banner row                                                                                                                    | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 9 states no new input token                                                                                            |
| RF-005 | plan  | plan-audit | design      | —              | low      | advisory       | Contrast must be measured on the rendered (composited) background, incl. selected states (NFR-A1)                                | Accessibility.md NFR-A1                                                                                                                                        | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 4 measures each pair on its composited background                                                                      |
| RF-006 | plan  | plan-audit | deviation   | extension      | medium   | introduced     | `--artisyn-consent-height` is a lib output, reversing the read-only token contract                                               | Design System.md Scope                                                                                                                                         | open       | —    | Planned in `1-plan.md` (auto-applied, no scope change); verified in Document: Plan names it a runtime measurement; consumed with a `0px` fallback; docs listed in AC-12   |
| RF-007 | plan  | plan-audit | design      | —              | medium   | introduced     | Step 9 described existing scroll-padding as new; risk of a second writer                                                         | `banner.ts:56-60`, `keepFocusClear`                                                                                                                            | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 9 only adds the property beside `reserve()` and removes it in `hide()`                                                 |
| RF-008 | plan  | plan-audit | bug         | —              | medium   | introduced     | Padding on `.modal` would not lift the modal box above the banner (AC-9)                                                         | `styles.css:197-198`                                                                                                                                           | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Padding moved to `.modal-backdrop` with `calc(40px + var(--artisyn-consent-height, 0px))`                                   |
| RF-009 | plan  | plan-audit | docs        | —              | low      | advisory       | Compact banner adds raw values to the accepted NFR-DS3 gap                                                                       | Design System.md NFR-DS3 evidence (2026-12-29)                                                                                                                 | open       | —    | Planned in `1-plan.md` (auto-applied, no scope change); verified in Document: AC-12 records the new values in that row                                                    |
| RF-010 | plan  | plan-audit | design      | —              | medium   | introduced     | AC-8 claimed e2e for Web Docs, which has no e2e                                                                                  | `apps/web-docs/project.json`                                                                                                                                   | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: AC-8 Web Docs half is a recorded manual check                                                                               |
| RF-011 | plan  | plan-audit | bug         | —              | medium   | introduced     | Check script outside the Web Docs Nx inputs would give stale cached passes                                                       | `apps/web-docs/project.json` `namedInputs.default`                                                                                                             | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 10 adds `scripts/ci/check-diagram-text*.mjs` to the inputs                                                             |
| RF-012 | plan  | plan-audit | design      | —              | low      | advisory       | Check exclusion list and fence parsing need safeguards                                                                           | `config.ts:87` `srcExclude`                                                                                                                                    | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 10 adds a list-parity case and nested/indented fence cases                                                             |
| RF-013 | plan  | plan-audit | performance | —              | info     | ruled-out      | 300 KB first-load budget not at risk; ~53 KB headroom (NFR-19)                                                                   | Performance.md NFR-19; `check-bundle-budget.mjs`                                                                                                               | accepted   | —    | Counter-evidence in the audit; Step 7 verification names the budget line                                                                                                  |
| RF-014 | plan  | plan-audit | design      | —              | high     | introduced     | Lighthouse accessibility category is unsized beyond `/`; may fail audits axe does not gate (e.g. heading order, NFR-A12)         | Accessibility.md NFR-A12; Step 2 ran `/` only                                                                                                                  | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 2 runs all routes and lists failures; pass rule defined; any extra audit is a Step 2 decision: fix here or defer as TD |
| RF-015 | plan  | plan-audit | docs        | —              | medium   | introduced     | Ratchet removal and the other fixes leave stale statements across HLD, LLD, README, terminology and agent files                  | Accessibility.md intro/A2/A8/A17/A18/Flows; Web Explorer HLD; `apps/web-explorer/README.md:63-66`; `07 Terminology.md:58`; `.claude/agents/web-explorer.md:29` | open       | —    | Planned in `1-plan.md` (auto-applied, no scope change); verified in Document: AC-12 lists every doc                                                                       |
| RF-016 | plan  | plan-audit | improve     | —              | low      | advisory       | Removing the ratchet meets NFR-A18 more strictly; no conflict                                                                    | Accessibility.md NFR-A18                                                                                                                                       | accepted   | —    | Counter-evidence in the audit; None needed beyond AC-12 doc updates                                                                                                       |
| RF-017 | plan  | plan-audit | bug         | —              | medium   | introduced     | Step 15 could drop the `AGENT_RULES` case along with the ratchet                                                                 | `agent-accessibility.spec.ts` AGENT_RULES                                                                                                                      | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 15 keeps it unchanged                                                                                                  |
| RF-018 | plan  | plan-audit | docs        | —              | medium   | introduced     | Text-version rule missing from doc principles; the blocks would count against line budgets                                       | `01 Principles.md:37,206`                                                                                                                                      | open       | TD-1 | Planned in `1-plan.md` (auto-applied, no scope change); verified in Document: Document stage amends project Principles; canonical copy out of scope with follow-up        |
| RF-019 | plan  | plan-audit | docs        | —              | low      | introduced     | Steps 11–14 did not re-index edited docs                                                                                         | CLAUDE.md, work outside a ticket                                                                                                                               | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Each step bumps `updated` and runs `og index`                                                                               |
| RF-020 | plan  | plan-audit | docs        | —              | low      | introduced     | `<main>` count was 30 (29 real); `#top` move unverified                                                                          | grep of `src/`                                                                                                                                                 | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Count corrected; `#top` has no links, replaced                                                                              |
| RF-021 | plan  | plan-audit | design      | —              | medium   | introduced     | Step 9 now edits `src/styles.css`, shared with Steps 4 and 7, but the plan said it shared no file                                | `1-plan.md` step map note                                                                                                                                      | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 9 depends on Step 7; note corrected                                                                                    |
| RF-022 | plan  | plan-audit | docs        | —              | low      | introduced     | No AC tracked the `01 Principles.md` text-version rule (RF-018)                                                                  | `1-plan.md` AC-12                                                                                                                                              | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: added to AC-12; canonical follow-up is TD-1                                                                                 |
| RF-023 | plan  | plan-audit | docs        | —              | low      | introduced     | AC-12 left out NFR-A12, which the Lighthouse category partly covers                                                              | Accessibility.md NFR-A12                                                                                                                                       | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: A12 added to AC-12                                                                                                          |
| RF-024 | plan  | plan-audit | design      | —              | low      | introduced     | `--harness-tone` follows `--accent-ink`, so a different shade recolours other pages                                              | `styles.css` `--harness-tone` users                                                                                                                            | fixed      | —    | Auto-applied to `1-plan.md`, no scope change: Step 5 screenshots cover those pages when the shade changes                                                                 |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Implementation Notes

_Added for every step — a brief confirmation for smooth steps, detailed notes for surprises, workarounds, or decisions made._

- **Ceremony (2026-12-30):** GH-69 moved from New (`idea`) to In Progress (`development`) by `@scrum-master` after the developer's explicit yes; the assignee (Anton Merkulov) is unchanged. The branch `feat/gh-69-web-explorer-accessibility-debt` was cut from `main` at `6f00725`.

## Tech Debt

| #    | Description                                                                                                                                      | Type    | Tracker | Finding | Owner     | Next action                                                                                                       |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------- | ------- | --------- | ----------------------------------------------------------------------------------------------------------------- |
| TD-1 | The shipped canonical `01 Principles.md` and the canonical template docs do not carry the Mermaid text-version rule; harness scope, out of GH-69 | cleanup | —       | RF-018  | Developer | Carry the rule into `skills/implementation-harness/canonical/` in a harness change (offer a ticket at Completion) |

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
