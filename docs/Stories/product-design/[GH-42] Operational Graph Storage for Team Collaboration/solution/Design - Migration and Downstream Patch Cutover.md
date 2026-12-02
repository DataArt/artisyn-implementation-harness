---
type: Solution Design
title: GH-42 Design - Migration and Downstream Patch Cutover
description: Specify the verified upgrade path from installed SQLite to project-owned TSV.
tags: [operational graph, migration, patch apply]
generated: { by: process:design-solution, at: 2026-12-02T20:23:01Z }
updated: { by: process:design-solution, at: 2026-12-02T20:31:29Z }
---

# GH-42 — Design - Migration and Downstream Patch Cutover

## Upgrade sequence

```mermaid
flowchart LR
    LIVE[("Working project SQLite")]:::store --> SNAP["Preserve legacy sources"]:::primary
    SNAP --> CHK{"OKF complete?"}:::primary
    CHK -->|"Pre-4.2"| OKF["Ordered patches and matching 4.2 migration"]:::primary
    CHK -->|"4.2 or later"| VERIFY["Verify OKF and audit authored edges"]:::primary
    OKF --> VERIFY
    VERIFY --> PATCH["Apply 4.6 tooling with legacy source protected"]:::primary
    PATCH --> STAGE["Stage TSV and rebuilt graph"]:::primary
    STAGE --> AUDIT{"Parity passes and no divergent TSV?"}:::primary
    AUDIT -->|"Yes"| RECORD["Publish verified TSV and record authority"]:::primary
    AUDIT -->|"No"| STOP["Stop and preserve both sources"]:::primary
    RECORD --> CLEAN["Apply dependent cleanup patch<br/>Require verified migration"]:::primary
    CLEAN --> CACHE["Rebuild local cache when needed"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

Release 4.6 is the target for the storage switch. Preserve each project's edges from its actual working database. Include uncommitted local and branch-specific edits. Keep the 4.2 OKF migration distinct from the 4.6 storage export. [Architecture](Architecture.md) · [Migration evaluation](<../design/02 Evaluate - Migration and Downstream Patch Cutover.md>) · [Harness Update](<../../../../Harness/09 Distribution/02 Update.md>)

| Boundary              | Required evidence and action                                                                                                                                                                                                                                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Snapshot              | Take a consistent project-local copy of the working SQLite data before patches, reindexing, or pruning can replace it. Preserve any project TSV already present. Coordinate authoring writes or detect changes to the source before committing the switch.                                                                                                                               |
| Pre-4.2 upgrade       | Apply the prerequisite and 4.2 bundles in dependency order: `e2e05348`, `6ceda622`, `073228ff`, and `237ddaf6`. Run the actual OKF migration with matching 4.2 tooling. Use the existing manual 4.1 ZIP update first for ZIP installs at 4.0.2 or earlier.                                                                                                                               |
| Verified OKF baseline | Verify SQLite schema v1, valid configuration, document IDs and scope, and `pending: false`. Compare authored edges to the pre-OKF snapshot where applicable. Account for intended `impl-to-readme` retyping and deduplication separately from unexpected differences. Audit retired types and report edges affected by pruning. Preserve the verified baseline as the 4.6 export source. |
| 4.6 tooling           | The early 4.6 patch installs code and upgrade instructions only. Keep the installed SQLite source protected. Protect the original SQLite file through migration and cleanup. Defer the operational cache at that path until cleanup completes.                                                                                                                                           |
| Stage and compare     | Export canonical TSV into staging and build the candidate graph away from the legacy SQLite path. Compare exact authored edge identities and full internal node and derived-edge parity on the same document snapshot and rules. Preserve existing Markdown IDs as stored. Report missing and unexpected records.                                                                        |
| Commit authority      | Under the write boundary, detect intervening edits and refuse to overwrite a divergent project TSV. Install the verified TSV atomically, or accept an existing identical file. Persist a durable authority record that identifies the verified source, export, and completed switch.                                                                                                     |
| Cleanup               | Apply a separate cleanup patch that depends on the tooling patch and checks the durable verified migration record. Refuse cleanup without that verification. Delete only the tracked legacy SQLite and `graph.mmd`. Record completion before writing an operational cache at the old SQLite path. Retain the protected backup and keep the generated cache ignored.                      |

A dependency on the tooling bundle orders the patches. Only verified migration authorizes cleanup. This repository likewise verifies migration before untracking its legacy files. The canonical release payload drops the old generated files. The data audit proves which earlier migration changes occurred. The tagged 4.2.0 fixture showed `pending: false` even after a retired edge was reintroduced. Release verification must run the complete staged path with supported channels and the 4.6 candidate. [Historical patch registry](https://github.com/DataArt/artisyn-implementation-harness/blob/v4.2.0/skills/implementation-harness/patch/REGISTRY.md) · [Harness Update and ZIP prerequisite](<../../../../Harness/09 Distribution/02 Update.md#updating-to-420-og-schema-v1>)

## Failure and retry

| State or condition                                      | Recovery contract                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Before the authority record                             | Resume from the saved baseline and migration state. If interrupted after TSV installation, verify the existing TSV against the staged export before finalizing authority. When it differs, keep both files and require reconciliation. Recover the legacy working data from the verified copy if needed.                                         |
| Source or target unexpectedly missing before the switch | Stop and identify the missing path. Recover the real legacy source from the protected snapshot. An empty store belongs only to a confirmed fresh install.                                                                                                                                                                                        |
| After the authority record                              | Preserve current project TSV, including edits made after migration. Until cleanup completes, keep the legacy path protected and use the staged rebuild for verification. After cleanup, rebuild a missing or stale cache from current TSV. Cleanup retries leave any regenerated cache untouched. A missing authoritative TSV requires recovery. |
| Branch crosses the storage switch                       | Preserve each branch's working data. Compare the common base and both sides by source ID, target ID, and edge type. Validate the resolved edges against merged documents.                                                                                                                                                                        |
| Downgrade                                               | Before the switch, restore the verified legacy data. After the switch, reconcile later TSV edits before restoring a legacy authority.                                                                                                                                                                                                            |

## Acceptance

- Exercise both supported starting states, including schema v1 with OKF still pending. Prove the historical bundle chain and actual 4.2 migration before the 4.6 switch.
- Verify identical authored edges and rebuilt graph data at 4.6. Check a fixture with intentional 4.2 retyping and deduplication.
- Run cleanup before verification and confirm it refuses deletion. Interrupt before export, after TSV installation, after authority recording, and during cleanup. Verify the operational cache waits for cleanup and that a cleanup retry preserves regenerated SQLite and later TSV edits.
- Interrupt after deleting the tracked legacy artifacts and before recording the cleanup receipt. Run cleanup again and verify it completes without repeating the deletion. Retry once more with a regenerated cache at the former SQLite path. Identify the tracked legacy file by its verified identity and cleanup state. Keep the regenerated cache, protected backup, and later TSV edits.
- Exercise divergent TSV, working and branch-local edits, a stale same-path cache, and a repeated patch. Check the release notes give the ordered path and recovery instructions.
