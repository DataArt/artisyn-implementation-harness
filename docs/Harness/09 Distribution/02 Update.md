---
id: a07f6c3d
type: Product Concept
title: Update
description: Pinned updates, per-provider update and doctor hints, the 4.2.0 OG schema v1 update and the 4.5.0 switch of authored edges to TSV.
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
    edges.tsv,
    migrate-edges,
    ogignore,
    pi,
  ]
generated: { by: process:okf-migration, at: 2026-11-16T21:31:28Z }
updated: { by: process:dev-document, at: 2026-12-07T16:50:51Z }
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

After every update, run `/implementation-harness patch apply`. Plugin installs use `/artisyn:implementation-harness patch apply`. In pi, run `/skill:implementation-harness patch apply`.

When `patch apply` reports that OG files changed, run `/implementation-harness reindex-graph` (plugin installs: `/artisyn:implementation-harness reindex-graph`). From 4.2.0, which introduces OG schema v1, it also runs any pending docs migration after a dry-run and your confirmation. See [Ops Model → Bootstrap and upgrade wiring](<../07 Operational Graph/01 Ops Model.md#bootstrap-and-upgrade-wiring>). For the 4.5.0 bundle, follow [Cutover](#cutover) instead.

Host-native installs (marketplace, skills.sh, `gh skill`) record their channel when launch runs with `--channel`; the CLI's `update` on those installs only prints the host command above.

## Updating to 4.2.0: OG schema v1

4.2.0 migrates the OG database to schema v1 the first time it opens it, and OG older than 4.2.0 cannot read a v1 database. Update every checkout of a project together: an older OG fails on a v1 database with raw SQL errors.

| Step                   | What happens                                                                                                                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. `patch apply`       | A patch-based update applies three bundles in order; each `requires` the one before: `6ceda622` (OKF knowledge base), `073228ff` (`migrate` ignores fenced code), `237ddaf6` (frontmatter and `migrate` review fixes) |
| 2. First open by 4.2.0 | OG copies the v0 database to `docs/.og/docs-operational-graph.v0.bak.sqlite` (git-ignored by `docs/.og/.gitignore`), then migrates it to v1 in one transaction                                                        |
| 3. `reindex-graph`     | Run `/implementation-harness reindex-graph`. It shows a `migrate` dry run and asks before it rewrites any doc                                                                                                         |

4.2.0 is a minor release by decision, although older OG cannot read the new database. The read-compat window (`build` and `reindex` still read `purpose` and `keywords`) is removed at the next major release.

## Updating to 4.5.0: authored edges in TSV

4.5.0 moves each project's authored edges from the tracked SQLite graph to `docs/.og/edges.tsv`. The upgrade is one patch bundle plus one package command, `migrate-edges`. That command is the only code that reads the legacy SQLite, and it removes the legacy files itself.

```mermaid
flowchart LR
    PRE["Prerequisite<br/>4.2 OKF migration done"]:::primary --> BUILD["patch apply<br/>runs the installed 4.4 build once"]:::primary
    BUILD --> BUNDLE["patch apply<br/>writes the 4.5.0 bundle"]:::primary
    BUNDLE --> MIG["migrate-edges<br/>verify · record · remove legacy files"]:::primary
    MIG --> COMMIT["Commit edges.tsv,<br/>edges-migration.json, .ogignore"]:::primary
    COMMIT --> RG["reindex-graph"]:::primary --> CACHE[("JSON cache")]:::store
    LEG[("Legacy SQLite<br/>graph.mmd")]:::store -.->|"read, then untracked and deleted"| MIG
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

### Prerequisite

Projects moving from before 4.2 apply prerequisite `e2e05348` and the three [4.2 patches](#updating-to-4-2-0-og-schema-v1) in order. Then run the actual OKF migration with matching 4.2 tooling. Use the [one-time manual ZIP update](#update-by-channel) when it applies.

`migrate-edges` checks this baseline itself and refuses when it is not met: schema v1, a valid `og.config.json`, no retired `impl-to-readme` edge, and no pending OKF migration.

### Cutover

1. Update the package through its channel, then run `/implementation-harness patch apply`.
2. **Pre-build.** Before it writes the bundle, `patch apply` runs the installed 4.4 `node docs/.og/cli.mjs build --dir .` once. The legacy graph then matches the Markdown and holds this branch's edges. `patch apply` does this only in one case. The legacy SQLite exists, `docs/.og/edges-migration.json` does not, and the installed `cli.mjs` still has the bundle's base hash. On a retry after a partial apply, it skips the build and says so.
3. **The bundle.** It carries the new `docs/.og/` modules, the `docs/.ogignore` defaults and the deletion of the package's SQLite seed. It never deletes the project's SQLite or `graph.mmd`. From now on, graph commands refuse and name the package command. Do not run `reindex-graph` yet: it stops at the same check.
4. **Run the package command:** `node <implementation-harness package>/scripts/migrate-edges.mjs --dir .`. `patch apply` names the real package path in its closing message. The command checks parity, installs `edges.tsv` and records `docs/.og/edges-migration.json`. Then it untracks and deletes the legacy SQLite and `graph.mmd`. Its checks are in [Storage and Build Model → Legacy switch](<../07 Operational Graph/02 Storage and Build Model.md#legacy-switch>).
5. **Commit** `edges.tsv`, `edges-migration.json`, `docs/.ogignore` and the removal of the legacy files.
6. **Run `/implementation-harness reindex-graph`.** It rebuilds the JSON cache. It also prunes the authored edges `migrate-edges` listed in `leavingScope` (edges on docs the new `.ogignore` defaults exclude, such as `docs/index.md`) and lists them in `orphanedAuthored`.

A rerun of `migrate-edges` after a finished switch verifies the record, completes an interrupted removal and changes nothing else. `migrate-edges --verify` checks the record without writing.

### `.ogignore` defaults

The bundle carries the package's `.ogignore` defaults, `docs/**/index.md` and `docs/**/log.md`. They replace the rule that used to be built into the code.

- When the project has no `docs/.ogignore`, `patch apply` writes the bundle's file there.
- When one exists, the project owns it. `patch apply` never replaces it. It appends only the default lines the file lacks and keeps every other line.
- `.ogignore` lines now also take globs (`**`, `*`). Matching is case-sensitive. See [Ops Model → `.ogignore`](<../07 Operational Graph/01 Ops Model.md#ogignore>).

### Branches created before the switch

A branch keeps its own authored edges only if it migrates before it merges `main`.

1. On the branch, apply the 4.5.0 bundle, run `migrate-edges` and commit.
2. Merge `main`. `edges.tsv` conflicts as an add/add conflict.
3. Run `node docs/.og/cli.mjs resolve-edges --dir .`. It keeps the edges of both sides.
4. Keep `main`'s `docs/.og/edges-migration.json`.
5. Run `node docs/.og/cli.mjs check --dir .` and confirm `edgeErrors` is 0.

If you merge `main` first, the branch loses its edges. `migrate-edges` then finds `main`'s authority record and never reads the branch's SQLite.

### Backup

`migrate-edges` copies the legacy SQLite to `docs/.og/docs-operational-graph.pre-tsv.bak.sqlite` just before the switch, after every check has passed. Git ignores the file and no patch deletes it. Delete it once the migration commit is merged.

### Recovery after cutover

Every `migrate-edges` refusal writes nothing. The legacy SQLite, the Markdown and any existing `edges.tsv` stay as they were, and you can rerun after the fix.

| Refusal                                       | Fix                                                                                            |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Node parity failed                            | Rebuild the legacy graph with the previous tooling from a temporary folder (below), then rerun |
| Bundle not applied, or older `docs/.og/`      | Apply the 4.5.0 bundle, then rerun                                                             |
| OKF migration pending or incomplete           | Finish the 4.2 path first                                                                      |
| A divergent `edges.tsv` exists                | Compare the two by `from_id`, `to_id` and `edge_type`, reconcile by hand, then rerun           |
| The backup exists and differs from the SQLite | Keep it and compare the two. Move it aside only if the current SQLite is the right source.     |
| The legacy SQLite is missing                  | Restore it from Git or from the backup                                                         |

To rebuild the legacy graph, run the previous `docs/.og/` from a temporary folder in the project root. Your patched `docs/.og/` stays as it is. `<commit>` is `HEAD` while the patch is uncommitted, otherwise the last commit before it.

```sh
mkdir -p .og-4.4/og && git archive <commit>:./docs/.og | tar -x -C .og-4.4/og
node .og-4.4/og/cli.mjs build --dir .
rm -rf .og-4.4
node <implementation-harness package>/scripts/migrate-edges.mjs --dir .
```

On a downgrade after the switch, restore the legacy SQLite from the backup and reconcile any `edges.tsv` edits made since.

The 4.5.0 release notes in the package `CHANGELOG.md` cover the same steps. [Storage and Build Model](<../07 Operational Graph/02 Storage and Build Model.md#edge-file>)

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

| Reports      | Detail                                                                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Package      | Location and version per provider                                                                                                                                                                                        |
| Version skew | Different package versions across providers                                                                                                                                                                              |
| Record       | The recorded package and whether it can be found on this machine                                                                                                                                                         |
| State        | Whether `.harness/state/` exists                                                                                                                                                                                         |
| Commands     | The pinned update command for the recorded channel and one launch command per provider (see [Next-step hints](#next-step-hints)); for a ZIP install, the update hint names the release tag and the asset file separately |

### Next-step hints

`update` and `doctor` print the next command once for each installed provider, in that provider's syntax. `update` prints `patch apply`; `doctor` prints `launch`.

| Case                  | Hints                                                                                                                                                                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Verified launch runs  | One per provider that any verified launch run installed, in the order claude, pi, codex, copilot. A run counts when `.harness/state/launch/runs/<id>/` holds both `verification.json` and `materialization.json`; its `providers` list is read |
| No launch receipt yet | One per host that reads the package's folder. For `.agents/skills/` that is Codex (`$implementation-harness …`) and pi (`/skill:implementation-harness …`)                                                                                     |
| Marketplace install   | `update` and `doctor` print the `artisyn:` form for Claude, Codex and Copilot. Pi has no marketplace, so it gets the `/skill:` form                                                                                                            |

Malformed runs and runs with an empty `providers` list are skipped. A later launch that adds one host keeps the earlier hosts in the hints.

## Baselines in patch apply

`patch apply` reads every base from `.harness/state/objects/`, never from the network.

- A `state/objects/<sha256>` snapshot names its object directly.
- A `release:` snapshot is a label only; the bytes are the object named by the entry's recorded sha256.
- A missing or mismatched base object stops the apply before any file is written.

→ Next: [Versioning and Releases](<./03 Versioning and Releases.md>).
