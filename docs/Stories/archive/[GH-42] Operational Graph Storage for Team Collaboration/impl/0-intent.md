---
id: 1318f808
type: Dev Intent
title: GH-42 Operational Graph Storage for Team Collaboration — Intent
description: What GH-42 must achieve, for whom, and where its edges are, before any plan.
tags: [operational graph, authored edges, storage]
generated: { by: process:dev-context, at: 2026-12-02T22:05:00Z }
updated: { by: process:dev-context, at: 2026-12-02T22:07:38Z }
---

# GH-42 — Intent

Ticket: [GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42) · Written 2026-12-02 · Sources: [2-report.md → Context Sources](2-report.md#context-sources)

**The approved design is the spec.** [solution/Architecture.md](<../../../product-design/approved/[GH-42] Operational Graph Storage for Team Collaboration/solution/Architecture.md>) and its five companions win over the ticket text where they differ. The differences are listed under "Constraints".

## Problem

The graph's SQLite file (`docs/.og/docs-operational-graph.sqlite`) conflicts on almost every team merge. Every doc change rewrites it. Git marks it `binary`, so someone must pick one side. But the file is not only generated. It holds about 254 authored edges (`references`, `impl-to-*`, `story-to-*`) that exist nowhere else. Picking a side silently drops the other branch's authored edges. `graph.mmd` is generated and committed, so it conflicts too.

## What better looks like

- Authored edges live in a tracked text file, `docs/.og/edges.tsv`. Git merges separate edits without a conflict. Real overlaps still show as a conflict, and a deleted edge stays deleted.
- No graph command uses SQLite. The CLI keeps an ignored JSON cache that rebuilds itself when missing, stale or corrupt.
- `graph.mmd` is gone.
- Both dogfood sites (Web Docs Graph Explorer and Web Explorer Dogfood) draw their graphs from JSON made at build time. The browser no longer loads SQLite or WASM.
- Installed projects upgrade through `patch apply` without losing an authored edge. A tooling patch, a verified migration (`migrate-edges.mjs`) and a separate cleanup patch, in that order.
- This repo is cut over the same way, and the rebuilt graph matches the old one edge for edge.
- `search`, `query` and `list` stay about as fast as today when nothing has changed.

## Who and what is affected

- Teams working on any harness project, this one included: fewer merge conflicts, no lost edges.
- Projects with the harness installed: a staged upgrade.
- Containers: the `implementation-harness` skill package (canonical `docs/.og/`, patches) and its **Harness Release Pipeline**; **Implementation Harness E2E** for tests; **Web Docs** and **Web Explorer** (graph data and views); **Web Portal** only checks the composed output. The work spans several containers, as the design intends.

## Out of scope

- Storing edges in each doc's frontmatter (rejected in the ticket).
- A per-clone custom merge driver (the ticket's optional stopgap).
- Changing document IDs, their ownership, or the OKF format.
- New CI or deploy workflows. The existing Nx build targets and composition stay.
- Implementation tickets: the developer chose not to split GH-42 at design Completion.
- Proving the pre-4.2 upgrade path (developer, Context sign-off).

## Constraints

- **Design over ticket**, where they differ:
  - Default Git text merging (`merge=text`), not `merge=union`. Union can bring back deleted edges.
  - An ignored JSON cache, not an ignored SQLite cache. No SQLite after cutover.
  - The one-time `migrate-edges.mjs` script does the export, not OKF `og migrate`. OKF `migrate` stops touching edges.
  - The TSV header is `from_id`, `to_id`, `edge_type`, with reversible escapes. The ticket had `from_id`, `edge_type`, `to_id`.
- Existing Markdown IDs are used exactly as stored.
- Edges only: no `nodes.tsv`. Markdown frontmatter already holds every node ID (243 of 243 checked); the JSON cache holds paths and titles (developer, Context sign-off).
- The cache freshness check runs `stat` on in-scope Markdown first (about 2 ms here) and only re-reads or hashes changed files.
- Region never appears in source or docs. `yarn` only. Never push. The live agent E2E run is the developer's to start.
- The site stays public. Current CSP, accessibility, 900 MB composition gate and 300 KB landing-page budget still hold.
- The permanent docs were already updated at design Publish. They describe the target behavior, so code must match them.

## Open questions

Answered by the developer at Context sign-off (2026-12-02). Developer answers win over the design here.

1. **Release version.** The design and the published docs say **4.6.0**. The current release is **4.4.0**. → **The storage switch ships as 4.5.0.** The docs that say 4.6 change to 4.5 (`docs/Harness/09 Distribution/` pages, and any other page found naming it).
2. **One story or several PRs.** → **One dev flow, one PR, on the current branch `docs/gh-42-operational-graph-storage`.** No new branch.
3. **Historical upgrade proof.** → **No proof of the pre-4.2 path.** The upgrade path is verified from 4.2 or later. The pre-4.2 route stays documented as it is.
4. **Snapshot retention (design C2).** → Confirmed: the protected backup is an ignored local file, `docs/.og/docs-operational-graph.pre-tsv.bak.sqlite`. No patch deletes it. The release notes and the Update page say it is safe to delete once the migration commit is merged. This is the same pattern the 4.2 `v0.bak.sqlite` backup uses today.
5. **Browser cost (design B2).** → **No measured comparison.** The existing size, bundle and performance gates are enough.

Appended at Plan (2026-12-02), correcting a Constraints line above:

6. **Which permanent docs are already updated?** Only `docs/Harness/` and Terminology were updated at design Publish (commit `3ca5cc0`). The HLD and LLD pages still describe SQLite and the committed snapshot. They are Document-stage work (RF-19).
