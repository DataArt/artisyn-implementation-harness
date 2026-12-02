---
id: a07f6c3d
type: Product Concept
title: Update
description: Describe pinned updates, the 4.2.0 OG schema v1 update, and the 4.6.0 move of authored edges to TSV.
tags:
  [
    update,
    schema v1,
    implementation-harness,
    doctor,
    install cli,
    patch apply,
    reindex-graph,
    harness state,
    baseline,
    patch bundles,
  ]
generated: { by: process:okf-migration, at: 2026-11-16T21:31:28Z }
updated: { by: process:design-publish, at: 2026-12-02T21:13:28Z }
---

# Update

> Applies from release 4.0.0, the first release cut by the release pipeline.

Update the package through the channel it came from, then run `patch apply`. When `patch apply` reports that OG files changed, run `reindex-graph`.

```mermaid
flowchart LR
    CH["Channel update command\n(doctor prints it)"]
    PKG["Installed package\n(read-only, replaced)"]
    PA["patch apply"]
    RG["reindex-graph\n(when OG files changed)"]
    ST[".harness/state/\nobjects/ baselines"]
    PF["Permanent project files"]

    CH --> PKG --> PA
    PA --> RG
    ST -->|"base bytes"| PA
    PA --> PF
    PA -->|"new baselines"| ST

    classDef channel fill:#dcfce7,stroke:#15803d,color:#14532d
    classDef consumer fill:#ede9fe,stroke:#6d28d9,color:#3b0764
    classDef state fill:#fce7f3,stroke:#be185d,color:#831843
    class CH channel
    class PKG,PA,RG consumer
    class ST,PF state
```

## Update by channel

Each channel refreshes the package with its own pinned command; `doctor` prints the one for the recorded channel.

| Channel               | Update                                                                                                                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Claude Code           | `claude plugin update artisyn@dataart`                                                                                                                                                                       |
| Codex                 | `codex plugin marketplace upgrade`                                                                                                                                                                           |
| Copilot CLI           | `copilot plugin update artisyn`                                                                                                                                                                              |
| skills.sh             | `npx skills update`                                                                                                                                                                                          |
| gh skill              | `gh skill install DataArt/artisyn-implementation-harness implementation-harness@v4.1.0 --scope project` (pin the tag of the version you want)                                                                |
| npm (GitHub Packages) | `npx @dataart/artisyn-implementation-harness@<version> update` — the CLI updates to its own version, so pin the version you want                                                                             |
| ZIP                   | Download `artisyn-implementation-harness-v4.1.0.zip` and its `.sha256` from the `v4.1.0` Release, or run the bundled CLI: `node <package>/bin/artisyn-implementation-harness.mjs update --version <version>` |

Releases from 4.1.0 are tagged `v<version>`; releases up to 4.0.2 keep the long tag `artisyn-implementation-harness-v<version>`. The CLI picks the right tag for the version you ask for, so `update --version 4.0.2` still finds the old release.

**One-time manual update for ZIP installs on 4.0.2 or earlier.** A ZIP install whose CLI is 4.0.2 or earlier builds the old long-tag URL, so its `update` cannot fetch 4.1.0 or later. Update it once by hand: download `artisyn-implementation-harness-v4.1.0.zip` and its `.sha256` from the `v4.1.0` release on the [releases page](https://github.com/DataArt/artisyn-implementation-harness/releases) and install it as in [Install](./01%20Install.md), or run `npx @dataart/artisyn-implementation-harness@4.1.0 update` from GitHub Packages. After that, `update` works again. The npm, marketplace, `gh skill` and skills.sh channels are unaffected.

After every update, run `/implementation-harness patch apply`. Plugin installs use `/artisyn:implementation-harness patch apply`.

When `patch apply` reports that OG files changed, run `/implementation-harness reindex-graph` (plugin installs: `/artisyn:implementation-harness reindex-graph`). From 4.2.0, which introduces OG schema v1, it also runs any pending docs migration after a dry-run and your confirmation. See [Ops Model → Bootstrap and upgrade wiring](<../07 Operational Graph/01 Ops Model.md#bootstrap-and-upgrade-wiring>). For the 4.6.0 tooling patch, follow [Cutover](#cutover) instead.

Host-native installs (marketplace, skills.sh, `gh skill`) record their channel when launch runs with `--channel`; the CLI's `update` on those installs only prints the host command above.

## Updating to 4.2.0: OG schema v1

4.2.0 migrates the OG database to schema v1 the first time it opens it, and OG older than 4.2.0 cannot read a v1 database. Update every checkout of a project together: an older OG fails on a v1 database with raw SQL errors.

| Step                   | What happens                                                                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. `patch apply`       | A patch-based update applies three bundles in order; each `requires` the one before: `6ceda622` (OKF knowledge base), `073228ff` (`migrate` ignores fenced code), `237ddaf6` (frontmatter and `migrate` review fixes) |
| 2. First open by 4.2.0 | OG copies the v0 database to `docs/.og/docs-operational-graph.v0.bak.sqlite` (git-ignored by `docs/.og/.gitignore`), then migrates it to v1 in one transaction                                                        |
| 3. `reindex-graph`     | Run `/implementation-harness reindex-graph`. It shows a `migrate` dry run and asks before it rewrites any doc                                                                                                         |

4.2.0 is a minor release by decision, although older OG cannot read the new database. The read-compat window (`build` and `reindex` still read `purpose` and `keywords`) is removed at the next major release.

## Updating to 4.6.0: authored edges in TSV

4.6.0 moves each project's authored edges from the tracked SQLite database to `docs/.og/edges.tsv`. Legacy SQLite is read only by `migrate-edges`. The cleanup patch removes both the tracked SQLite and `migrate-edges.mjs`.

```mermaid
flowchart LR
    OLD[("Working legacy SQLite")]:::store --> SNAP["Preserve and verify the source"]:::primary
    SNAP --> OKF["Verify completed 4.2 OKF migration"]:::primary
    OKF --> TOOL["Apply the 4.6 tooling patch"]:::primary
    TOOL --> EXPORT["Stage and verify TSV export"]:::primary
    EXPORT --> AUTH["Record verified TSV authority"]:::primary
    AUTH --> CLEAN["Apply the dependent cleanup patch"]:::primary
    CLEAN --> CACHE[("Rebuild the JSON cache")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

### Prerequisite

Projects moving from before 4.2 apply prerequisite `e2e05348` and the three [4.2 patches](#updating-to-420-og-schema-v1) in order. Then run the actual OKF migration with matching 4.2 tooling. Use the [one-time manual ZIP update](#update-by-channel) when it applies.

- Check schema v1, valid configuration, completed OKF, and preserved document IDs.
- Audit authored edges separately from patch receipts or the pending flag.
- Account for intentional retyping and deduplication at the OKF boundary.

### Cutover

Before any patch, reindex, or prune, preserve a verified copy of the working SQLite database. Include local and branch-specific edges.

1. Apply the 4.6 tooling patch. It leaves legacy data in place. Do not run `reindex-graph` after this patch. Until step 4 records authority, graph commands refuse and point to `migrate-edges`.
2. Run `node docs/.og/migrate-edges.mjs --dir .`. It stages the TSV export, rebuilds the graph from it, runs the checks in step 3 and records authority in step 4.
3. `migrate-edges` compares exact authored edges, plus node and derived-edge parity. On any difference, or a divergent existing TSV, stop and keep both sources.
4. `migrate-edges` records the verified TSV as authoritative.
5. Apply the cleanup patch. It requires verified migration, then removes tracked SQLite, `graph.mmd`, and `migrate-edges.mjs`.
6. Rebuild the JSON cache. The next graph read does this.

Serialize authoring writes, or detect changes made since the snapshot, until step 4.

The tooling and cleanup patches are separate. The cleanup bundle depends on the tooling bundle, which orders them. That dependency does not prove the migration ran, so cleanup checks it. The canonical payload no longer ships SQLite or `graph.mmd`. Keep the protected backup and any later TSV edits.

### Recovery after cutover

Before authority is recorded, resume from the verified snapshot and recorded state, or restore the verified legacy data. On downgrade after cutover, reconcile later TSV edits before you restore a legacy source. Keep the protected backup.

Before merging branches across the switch, compare branch-local edges against their common base. Compare them by source ID, target ID and edge type. Then validate them against the merged documents.

The 4.6.0 release notes explain the prerequisite, the cutover and this recovery. The release is verified on the supported upgrade and retry paths before publication. [Storage and Build Model](<../07 Operational Graph/02 Storage and Build Model.md#edge-file>)

## CLI update rules

The CLI verifies the new package before it replaces the installed one.

| Case         | Behavior                                                                                                                               |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| npm          | Copies from the CLI's own package tree; a `--version` other than the CLI's own exits 2 and prints the `npx …@<version> update` command |
| ZIP          | Downloads the ZIP and `.sha256`, checks the ZIP bytes before extraction, extracts to a scratch folder, checks the version, then swaps  |
| Failed check | Stops. The installed package stays unchanged.                                                                                          |
| Same version | No-op                                                                                                                                  |
| Downgrade    | Exits 3 unless `--force` is passed                                                                                                     |
| `--version`  | Must be a plain semver (`1.2.3` or `1.2.3-rc.1`); anything else exits 2                                                                |

## doctor

`npx @dataart/artisyn-implementation-harness doctor` reports the health of an install and exits 1 when it finds a problem.

| Reports      | Detail                                                                                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package      | Location and version per provider                                                                                                                                 |
| Version skew | Different package versions across providers                                                                                                                       |
| Record       | The recorded package and whether it can be found on this machine                                                                                                  |
| State        | Whether `.harness/state/` exists                                                                                                                                  |
| Commands     | The pinned update command for the recorded channel and the launch command; for a ZIP install, the update hint names the release tag and the asset file separately |

## Baselines in patch apply

`patch apply` reads every base from `.harness/state/objects/`, never from the network.

- A `state/objects/<sha256>` snapshot names its object directly.
- A `release:` snapshot is a label only; the bytes are the object named by the entry's recorded sha256.
- A missing or mismatched base object stops the apply before any file is written.

→ Next: [Versioning and Releases](<./03 Versioning and Releases.md>).
