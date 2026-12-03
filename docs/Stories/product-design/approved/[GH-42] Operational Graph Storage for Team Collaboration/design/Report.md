---
id: 3c5258d2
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
current_stage: publish
completed_stages:
  [context-gathering, ceremony, frame, research, evaluate, solution, review-gate, address-feedback]
selected_artifacts:
  - Architecture.md
  - Design - Authored Edge Format and Git Merge Behavior.md
  - Design - Migration and Downstream Patch Cutover.md
  - Design - Browser Graph Delivery.md
  - Stack.md
  - Efforts.md
next_action: Publish the self-approved design to product documentation.
context_fingerprint: GH-42|Product|07 Operational Graph|authored-edge-format-migration-patch-web
```

## Solution scope and concern scan

| Concern                                  | Applicability and owning artifact                                                                                                                                                                                 |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Boundaries and behavior                  | Material. Architecture covers the project-owned edge file, downstream patch, and both independent dogfood builds. Browser Design preserves the graph views and document list.                                     |
| Data and compatibility                   | Material. Edge and Migration Design cover stable IDs, validation, the historical OKF upgrade, the 4.6 storage switch, and retirement of `graph.mmd`. Browser Design replaces the SQLite asset with JSON.          |
| Reliability and operations               | Material. Architecture and Design cover merge conflicts, atomic writes, stale caches, migration recovery, failure before publication, and clean site builds. Efforts owns sequencing and release proof.           |
| Security, performance, and accessibility | Material. Browser Design references existing site policies and requires public field projection, current accessibility behavior, and asset and rendering checks. Migration Design keeps recovery snapshots local. |
| Cost and licensing                       | Informational. Stack records native JSON and the browser SQL runtime removal. Existing build and hosting budgets continue to apply.                                                                               |
| Compliance and infrastructure            | No new applicability. The same public GitHub Pages routes, site policies, and release channels apply.                                                                                                             |

Selected Architecture for cross-boundary contracts, three Design companions for implementation behavior, Stack for the browser dependency change, and Efforts for staged delivery. A separate data model or migration artifact is unnecessary because the corresponding Design companion covers each.

The developer clarified three boundaries. Reuse existing document IDs and their current ownership. Generate web JSON in the existing Nx site build targets, which CI already runs. Apply the tracked legacy SQLite deletion only after migration is verified.

The independent review verified safe JSON rendering and the staged conversion that protects legacy SQLite and divergent TSV. The updated design preserves the current document IDs and graph filters. Migration still checks the full internal graph. The cleanup patch retires legacy tracked SQLite, and the CLI keeps its ignored derived cache under EC4.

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
| [Graph build](../../../../../../docs/.og/cli.mjs) and revised [Frame](<00 Frame.md>)                          | research          | The IDE mindmap groups documents by tier and draws no edges. The revised scope retires it and covers both web views. Test whether either site build can serve the tracked authored-edge data unchanged, and whether both can draw complete graphs from browser-ready inputs.        | Current implementation and developer direction                                  |
| Local Git merge fixture                                                                                       | evaluate          | Default text merging retained separated edits, including a deletion and a distant addition. Same-gap additions and a deletion next to an addition produced explicit conflicts.                                                                                                      | Git 2.39.3 temporary commits and `merge-tree --write-tree`                      |

## Status

| Field  | Value                                                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ticket | GH-42                                                                                                                                                                               |
| Branch | `docs/gh-42-operational-graph-storage`                                                                                                                                              |
| Status | ✅ Complete                                                                                                                                                                         |
| Phase  | 🎯 Context Gathering ✅ · 🚀 Ceremony ✅ · 📋 Frame ✅ · 🔍 Research ✅ · 🏗 Evaluate ✅ · 📦 Solution ✅ · 🔎 Review ✅ · 💬 Address Feedback ✅ · 📤 Publish ✅ · 🏁 Completion ✅ |

Ceremony verified that the backlog ticket was assigned to the authenticated user and met tracker readiness. The scrum-master moved it to In Progress (design) and verified that it remained open and assigned to antonioMerkulov.

## Stage Metrics

<!-- design-metrics:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1h 6m 21s · Wait to date: 7h 34m 21s (closed 7h 34m 21s + current 0s) · Unclassified: 11h 15m 30s

| Stage                         | Started (UTC)            | Completed (UTC)          | Elapsed     | Work    | Wait       | Input tokens | Output tokens | Coverage            | Attempts | Failed checks |
| ----------------------------- | ------------------------ | ------------------------ | ----------- | ------- | ---------- | ------------ | ------------- | ------------------- | -------- | ------------- |
| context-gathering (completed) | 2026-12-02T01:34:02.132Z | 2026-12-02T01:36:03.365Z | 2m 1s       | 0s      | 2m 1s      | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| ceremony (completed)          | 2026-12-02T01:36:03.449Z | 2026-12-02T01:38:54.848Z | 2m 51s      | 2m 2s   | 49s        | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| frame (completed)             | 2026-12-02T01:38:54.897Z | 2026-12-02T12:46:20.170Z | 11h 7m 25s  | 2m 37s  | 16m 11s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| research (completed)          | 2026-12-02T12:46:20.232Z | 2026-12-02T19:59:52.121Z | 7h 13m 32s  | 28m 53s | 6h 44m 38s | unavailable  | unavailable   | from_tracking_start | 5        | 0             |
| evaluate (completed)          | 2026-12-02T19:59:52.168Z | 2026-12-02T20:18:24.791Z | 18m 33s     | 7m 23s  | 11m 10s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| solution (completed)          | 2026-12-02T20:18:24.844Z | 2026-12-02T20:37:03.339Z | 18m 38s     | 3m 15s  | 3m 25s     | unavailable  | unavailable   | from_tracking_start | 2        | 0             |
| review-gate (completed)       | 2026-12-02T20:37:03.394Z | 2026-12-02T20:37:03.541Z | 0s          | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| address-feedback (skipped)    | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| publish (completed)           | 2026-12-02T20:37:03.595Z | 2026-12-02T21:19:17.617Z | 42m 14s     | 20m 1s  | 15m 8s     | unavailable  | unavailable   | from_tracking_start | 2        | 0             |
| completion (completed)        | 2026-12-02T21:19:17.685Z | 2026-12-02T21:30:13.542Z | 10m 56s     | 2m 9s   | 59s        | unavailable  | unavailable   | from_tracking_start | 1        | 0             |

<!-- design-metrics:end -->

## Assumptions

_Classifications approved in Research (2026-12-02)._

| ID  | Open question                                                                                                                        | V/E | Answer / status                                                                                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | Format and merge. Must hosted pull requests merge independent same-gap inserts without conflict?                                     | (V) | Developer prefers as much safe automatic merging as possible. Merge non-overlapping edits automatically. Raise a conflict for overlaps Git cannot reconcile safely and allow local resolution.                                   |
| M2  | Format and merge. Which delimiter and control characters must the format preserve from legacy IDs?                                   | (E) | Resolved in Solution: reversible escaping per Design - Authored Edge Format and Git Merge Behavior (Escapes). Legacy ID fixtures verify the round trip.                                                                          |
| C1  | Migration. Must 4.6 support a direct upgrade from pre-4.2, or can those projects use a verified 4.2 OKF migration first?             | (V) | Developer accepts the ordered patch path through 4.2. Verify that the historical tooling is available and that the full upgrade preserves authored edges before releasing 4.6. Patch receipts alone do not prove data migration. |
| C2  | Migration. How long do we keep the snapshot, and how do we recover after edits begin in text?                                        | (E) | Open with the Operational Graph maintainer. Use interruption and downgrade fixtures to define retention and recovery while preserving project edits.                                                                             |
| B1  | Browser delivery. Can both dogfood sites read the selected input and construct their complete graphs without a CI format conversion? | (V) | Direct delivery is conditional. Both sites must serve the original bytes and render their complete views, including derived edges in Web Docs. Partial reuse can still reduce build conversion work.                             |
| B2  | Browser delivery. What are the CI conversion and browser costs at representative graph sizes?                                        | (E) | Open with the Web Docs and Web Explorer maintainers. Compare build work, transfer, decoding, and rendering at equivalent per-view graph coverage.                                                                                |

## WAF Assessment

<!-- Append dated blocks here. -->

### WAF — Evaluate (2026-12-02)

The assessment covers strict TSV with default Git text merging. Older projects verify the 4.2 migration before switching storage in 4.6. CI-generated JSON is the baseline for this repository's two graph views. Serving unchanged graph inputs remains conditional on complete parity and comparable browser performance for both sites. [AWS Well-Architected Framework pillars](https://docs.aws.amazon.com/wellarchitected/latest/framework/the-pillars-of-the-framework.html)

| Pillar                 | Authored edge format                                                       | Migration and downstream patch cutover                             | Browser graph delivery                                                |
| ---------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Operational Excellence | 🟡 Verify hosted merge behavior and document local resolution.             | 🟡 Prove the ordered patch and migration path by channel.          | 🟡 Verify independent clean builds and composed asset paths.          |
| Security               | 🟢 Validate authored edge fields and endpoints before use.                 | 🟢 Keep the verified snapshot within the project.                  | 🟢 Project approved fields and edges into public assets.              |
| Reliability            | 🟡 Prove overlap resolution, legacy ID round trips, and serialized writes. | 🟡 Prove exact export, recovery, and retry after the switch.       | 🟡 Prove graph parity and the document list fallback.                 |
| Performance Efficiency | 🟢 Keep compact tracked rows and a fingerprint-checked JSON cache.         | 🟢 Only projects that still need OKF migration run both steps.     | 🟡 Measure transfer, decoding, and rendering at representative sizes. |
| Cost Optimization      | 🟢 Use Git and the local toolchain.                                        | 🟢 Reuse historical tools and migrate verified installations once. | 🟢 Use existing static builds and hosting.                            |
| Sustainability         | 🟢 Keep generated caches outside Git.                                      | 🟢 Retire generated files after verification.                      | 🟢 Publish scoped JSON without a browser SQL runtime.                 |

No unresolved architecture P1 items. The recommended paths require their verification checks before release or shipping the web changes.

The full findings and verification criteria are in [Authored Edge Format and Git Merge Behavior](<02 Evaluate - Authored Edge Format and Git Merge Behavior.md>), [Migration and Downstream Patch Cutover](<02 Evaluate - Migration and Downstream Patch Cutover.md>), and [Browser Graph Delivery](<02 Evaluate - Browser Graph Delivery.md>).

### WAF — Solution (2026-12-02)

The solution uses the existing Nx site builds, a small shared JSON adapter, and staged 4.6 patches. Verified migration authorizes the cleanup patch. [Solution Architecture](../solution/Architecture.md)

| Pillar                 | Rating | Strength                                                                                          | Verification                                                                        |
| ---------------------- | ------ | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Operational Excellence | 🟡     | Existing Nx entry points and ordered patches.                                                     | P2 · Verify standalone clean builds and upgrade recovery in the supported channels. |
| Security               | 🟢     | Allowlisted same-origin JSON, safe text and link handling, and existing CSP.                      | P2 · Test malicious labels, malformed paths, and external links.                    |
| Reliability            | 🟡     | Durable migration verification, a protected snapshot, safe retries, and a document list fallback. | P2 · Exercise crash and cleanup retries and verify full graph parity.               |
| Performance Efficiency | 🟡     | Browser JSON replaces SQL and WASM.                                                               | P2 · Measure both graph views and run the existing size and bundle gates.           |
| Cost Optimization      | 🟢     | Existing static hosting and CLI, with no new services.                                            | P3 · Measure graph generation time in each build.                                   |
| Sustainability         | 🟢     | Git excludes generated caches, and no graph command or browser view loads SQLite.                 | P3 · Measure duplicate generation work across the site builds.                      |

No unresolved architecture P1 items.

Estimates were skipped at the developer’s request. Review and feedback were skipped; the developer self-approved the design.

## Solution quality gate

The six selected artifacts cover EC1–EC13, the concern scan, and the agreed storage, upgrade, and browser behavior. The independent re-review passed after the author aligned output ownership and added cleanup retry checks. The AWS Well-Architected assessment found no unresolved P1 findings.

All relative links, Plain English lint, formatting, and diagram syntax checks passed. The installed Mermaid CLI could not start because Puppeteer is missing. Headless Chromium was blocked inside the sandbox, so the diagram check used the Mermaid parser.

## Gate

- Approver: developer (self-approved)
- Draft MR: skipped at developer request
- Approved: 2026-12-02 (developer self-approval)
- Decline reason: —

## Efforts

| Date       | Phase      | Notes                                                                                                                                                                                                                                          |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-02 | Frame      | Developer approved nine known requirements and four proposed requirements.                                                                                                                                                                     |
| 2026-12-02 | Research   | Product architect researched 12 options across edge storage, migration, and dogfood web delivery. Developer approved the revised Frame, options, and question classifications.                                                                 |
| 2026-12-02 | Evaluate   | Developer approved the recommendations and specified a small TSV-to-JSON build adapter to replace browser SQLite bundling. WAF found no unresolved architecture P1 items.                                                                      |
| 2026-12-02 | Frame      | During Publish the developer retired SQLite completely. EC2, EC4, EC6, EC7, EC13 and a Runtime constraint now require an ignored JSON cache and no SQLite after cutover.                                                                       |
| 2026-12-02 | Evaluate   | Cache rows, diagram and WAF Performance row updated for the JSON cache. Tracked SQLite stays a rejected option.                                                                                                                                |
| 2026-12-02 | Solution   | All six artifacts reworked for the JSON cache. Review settled the one-time `migrate-edges.mjs` script, the pre-authority gate, OKF `migrate` leaving edges alone, and a read-only `check`.                                                     |
| 2026-12-02 | Publish    | Self-approved by developer; docs updated: 07 Operational Graph (00–05, index), 09 Distribution (00 Overview, 02 Update, 03 Versioning and Releases, index), Engineering Guide Terminology. Documents Flow left unchanged at developer request. |
| 2026-12-02 | Completion | Implementation tickets skipped by developer. Story archived to `approved/`. Worklog 1h 5m on GH-42; label `design` → `development`, issue kept open for the build.                                                                             |

## Implementation Tickets

| Ticket | Summary | Tracker |
| ------ | ------- | ------- |

Implementation tickets were not published; the developer chose to skip them at Completion (2026-12-02). Three issues created by mistake before that decision (#50, #51, #52) were closed as not planned.
