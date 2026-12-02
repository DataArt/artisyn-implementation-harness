---
id: 1c24e50a
type: Design Evaluation
title: GH-42 Migration and Downstream Patch Cutover
description: Evaluate supported upgrade paths and the verified switch from SQLite to tracked edge records.
tags: [operational graph, design evaluation, migration]
generated: { by: process:design-evaluate, at: 2026-12-02T20:05:22Z }
updated: { by: process:design-solution, at: 2026-12-02T21:02:54Z }
---

# GH-42: Migration and Downstream Patch Cutover — Evaluate

_Produced by the 🏗 Evaluate phase. The consolidated WAF assessment lives in `design/Report.md`._

## Requirements × Options Matrix

The rows apply the [Frame](<00 Frame.md>) to the [researched options](<01 Research - Migration and Downstream Patch Cutover.md>). ✅ satisfies · ⚠️ partial or conditional · ❌ does not satisfy

| Requirement                                           | A · Direct from pre-4.2                                 | B · From verified 4.2 or later                           | C · Through the 4.2 migration                                  |
| ----------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------- |
| EC2 · Retire tracked SQLite and `graph.mmd`           | ✅ After verification                                   | ✅ After verification                                    | ✅ Uses B at 4.6                                               |
| EC6 · Export and verify graph equivalence             | ⚠️ 4.6 would also reproduce historical transformations  | ✅ Compare authored edges and the graph rebuilt from TSV | ✅ Check the OKF transformation, then compare exact 4.6 output |
| EC8 · Reach 4.6 through supported patches             | ⚠️ Adds a separate direct upgrade                       | ✅ From verified OKF                                     | ⚠️ Prove ordered historical patches remain usable              |
| EC11 · Preserve local edits and retry safely          | ⚠️ Two combined transitions need a larger retry surface | ✅ Verify export before retiring the legacy source       | ✅ Preserve both stage checkpoints                             |
| Preserve stable IDs, scope, and compatible edge types | ⚠️ Reimplement historical rules in 4.6                  | ⚠️ Depends on verified 4.2 state                         | ✅ Verify matching 4.2 tools and audit edges                   |
| Support pre-4.2 through the required staged path      | ❌ Skips the accepted intermediate workflow             | ⚠️ Applies only after 4.2 verification                   | ✅ Reaches verified 4.2 before using B                         |

## Tradeoffs

| Option                    | Operational Excellence                     | Security                         | Reliability                                     | Performance Efficiency      | Cost Optimization                         | Sustainability                       | Integration Complexity                | Vendor Lock-in                |
| ------------------------- | ------------------------------------------ | -------------------------------- | ----------------------------------------------- | --------------------------- | ----------------------------------------- | ------------------------------------ | ------------------------------------- | ----------------------------- |
| A · Direct                | ⚠️ One workflow with more conversion logic | ✅ Local snapshot and validation | ⚠️ Both transitions can fail together           | ⚠️ More work at one cutover | ⚠️ Maintain duplicate historical behavior | ⚠️ More cases to test and maintain   | ❌ Largest compatibility surface      | ✅ Standard local tooling     |
| B · Verified 4.2 or later | ✅ One documented storage switch           | ✅ Project data stays local      | ⚠️ Depends on preflight and safe retry          | ✅ Export and rebuild once  | ✅ Reuses current migration baseline      | ✅ Retires tracked generated outputs | ✅ Single verified starting point     | ✅ Portable tracked records   |
| C · Staged                | ⚠️ Coordinate two verified stages          | ✅ Project snapshots stay local  | ⚠️ Historical fixture and rollback proof needed | ⚠️ Two stages each rebuild  | ✅ Reuses historical tools                | ⚠️ Extra work for earlier installs   | ⚠️ Requires pinned historical tooling | ✅ No new provider dependency |

## Recommendation

**Recommended option: Option C for pre-4.2 projects, then Option B for the 4.6 cutover**

Use the ordered historical patches for pre-4.2 projects. Verify the 4.2 OKF migration with matching tooling before applying the 4.6 cutover. Projects on 4.2 or later use Option B once they pass the same checks. This covers EC2, EC6, EC8, and EC11 without rebuilding an unsupported direct conversion in 4.6.

Snapshot the actual working SQLite database before migration or pruning can replace it. Preserve branch and local edits, and serialize changes or detect writes after the snapshot. At the 4.2 boundary, check SQLite schema v1, valid configuration, document IDs and scope, and `pending: false`. Also audit authored edges directly. The historical workflow can retype `impl-to-readme` and coalesce duplicates. Report those expected transformations separately from unexpected changes. Patch receipts and `pending: false` alone cannot prove edge equivalence.

Legacy SQLite is only the migration input, and the migration is its only reader. At 4.6, compare every authored edge by source document ID, target document ID, and edge type. Rebuild the graph from the exported TSV with the same documents and scope. Compare its nodes and derived edges with the legacy graph. Verify export before retiring legacy data and removing `graph.mmd`. Retain the verified backup through the switch. On retry, keep later tracked-file edits. The JSON cache has its own path, so a retry cannot mistake it for legacy data. Preserve rollback evidence before the switch. After the switch, reconcile later text edits before any downgrade.

The tagged 4.2.0 CLI worked on the two-document fixture. It was possible to reintroduce a retired edge without changing the pending flag. The historical patch chain and proposed 4.6 release still need an end-to-end run. Verify the supported channels, local changes, interruptions around the switch, and missing, stale, or corrupt JSON caches before release. If a historical path cannot run on a supported channel, revisit how the release provides that path.

```mermaid
flowchart LR
    OLD[("Project pre-4.2 SQLite snapshot")]:::store --> OKF["Ordered patches and verified 4.2 OKF migration"]:::primary
    OKF --> CHECK["Verify schema, documents, scope and authored edges"]:::primary
    READY[("Project with completed OKF")]:::store --> CHECK
    CHECK --> EXPORT["Apply 4.6, export TSV, and compare<br/>with the graph rebuilt from TSV"]:::primary --> TSV[("Project-owned tracked TSV")]:::store
    TSV --> CACHE[("Ignored JSON cache")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Open questions to resolve before implementation:**

| #   | Question                                                                                                      | Owner                                     | Impact if unresolved                                                         |
| --- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------- |
| C2  | How long should projects retain the verified backup, and how should a downgrade reconcile later text changes? | Operational Graph and release maintainers | Blocks documented recovery until interruption and downgrade fixtures pass.   |
| C3  | Can supported channels apply the historical patches, run 4.2 migration, and complete the 4.6 switch?          | Release maintainer                        | Blocks release of the staged path if a supported channel cannot complete it. |

## Closing WAF assessment

| Pillar                 | Rating | Strengths                                                                  | Gaps                                                                        | Recommendations                                              |
| ---------------------- | ------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Operational Excellence | 🟡     | Reuses ordered patches and matching tools.                                 | End-to-end staged run is still unverified.                                  | P2 · Record verification per supported channel.              |
| Security               | 🟢     | The backup stays local.                                                    | Backup contents follow project access policy.                               | P3 · Document backup location and retention.                 |
| Reliability            | 🟡     | Verification precedes retirement and protects project-owned text on retry. | Interruption and missing, stale, or corrupt JSON cache cases need fixtures. | P2 · Require recovery and parity tests before release.       |
| Performance Efficiency | 🟢     | Only older projects run both stages.                                       | Two rebuilds can cost more on large graphs.                                 | P3 · Time a representative staged upgrade.                   |
| Cost Optimization      | 🟢     | Reuses published tooling and avoids duplicate migration code.              | Older projects need intermediate work.                                      | P3 · Record active operator steps by channel.                |
| Sustainability         | 🟢     | Removes generated artifacts from Git after verification.                   | Temporary backup size depends on the project.                               | P3 · Remove retained backups according to the agreed policy. |

No unresolved architecture P1. The release must prove the historical path, exact 4.6 export, and safe recovery.
