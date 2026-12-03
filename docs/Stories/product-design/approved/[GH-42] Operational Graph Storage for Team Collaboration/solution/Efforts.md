---
id: 0f0a247b
type: Solution Efforts
title: GH-42 Efforts
description: Sequence implementation, the verified storage release, and local site delivery.
tags: [operational graph, delivery, verification]
generated: { by: process:design-solution, at: 2026-12-02T20:23:01Z }
updated: { by: process:design-solution, at: 2026-12-02T21:02:54Z }
---

# GH-42 — Efforts

## Delivery sequence

```mermaid
flowchart LR
    CORE["1. TSV storage, merge, and JSON cache"]:::primary --> MIG["2. Verified storage migration"]:::primary
    CORE --> JSON["3. Shared graph and JSON adapters"]:::primary
    JSON --> DOCS["4. Web Docs graph"]:::primary
    JSON --> EXP["5. Web Explorer Dogfood graph"]:::primary
    MIG --> RELEASE["6. Portable patch and release verification"]:::primary
    MIG --> SITE["7. Verify repository cutover and composed site"]:::primary
    DOCS --> SITE
    EXP --> SITE
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
```

The storage and migration work supports portable upgrades. The two existing Nx build targets can adopt the shared adapter in parallel once its input contract is available. The composed site needs both site builds and verified repository data. The harness release distributes storage and migration tooling. [Architecture](Architecture.md)

| Unit | Desired outcome                                                                                                                                                                                     | Owner                                                     | Depends on | Completion evidence                                                                                                                                                                                                                           | Estimate |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1    | Track authored edges as canonical TSV. Enforce safe Git merging, serialized authoring, existing ID joins, pruning, read-only JSON cache rebuilds, and removal of `node:sqlite` from graph commands. | Operational Graph maintainer                              | —          | Round-trip, real Git merge, unresolved endpoint, write contention, and missing, stale, and corrupt JSON cache fixtures pass. No graph command opens SQLite.                                                                                   |          |
| 2    | Preserve working SQLite, run the verified OKF path, stage and audit export, and record authority before cleanup.                                                                                    | Operational Graph maintainer                              | 1          | Exact edge and graph parity. Interruption, divergent TSV, branch reconciliation, and repeat upgrade fixtures pass.                                                                                                                            |          |
| 3    | Expose the shared read-only graph calculation and emit validated, versioned per-view JSON from tracked inputs.                                                                                      | Operational Graph and site maintainers                    | 1          | Deterministic fixtures cover allowlisted fields, both edge projections, stable IDs, and internal placeholder parity.                                                                                                                          |          |
| 4    | Call the shared adapter from `web-docs:build` and replace SQLite bundling with same-base JSON. Keep the document list available on interactive failure.                                             | Web Docs maintainer                                       | 3          | Standalone clean build. Same-build JSON, malformed or missing asset fallback, document links, keyboard, and dependency checks pass.                                                                                                           |          |
| 5    | Call the shared adapter from Next prep in `web-explorer:build` and replace the committed Dogfood snapshot.                                                                                          | Web Explorer maintainer                                   | 3          | Standalone clean build. Authored edges and node parity, CSP, performance budget, and keyboard checks pass.                                                                                                                                    |          |
| 6    | Package the 4.6 tooling patch, verified migration, and separate dependent cleanup patch. Remove old binaries from the canonical payload.                                                            | Release maintainer                                        | 2          | Historical ordered patches and actual 4.2 OKF migration run end to end into the 4.6 candidate. Cleanup refuses unverified migration, removes the migration, and preserves the JSON cache on retry. Verify channel recovery and release notes. |          |
| 7    | Cut over this repository's graph and verify both sites together.                                                                                                                                    | Operational Graph, Web Docs, and Web Explorer maintainers | 2, 4, 5    | Verify repository export and record authority before removing tracked legacy files. The composed static build passes URL, CSP, accessibility, size and bundle checks. No browser SQLite or WASM ships, and no build emits `graph.mmd`.        |          |

The migration proof includes the protected legacy source, candidate TSV, and recorded authority. Before authority is recorded, stop on a mismatch and retain the working snapshot. After authority is recorded, the separate cleanup patch checks verified migration. Retries keep project TSV and the JSON cache. Reconcile edits before downgrade. The site can recover independently by restoring the last verified static artifact. [Storage design](<Design - Authored Edge Format and Git Merge Behavior.md>) · [Migration design](<Design - Migration and Downstream Patch Cutover.md>) · [Browser design](<Design - Browser Graph Delivery.md>)
