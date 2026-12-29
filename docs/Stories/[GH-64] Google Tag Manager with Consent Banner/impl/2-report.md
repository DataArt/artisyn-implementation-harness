---
type: Implementation Report
title: 'GH-64: Google Tag Manager with Consent Banner — Report'
description: Living implementation report for GH-64, Tag Manager loaded after consent on Web Explorer and Web Docs
tags: [dev-report, web-explorer, web-docs, analytics, consent]
generated: { by: process:dev-context, at: 2026-12-29T08:38:25Z }
updated: { by: process:dev-context, at: 2026-12-29T08:38:25Z }
---

# GH-64: Google Tag Manager with Consent Banner — Report

| Field  | Value                                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| Ticket | [GH-64](https://github.com/DataArt/artisyn-implementation-harness/issues/64)                                   |
| Branch | `feat/gh-64-gtm-consent-banner`                                                                                |
| PR     | —                                                                                                              |
| Author | Anton Merkulov                                                                                                 |
| Status | 🔄 In Progress                                                                                                 |
| Phase  | 🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan 🔄 · 🔨 Implement ⏳ · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳ |

## Context Sources

| Source                                                                                                                                                                            | How found                      | What it supplied                                                                                                                                          | Gaps                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [GH-64](https://github.com/DataArt/artisyn-implementation-harness/issues/64)                                                                                                      | Tracker, via `@scrum-master`   | Summary, scope bullets, out of scope, 3 acceptance criteria, labels                                                                                       | Approach "not yet agreed"; no requirement links; no linked tickets or Confluence pages |
| Developer messages, 2026-12-29                                                                                                                                                    | Developer                      | GTM snippet with container `GTM-WH742PJQ`; choices: Tag Manager over direct GA4, consent banner, run as `/dev` with a ticket                              | Banner wording and privacy notice not discussed                                        |
| `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Well Architected/Security.md` (NFR-16, NFR-10)                                                                         | Search for CSP and NFR ids     | NFR-16's exact Web Explorer policy, "no third-party host" (decided 2026-11-22), its gates; NFR-10's Web Docs CSP mitigation                               | No privacy or consent requirement anywhere in the HLD                                  |
| `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Web/` (Accessibility, Performance, Agent Readiness)                                                                    | Folder listing                 | NFR-A rows the banner must meet; NFR-19 bundle budget; Lighthouse gates                                                                                   | —                                                                                      |
| `docs/Target Architecture (HLD)/v1/Containers/Web Explorer.md`, `Web Docs.md`                                                                                                     | HLD container index (Step 3.6) | Containers in scope; build variables are Nx cache inputs; Web Docs build-time config from the `web` environment                                           | —                                                                                      |
| `apps/web-explorer/scripts/post-export.mjs`, `check-site.mjs`                                                                                                                     | Code read                      | `buildPolicy` builds the per-page CSP; the gate rebuilds it and fails on any drift or any URL outside the site                                            | —                                                                                      |
| `apps/web-docs/.vitepress/config.ts`                                                                                                                                              | Code read                      | Web Docs CSP meta: `script-src 'self' 'unsafe-inline' https://giscus.app`, `connect-src 'self' https://giscus.app`                                        | —                                                                                      |
| [Google: Use a Content Security Policy](https://developers.google.com/tag-platform/security/guides/csp)                                                                           | Web fetch (Step 3.5)           | Hosts per directive for GTM and GA4 with and without Ads; nonce recommended, hash allowed; Custom JS variables need `'unsafe-eval'`                       | Google Signals not covered                                                             |
| [Google: Consent mode](https://developers.google.com/tag-platform/security/guides/consent), [concepts](https://developers.google.com/tag-platform/security/concepts/consent-mode) | Web fetch (Step 3.5)           | Basic mode blocks tags until the banner is answered; v2 consent types                                                                                     | —                                                                                      |
| Developer sign-off reply, 2026-12-29                                                                                                                                              | Developer                      | Defaults 1 to 4 accepted; asked for a privacy page referencing the DataArt Privacy Policy and a consent withdrawal mechanism                              | —                                                                                      |
| [DataArt Privacy Policy](https://www.dataart.com/dataart-privacy-policy)                                                                                                          | Developer link, web fetch      | Controller DataArt Enterprises Inc.; requests to privacy@dataart.com; consent may be withdrawn at any time; DataArt uses Usercentrics; updated 2026-12-08 | Served in Spanish; excludes DataArt sites "with their own data protection policy"      |
| Operational graph `search --term Content-Security-Policy`                                                                                                                         | Graph query (Step 3.7)         | Earlier GitHub Pages hosting design and story that set the CSP approach                                                                                   | Results were archived stories, no current doc beyond the NFRs above                    |

<!-- The one list of sources for this story. Context Gathering writes it
(references/01-context-gathering.md Step 4); later stages add a row when they read
a new source. One row per ticket, page, doc, code path, design artifact or developer
message actually read; link each. How found: tracker, graph query, search, link in
another source, developer, approved design. Gaps: unavailable, stale or conflicting
content, or a graph fallback to search. 0-intent.md links here instead of listing
sources. -->

## Progress

| #   | Step         | Status     | Notes | Test | Docs |
| --- | ------------ | ---------- | ----- | ---- | ---- |
| 1   | _Step title_ | ⏳ Pending |       |      |      |

<!--
Status values : ⏳ Pending · 🔄 Active · ✅ Done · ⚠️ Blocked · ⏭️ Skipped
Test / Docs   : ✅ done · — not applicable · (empty) = not yet run
-->

## Stage Metrics

<!-- dev-metrics-stage:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem stages without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 2m 4s · Wait: 15m 18s · Unclassified: 8s

| Stage      | Started (UTC)            | Completed (UTC)          | Elapsed     | Work  | Wait    | Input tokens | Output tokens | Coverage            | Attempts | Failed checks | Flags |
| ---------- | ------------------------ | ------------------------ | ----------- | ----- | ------- | ------------ | ------------- | ------------------- | -------- | ------------- | ----- |
| context    | 2026-12-29T08:38:41.125Z | 2026-12-29T08:56:02.050Z | 17m 21s     | 2m 3s | 15m 18s | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| ceremony   | 2026-12-29T08:56:10.413Z | unavailable              | unavailable | 1s    | 0s      | unavailable  | unavailable   | from_tracking_start | 1        | 0             | —     |
| plan       | unavailable              | unavailable              | unavailable | 0s    | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| implement  | unavailable              | unavailable              | unavailable | 0s    | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| test       | unavailable              | unavailable              | unavailable | 0s    | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| document   | unavailable              | unavailable              | unavailable | 0s    | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |
| completion | unavailable              | unavailable              | unavailable | 0s    | 0s      | unavailable  | unavailable   | from_tracking_start | 0        | 0             | —     |

Quality (recorded inventory): findings 0 · open 0 · PR findings 0 · critical 0 · debt 0 · tests written unavailable · latest failed cases unavailable · failed test runs 0. Counts describe recorded coverage, not a quality score; kind/severity/resolution breakdowns are in [stat.json](stat.json).
<!-- dev-metrics-stage:end -->

## Step Metrics

<!-- dev-metrics-step:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the step's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the step. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. **Flags** surfaces non-initial attempt triggers (🔁 retried/rework, 🔀 scope change, 🔓 reopened) and any failed check (⚠️), derived from recorded data — never a new judgment call — so a reader can scan for problem steps without parsing every row. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 2m 4s · Wait: 15m 18s · Unclassified: 8s

| Step | Started (UTC) | Completed (UTC) | Elapsed | Work | Wait | Input tokens | Output tokens | Coverage | Attempts | Failed checks | Flags |
| ---- | ------------- | --------------- | ------- | ---- | ---- | ------------ | ------------- | -------- | -------- | ------------- | ----- |

<!-- dev-metrics-step:end -->

## Review Findings

| ID  | Stage | Origin | Kind | Deviation type | Severity | Classification | Finding | Evidence | Resolution | TD  | Decision |
| --- | ----- | ------ | ---- | -------------- | -------- | -------------- | ------- | -------- | ---------- | --- | -------- |

<!-- One row per underlying issue; see patterns/review-gate.md. Empty means no recorded findings, not proof of review. -->

## Implementation Notes

_Added for every step — a brief confirmation for smooth steps, detailed notes for surprises, workarounds, or decisions made._

## Tech Debt

| #   | Description | Type | Tracker | Finding | Owner | Next action |
| --- | ----------- | ---- | ------- | ------- | ----- | ----------- |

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
