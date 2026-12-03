---
id: 0d9bde35
type: Design Research
title: GH-42 Migration and Downstream Patch Cutover
description: Compare direct and staged upgrades to the proposed 4.6 storage change.
tags: [operational graph, authored edges, migration, patch apply]
generated: { by: process:design-research, at: 2026-12-02T12:51:38Z }
updated: { by: process:design-evaluate, at: 2026-12-02T20:05:22Z }
---

# GH-42: Migration and Downstream Patch Cutover — Research

_Produced by the 🔍 Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

## Context

The upgrade must preserve each checkout's authored edges and verify the rebuilt graph before retiring the legacy SQLite database. The canonical seed has zero edges. The recorded repository snapshot has 258 authored edges, and installed projects have their own data. [Frame](<00 Frame.md>) · [Design report](Report.md)

Harness 4.2.0 introduced Open Knowledge Format (OKF) migration and SQLite schema v1. The schema changes when 4.2 tooling opens a v0 database. Project documents can still need OKF migration after that change. Harness 4.6 is the proposed release for tracked edge storage. The local tags go through 4.4.0, so no complete 4.6 upgrade has been verified. [Harness Update](<../../../../../Harness/09 Distribution/02 Update.md>) · [Storage and Build Model](<../../../../../Harness/07 Operational Graph/02 Storage and Build Model.md>)

The tagged 4.2.0 patch chain runs from prerequisite `e2e05348` through `6ceda622`, `073228ff`, and `237ddaf6`. The three 4.2.0 manifests share a 4.1.0 canonical base. They update tooling and omit the binary database. `patch apply` deploys the selected bundles in dependency order. A separate `reindex-graph` run checks and, after confirmation, runs the OKF migration. [4.2.0 patch registry](https://github.com/DataArt/artisyn-implementation-harness/blob/v4.2.0/skills/implementation-harness/patch/REGISTRY.md) · [4.2.0 patch apply procedure](https://github.com/DataArt/artisyn-implementation-harness/blob/v4.2.0/skills/implementation-harness/references/patch/05-patch-apply.md) · [4.2.0 reindex procedure](https://github.com/DataArt/artisyn-implementation-harness/blob/v4.2.0/skills/implementation-harness/references/reindex-graph.md)

### Cutover checks

In a disposable two-document project with a 4.1.0 schema v0 database, the tagged 4.2.0 CLI advanced SQLite to schema v1 during `migrate --check`. The command exited successfully, returned `pending: true`, and left both authored edges unchanged. Running `migrate` returned `pending: false`, preserved both document IDs and edges, retyped `impl-to-readme` as `references`, and reported no orphaned edges. Adding a retired edge to the migrated project left the check at `pending: false`. Check the authored edges separately for retired types and preservation. This fixture exercised the tagged CLI and its migration.

| Check                                | Evidence to collect                                                                                                                                                                                                                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preserve the installed source        | Take a consistent snapshot of the actual working database before a patch or rebuild can replace it. Serialize writes or detect changes after the snapshot.                                                                                                                               |
| Check OKF separately                 | Account for expected changes such as moving or pruning documents, retyping `impl-to-readme` edges to `references`, and combining duplicates. Report edges lost to pruning.                                                                                                               |
| Compare the storage export           | Match each authored edge by source document ID, target document ID, and edge type. Compare the rebuilt nodes and derived edges using the same documents and scope. Report missing and unexpected edges even when counts match.                                                           |
| Protect retries and initialization   | After cutover, the project-owned tracked edge file is the source. Keep its later edits on retry, even if a generated cache appears at the original SQLite path. Initialize an empty file for a fresh install. A missing legacy database in an existing checkout needs recovery evidence. |
| Reconcile live branches and recovery | Preserve working-copy edits and compare edges from the common base, each affected branch, and migrated main. Validate the result against the merged documents. A rollback before cutover can restore the legacy source. A later downgrade must reconcile edits made in the edge file.    |
| Test each supported path             | Cover local additions and deletions, a populated tracked file, a fresh checkout, and interruptions before and after the switch. Include a schema v1 database with OKF migration still pending.                                                                                           |

SQLite's Online Backup API can capture a consistent database snapshot. [SQLite Backup API](https://sqlite.org/backup.html) · [Ops Model](<../../../../../Harness/07 Operational Graph/01 Ops Model.md>)

## Options

### Option A — Upgrade directly from pre-4.2 to 4.6

**Description:** Install 4.6 directly and preserve the legacy database before any patch or rebuild can remove it. Run the equivalent of the historical OKF migration, including the SQLite schema upgrade where needed. Verify the OKF result separately. Export the authored edges and check the rebuilt graph before retiring the old source.

**Industry precedent:** PostgreSQL supports direct upgrades across intervening major releases and directs users to review the migration changes from each skipped release. [PostgreSQL cluster upgrades](https://www.postgresql.org/docs/19/upgrading.html)

**Diagram:**

```mermaid
flowchart LR
    OLD[("Pre-4.2 project and SQLite")]:::store --> SNAP["Preserve legacy database"]:::primary
    SNAP --> OKF["Run equivalent OKF conversion in 4.6"]:::primary
    OKF --> CHECK["Verify OKF results and retained edges"]:::primary
    CHECK --> TEXT[("Verified tracked edge file")]:::store
    TEXT --> BUILD["Verify rebuild and retire old source"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- Older projects need one target package installation.
- Each migration has its own check, so a failed OKF conversion can be diagnosed before edge export.

**Cons:**

- The 4.6 workflow must support older database and document formats.
- It must handle older patch baselines and interruptions between migrations.

**Unknowns / risks:**

- Rebuilds can prune edges before the workflow captures the source.
- Test projects with local document changes or pending OKF work, including projects that previously declined the migration.

---

### Option B — Upgrade from completed 4.2 OKF migration to 4.6

**Description:** Preserve the project's SQLite database. Confirm completed OKF migration, valid configuration, and schema v1. Check for retired edge types and confirm edge preservation before exporting with 4.6. Verify the rebuilt graph before retiring the old source.

**Industry precedent:** AWS Database Migration Service compares matching records at the source and destination and reports differences after a load. [AWS DMS data validation](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.html)

**Diagram:**

```mermaid
flowchart LR
    OLD[("4.2 project with completed OKF")]:::store --> SNAP["Preserve legacy database"]:::primary
    SNAP --> CHECK["Verify project state and authored edges"]:::primary
    CHECK --> EXPORT["Apply 4.6 tooling and verify export"]:::primary
    EXPORT --> TEXT[("Verified tracked edge file")]:::store
    TEXT --> BUILD["Verify rebuild and retire old source"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- The exporter can target completed OKF projects with schema v1.
- The storage check can compare every authored edge directly because the OKF changes are already complete.

**Cons:**

- Earlier or partially migrated projects need a separate route to this starting state.

**Unknowns / risks:**

- Installed 4.2 tooling or a schema v1 database can coexist with pending OKF work. Check `pending: false`, valid configuration, and any findings that affect the graph.
- The fixture's reintroduced retired edge escaped the pending check. Audit edge types and compare the preserved edges explicitly.
- Test whether interrupted upgrades preserve local changes and later edits to the tracked file.

---

### Option C — Upgrade through the 4.2 OKF migration, then move to 4.6

**Description:** Preserve the project's database and apply the prerequisites and 4.2 bundles in order. Run the historical OKF migration with matching 4.2 tooling. Confirm `pending: false` and valid configuration. Check for retired types and compare the preserved authored edges. Resolve findings that affect the graph, then apply 4.6 and use the storage cutover in Option B.

**Industry precedent:** Kubernetes documents upgrades through each required intermediate minor version and verifies the cluster after an upgrade. [Kubernetes kubeadm upgrades](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/)

**Diagram:**

```mermaid
flowchart LR
    OLD[("Pre-4.2 project and SQLite")]:::store --> SNAP["Preserve legacy database"]:::primary
    SNAP --> PATCH["Apply prerequisites and 4.2 bundles in order"]:::primary
    PATCH --> OKF["Run the historical 4.2 OKF migration"]:::primary
    OKF --> CHECK["Verify OKF completion and retained edges"]:::primary
    CHECK --> CUT["Run the 4.6 storage cutover"]:::primary
    CUT --> TEXT[("Verified tracked edge file")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- Reuses the existing OKF migration and provides a known point to check preserved edges.
- A verified end-to-end sequence lets the 4.6 storage logic target projects with completed OKF migration.

**Cons:**

- Requires matching 4.2 tooling and access to the relevant historical bundles.
- Adds an intermediate upgrade with its own patch baselines and recovery checks.

**Unknowns / risks:**

- Applying patches one by one deploys the migrator. Run it before moving to 4.6. A reindex can succeed after the user declines migration, and a migration check exits successfully even when it reports `pending: true`.
- A check can open the database and advance its schema. Capture the old database before running it.
- Earlier projects may lack a required patch baseline. ZIP installs at 4.0.2 or earlier also need the documented one-time manual package update.
- The first leg can be tested now in a disposable pre-4.2 project. End-to-end verification needs a 4.6 candidate package and patch.

## Open Questions

| #   | Question                                                                                                                                                                                                                            | Owner                            |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| C1  | (V, resolved) Must 4.6 support a direct upgrade from pre-4.2? The developer accepted an ordered upgrade through 4.2. Option C still depends on historical access and a verified end-to-end run. Option B starts with completed OKF. | Release maintainer and developer |
| C2  | (E) How long do we keep the snapshot, and how do we recover after edits begin in text? Test interruptions and downgrades to identify the evidence needed to preserve those edits.                                                   | Operational Graph maintainer     |
