---
type: Design Report
title: GH-42 Operational Graph Storage for Team Collaboration
description: Record the design of mergeable authored graph edges and the upgrade path for harness consumers.
tags: [operational graph, authored edges, storage]
generated: { by: process:design-context, at: 2026-12-02T01:33:57Z }
updated: { by: process:design-context, at: 2026-12-02T01:33:57Z }
---

# Design Report — GH-42 Operational Graph Storage for Team Collaboration

## Context

| Field               | Value                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Track               | Product                                                                                                                                          |
| Source docs         | `docs/Harness/`                                                                                                                                  |
| Dest docs           | `docs/Harness/07 Operational Graph/`                                                                                                             |
| Stories root        | `docs/Stories/product-design/`                                                                                                                   |
| Subfolder           | `07 Operational Graph`                                                                                                                           |
| Architect agent     | `@product-architect`                                                                                                                             |
| Writer agent        | `@docs-writer`                                                                                                                                   |
| Implementation note | This repo owns the canonical harness payload and both web consumers. Downstream installs need a data-preserving update via the shipped workflow. |
| Task tracking       | Codex native plan, mirrored in this report                                                                                                       |

[GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42) proposes storing authored edges in sorted TSV with Git's union merge driver and ignoring generated SQLite and Mermaid output. The developer asked to compare CSV, TSV and JSON, assess migration and patch distribution, and retire `graph.mmd`. The two dogfood web views use the input selected in Decision 1. Their CI assets belong to this repository's site bundle. The ticket also covers rebuilding stale and missing caches, validating and pruning edges, migration equivalence, downstream update and release notes.

## State

```yaml
current_stage: evaluate
completed_stages: [context-gathering, ceremony, frame, research]
selected_artifacts: []
next_action: Resolve viability questions. Use the edge format selected in Decision 1 as input to the dogfood web evaluation.
context_fingerprint: GH-42|Product|07 Operational Graph|authored-edge-format-migration-patch-web
```

## Evidence

| Source                                                                                                        | Read at stage     | Relevant decision or constraint                                                                                                                                                                                                                                                     | Reference/version                                                               |
| ------------------------------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42)                                  | context-gathering | Open. Binary conflicts can discard authored edges. The baseline proposes TSV with union merges.                                                                                                                                                                                     | Ticket                                                                          |
| `docs/Harness/07 Operational Graph/00 Overview.md`                                                            | context-gathering | The storage and build model belongs to the portable Operational Graph.                                                                                                                                                                                                              | Product docs                                                                    |
| `docs/Harness/07 Operational Graph/02 Storage and Build Model.md`                                             | context-gathering | SQLite carries authored and computed rows. Stable document IDs live in Markdown. Existing databases have a v0 to v1 compatibility path.                                                                                                                                             | Schema v1                                                                       |
| `docs/Harness/07 Operational Graph/03 Visualization Model.md`                                                 | context-gathering | Mermaid and Web Docs consume the SQLite graph. Web Explorer Dogfood consumes a separate authored-edge JSON export.                                                                                                                                                                  | Product docs                                                                    |
| `docs/Harness/07 Operational Graph/04 Graph Explorer.md`                                                      | context-gathering | Web Docs uses sql.js and has a static table fallback.                                                                                                                                                                                                                               | Product docs                                                                    |
| `docs/Harness/07 Operational Graph/05 Knowledge Base Format.md`                                               | context-gathering | Frontmatter IDs stay stable through moves, including story archival.                                                                                                                                                                                                                | OKF 0.2                                                                         |
| `docs/Harness/09 Distribution/02 Update.md`                                                                   | context-gathering | Consumer update runs patch apply and then reindex after OG changes. Earlier updates already coordinate graph and docs migration.                                                                                                                                                    | Product docs                                                                    |
| `.agents/skills/implementation-harness/references/reindex-graph.md`                                           | context-gathering | The graph query succeeded, but newer Markdown made the index stale under the documented check. Context used direct file search and reads.                                                                                                                                           | Local skill                                                                     |
| `.agents/skills/implementation-harness/references/patch/05-patch-apply.md`                                    | context-gathering | Patch apply tells consumers to reindex after OG changes. Migration runs outside patch apply.                                                                                                                                                                                        | Local skill                                                                     |
| `.agents/skills/implementation-harness/references/patch/06-patch-state.md`                                    | context-gathering | The payload supports textual diffs and explicit deletions. Binary updates are unresolved.                                                                                                                                                                                           | Local skill                                                                     |
| `docs/.og/cli.mjs`                                                                                            | context-gathering | Reindex recomputes mirrors and keyword edges, reports authored edges touching pruned docs, and preserves some legacy out-of-scope rows until their IDs are removed.                                                                                                                 | Current checkout                                                                |
| `apps/web-docs/.vitepress/config.ts`                                                                          | context-gathering | VitePress copies the build's SQLite asset into the published output.                                                                                                                                                                                                                | Current checkout                                                                |
| `apps/web-explorer/scripts/export-dogfood-graph.mjs`                                                          | context-gathering | The export reads nodes and only authored edges from SQLite.                                                                                                                                                                                                                         | Current checkout                                                                |
| Read-only SQLite queries against the repo graph and canonical seed                                            | context-gathering | Repo graph has 258 authored and 2,507 derived edges. The canonical seed has zero edges. Both are schema v1.                                                                                                                                                                         | Current checkout                                                                |
| [Git attributes](https://git-scm.com/docs/gitattributes.html) and local `git merge-file --union` fixtures     | context-gathering | Same-gap additions produced unsorted rows. Deleting a row on one branch and adding a neighboring row on the other silently restored the deleted row. Carry deletion semantics into evaluation.                                                                                      | Two synthetic merge fixtures                                                    |
| [Authored Edge Format and Git Merge Behavior](<01 Research - Authored Edge Format and Git Merge Behavior.md>) | research          | Across four text encodings, default text flagged the adjacent deletion overlap and union restored the deleted row. A separate JSON array append fixture produced invalid JSON with a successful union exit.                                                                         | Git 2.39.3 synthetic fixtures                                                   |
| [Migration and Downstream Patch Cutover](<01 Research - Migration and Downstream Patch Cutover.md>)           | research          | The 4.2 bundle sequence deploys tooling. The tagged CLI fixture advanced the schema before OKF was complete, and `pending: false` did not detect a reintroduced retired edge type. Check the documents and the authored edges before the 4.6 storage switch.                        | 4.2.0 manifests and tagged CLI fixture                                          |
| [Browser Graph Delivery](<01 Research - Browser Graph Delivery.md>)                                           | research          | Decision 1 supplies the input format. The web decision compares CI conversion to CSV, JSON, or SQLite with passing that input through unchanged for both dogfood sites. The checked-in Dogfood JSON had 24 fewer node IDs and 33 fewer authored edges than the stale SQLite sample. | Local consumer code, read-only artifact comparison, and developer clarification |
| [Graph build](../../../../../docs/.og/cli.mjs) and revised [Frame](<00 Frame.md>)                             | research          | The IDE mindmap groups documents by tier and draws no edges. The revised scope retires it and covers both web views. Test whether either site build can serve the tracked authored-edge data unchanged, and whether both can draw complete graphs from browser-ready inputs.        | Current implementation and developer direction                                  |

## Status

| Field  | Value                                                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ticket | GH-42                                                                                                                                                                               |
| Branch | `docs/gh-42-operational-graph-storage`                                                                                                                                              |
| Status | Research approved.                                                                                                                                                                  |
| Phase  | 🎯 Context Gathering ✅ · 🚀 Ceremony ✅ · 📋 Frame ✅ · 🔍 Research ✅ · 🏗 Evaluate 🔄 · 📦 Solution ⏳ · 🔎 Review ⏳ · 💬 Address Feedback ⏳ · 📤 Publish ⏳ · 🏁 Completion ⏳ |

Ceremony verified that the backlog ticket was assigned to the authenticated user and met tracker readiness. The scrum-master moved it to In Progress (design) and verified that it remained open and assigned to antonioMerkulov.

## Stage Metrics

<!-- design-metrics:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 29m 16s · Wait to date: 7h 3m 40s (closed 7h 3m 40s + current 0s) · Unclassified: 10h 48m 50s

| Stage                         | Started (UTC)            | Completed (UTC)          | Elapsed     | Work    | Wait       | Input tokens | Output tokens | Coverage            | Attempts | Failed checks |
| ----------------------------- | ------------------------ | ------------------------ | ----------- | ------- | ---------- | ------------ | ------------- | ------------------- | -------- | ------------- |
| context-gathering (completed) | 2026-12-02T01:34:02.132Z | 2026-12-02T01:36:03.365Z | 2m 1s       | 0s      | 2m 1s      | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| ceremony (completed)          | 2026-12-02T01:36:03.449Z | 2026-12-02T01:38:54.848Z | 2m 51s      | 2m 2s   | 49s        | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| frame (completed)             | 2026-12-02T01:38:54.897Z | 2026-12-02T12:46:20.170Z | 11h 7m 25s  | 2m 37s  | 16m 11s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| research (active)             | 2026-12-02T12:46:20.232Z | unavailable              | unavailable | 24m 36s | 6h 44m 38s | unavailable  | unavailable   | from_tracking_start | 5        | 0             |
| evaluate (pending)            | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| solution (pending)            | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| review-gate (pending)         | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| address-feedback (pending)    | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| publish (pending)             | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| completion (pending)          | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             |

<!-- design-metrics:end -->

## Assumptions

_Classifications approved in Research (2026-12-02)._

| ID  | Open question                                                                                                                        | V/E | Answer / status                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | Format and merge. Must hosted pull requests merge independent same-gap inserts without conflict?                                     | (V) | Open with the developer. Default text depends on a separated-gap acceptance case. Verify custom driver support on the required merge path, or confirm that local resolution is acceptable.                    |
| M2  | Format and merge. Which delimiter and control characters must the format preserve from legacy IDs?                                   | (E) | Open with the Operational Graph maintainer. Sample canonical data and add legacy ID fixtures. Choose field restrictions or reversible escaping from the evidence.                                             |
| C1  | Migration. Must 4.6 support a direct upgrade from pre-4.2, or can those projects use a verified 4.2 OKF migration first?             | (V) | Open with the release maintainer and developer. The intermediate path depends on access to 4.2 tooling and a verified end-to-end run. Check document migration, configuration, and authored edges separately. |
| C2  | Migration. How long do we keep the snapshot, and how do we recover after edits begin in text?                                        | (E) | Open with the Operational Graph maintainer. Use interruption and downgrade fixtures to define retention and recovery while preserving project edits.                                                          |
| B1  | Browser delivery. Can both dogfood sites read the selected input and construct their complete graphs without a CI format conversion? | (V) | Open with the Web Docs and Web Explorer maintainers. Verify byte-for-byte serving, document nodes, authored edges in both views, and derived edges in Web Docs. Partial reuse is still measurable.            |
| B2  | Browser delivery. What are the CI conversion and browser costs at representative graph sizes?                                        | (E) | Open with the Web Docs and Web Explorer maintainers. Compare build work, transfer, decoding, and rendering at equivalent per-view graph coverage.                                                             |

## WAF Assessment

<!-- Append dated blocks here. -->

## Gate

- Approver: —
- Draft MR: —
- Approved: —
- Decline reason: —

## Efforts

| Date       | Phase    | Notes                                                                                                                                                                          |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-02 | Frame    | Developer approved nine known requirements and four proposed requirements.                                                                                                     |
| 2026-12-02 | Research | Product architect researched 12 options across edge storage, migration, and dogfood web delivery. Developer approved the revised Frame, options, and question classifications. |

## Implementation Tickets

| Ticket | Summary | Tracker |
| ------ | ------- | ------- |
