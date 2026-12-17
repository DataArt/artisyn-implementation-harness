---
type: Design Report
title: GH-38 Delivery Statistics Format
description: Record the design of what the harness emits as delivery statistics, and the consent and coverage questions that come with it.
tags: [delivery statistics, stat.json, lifecycle metrics, schema, consent]
generated: { by: process:design-context, at: 2026-12-16T19:40:08Z }
updated: { by: process:design-context, at: 2026-12-16T19:40:08Z }
---

# Design Report — GH-38 Delivery Statistics Format

## Context

| Field               | Value                                                                                                                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Track               | Product                                                                                                                                                                                                                                   |
| Source docs         | `docs/Harness/`                                                                                                                                                                                                                           |
| Dest docs           | `docs/Harness/10 Delivery Statistics/` _(proposed new subfolder)_                                                                                                                                                                         |
| Stories root        | `docs/Stories/product-design/`                                                                                                                                                                                                            |
| Subfolder           | `10 Delivery Statistics` _(proposed new subfolder — no existing section covers emitted delivery statistics)_                                                                                                                              |
| Architect agent     | `@product-architect`                                                                                                                                                                                                                      |
| Writer agent        | `@docs-writer`                                                                                                                                                                                                                            |
| Implementation note | The canonical recorder and schema live in this repo (`skills/implementation-harness/canonical/skills/{dev,design}/`), so `/dev` here is the expected next step; installed projects pick the change up through the shipped patch workflow. |
| Task tracking       | Claude Code native plan, mirrored in this report                                                                                                                                                                                          |

[GH-38](https://github.com/DataArt/artisyn-implementation-harness/issues/38) as filed proposes a container `apps/web-delivery-report` plus the statistics format it would read. The developer split that during Context Gathering: **this design covers only what the harness emits as delivery statistics.** The viewing application is separate work, and the developer settled its home at sign-off: a container in this repo (`apps/web-delivery-report`), run locally and reading `docs/Stories/` directly — the shape Log Hub and Implementation Harness E2E already use. Because producer and consumer share one repository, the format stays an internal file: it does not become a published cross-repository contract and carries no cross-repository compatibility guarantee. The viewer is its own Project-track ticket, raised at Completion.

The ticket's own framing is partly out of date: it states the format "does not exist yet". It does — `stat.json` schema v2, with a JSON Schema shipped in `canonical/`, and 23 populated files in this repo.

## State

```yaml
current_stage: research
completed_stages: [context-gathering, ceremony, frame]
selected_artifacts: []
next_action: 'Research decision 1: which gaps the format closes, and where cost data comes from.'
context_fingerprint: GH-38|Product|10 Delivery Statistics|stat-json-v3-coverage-consent
```

## Evidence

| Source                                                                                                 | Read at stage     | Relevant decision or constraint                                                                                                                                                                                              | Reference/version   |
| ------------------------------------------------------------------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| GH-38 tracker record                                                                                   | context-gathering | Title `feat: web-delivery-report …`; labels `enhancement`, `idea`; no assignee, no comments, no linked issues; 9 acceptance criteria, all unticked                                                                           | Fetched 2026-12-16  |
| `canonical/skills/dev/templates/stat.schema.json`                                                      | context-gathering | The format exists: JSON Schema draft 2020-12, 18 top-level properties, 14 required. Any change is a schema revision, not a new definition                                                                                    | schema_version 2    |
| `canonical/skills/design/templates/stat.schema.json`                                                   | context-gathering | Design variant carries `design_revision` but **no `quality` block** — design findings are not inventoried anywhere                                                                                                           | schema_version 2    |
| `.claude/skills/dev/patterns/metrics.md`                                                               | context-gathering | Records are a self-report, not runtime telemetry: without `wait start` the developer's reply time is recorded as work. Unknown measurements stay null, never zero                                                            | —                   |
| `docs/Stories/**/stat.json` (23 files)                                                                 | context-gathering | Observed coverage: tokens 0/23 (`token_coverage: unavailable` everywhere); `ticket_created_at` 3/23, so lead time is null; `quality` 14/23, all dev, 0 design; `unclassified` 14.2% overall but 75%/58%/56% in three stories | Measured 2026-12-16 |
| `docs/Stories/**/stat.json` — `author` field                                                           | context-gathering | 14 of 23 files carry a named person alongside per-stage timing, committed to the repo. No consent decision was ever recorded                                                                                                 | Measured 2026-12-16 |
| `docs/Harness/01 Explore/02 Feature Comparison.md`                                                     | context-gathering | Positioning constraint: "useful engineering evidence, not measured ROI or human-productivity scoring"; "measure approval burden; do not advertise unattended delivery"                                                       | —                   |
| `docs/Harness/01 Explore/03 Artisyn Capability Audit.md`                                               | context-gathering | Stage/step timing and rework/first-pass already rated M, with the caveat that interpretation needs denominator and coverage                                                                                                  | —                   |
| `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Well Architected/Operational Excellence.md` | context-gathering | NFR-OE1–OE4 already state DORA targets; verification says "compute from run history, merged pull requests and incident issues". OE2, OE3, OE4 carry **no current evidence** — nothing computes them                          | NFR-OE1–OE6         |
| `docs/Target Architecture (HLD)/v1/Containers/Log Hub.md`                                              | context-gathering | Precedent for opt-in local telemetry: explicit disclosure, loopback only, local scope, nothing committed. Contrast: `stat.json` is committed into the project's own repo and never uploaded                                  | —                   |
| `docs/Harness/05 Principles/00 Overview.md`                                                            | context-gathering | "Reduce scaffolding over time" — every ticket should be faster than the last. This is the claim statistics would make falsifiable                                                                                            | —                   |

## Status

| Field  | Value                                                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ticket | GH-38                                                                                                                                                                               |
| Branch | `docs/gh-38-delivery-statistics-format`                                                                                                                                             |
| Status | 🔄 In Progress                                                                                                                                                                      |
| Phase  | 🎯 Context Gathering ✅ · 🚀 Ceremony ✅ · 📋 Frame ✅ · 🔍 Research 🔄 · 🏗 Evaluate ⏳ · 📦 Solution ⏳ · 🔎 Review ⏳ · 💬 Address Feedback ⏳ · 📤 Publish ⏳ · 🏁 Completion ⏳ |

**Tracker state.** Ceremony could not transition GH-38. The authenticated GitHub token grants read-only access to issues, so adding `priority: medium`, `area: harness` and `design`, removing `idea`, and assigning the developer all failed with `Resource not accessible by personal access token`. The issue is still `enhancement` + `idea`, unassigned and open. The design proceeds on the branch regardless; the tracker does not reflect this work until the token gains `Issues: Read and write` and the transition is re-run.
---

## Stage Metrics

<!-- design-metrics:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 20m 43s · Wait to date: 11h 6m 12s (closed 11h 4m 44s + current 1m 28s) · Unclassified: 15m 52s

| Stage                         | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait       | Input tokens | Output tokens | Coverage | Attempts | Failed checks |
| ----------------------------- | ------------------------ | ------------------------ | ----------- | ------ | ---------- | ------------ | ------------- | -------- | -------- | ------------- |
| context-gathering (completed) | 2026-12-16T19:44:21.825Z | 2026-12-16T19:44:22.927Z | 1s          | 1s     | 0s         | unavailable  | unavailable   | partial  | 1        | 0             |
| ceremony (completed)          | 2026-12-16T19:44:23.546Z | 2026-12-16T19:52:56.588Z | 8m 33s      | 8m 33s | 0s         | unavailable  | unavailable   | partial  | 1        | 0             |
| frame (waiting)               | 2026-12-16T20:08:46.931Z | unavailable              | unavailable | 12m 9s | 11h 4m 44s | unavailable  | unavailable   | partial  | 1        | 0             |
| research (pending)            | unavailable              | unavailable              | unavailable | 0s     | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| evaluate (pending)            | unavailable              | unavailable              | unavailable | 0s     | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| solution (pending)            | unavailable              | unavailable              | unavailable | 0s     | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| review-gate (pending)         | unavailable              | unavailable              | unavailable | 0s     | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| address-feedback (pending)    | unavailable              | unavailable              | unavailable | 0s     | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| publish (pending)             | unavailable              | unavailable              | unavailable | 0s     | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| completion (pending)          | unavailable              | unavailable              | unavailable | 0s     | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |

<!-- design-metrics:end -->

## Assumptions

_Filled in during Research OQ triage. One row per open question answered or classified._

| #   | Open question | V/E | Answer / status |
| --- | ------------- | --- | --------------- |

---

## WAF Assessment

_Filled in during the Evaluate phase closing step and updated by any `patterns/waf-review.md` invocation._

---

## Gate

- Approver: —
- Draft MR: —
- Approved: —
- Decline reason: —

---

## Efforts

| Date       | Phase | Notes                                                                         |
| ---------- | ----- | ----------------------------------------------------------------------------- |
| 2026-12-17 | Frame | 4 known requirements, 4 proposed requirements accepted; 3 decisions confirmed |

---

## Implementation Tickets

_Filled in during Completion after implementation tickets are created._

| Ticket | Summary | Tracker |
| ------ | ------- | ------- |
