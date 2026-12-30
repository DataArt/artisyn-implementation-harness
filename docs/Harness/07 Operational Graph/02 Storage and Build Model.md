---
id: '92155727'
type: Product Concept
title: Storage and Build Model
description: Describe the edge file and its merges, the JSON cache, the graph model, build paths, migrate and the legacy SQLite switch.
tags:
  [
    knowledge graph,
    storage model,
    edges.tsv,
    edge file,
    JSON cache,
    git merge,
    resolve-edges,
    edge lock,
    migrate,
    migrate-edges,
  ]
generated: { by: process:okf-migration, at: 2026-11-02T14:35:32Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Storage and Build Model

The project tracks only its authored edges, in `docs/.og/edges.tsv`. Everything else in the graph is calculated from Markdown and graph rules, and nothing generated is tracked in Git.

## Storage model

```mermaid
flowchart LR
    MD[("Scoped Markdown<br/>Existing document IDs")]:::store --> RULES["Read-only graph calculation"]:::primary
    TSV[("Project-owned edges.tsv")]:::store --> RULES
    CFG[("og.config.json<br/>scope config")]:::store --> RULES
    IGN[("docs/.ogignore<br/>excluded paths")]:::store --> RULES
    AUTHOR["Existing authoring flows"]:::primary -->|"Validate and write atomically"| TSV
    RULES --> CACHE[("graph-cache.json<br/>ignored")]:::store
    RULES --> SITES["Site build adapter"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

::: details Text version

- Four stored inputs feed the read-only graph calculation: scoped Markdown with existing document IDs, the project-owned `edges.tsv`, `og.config.json` (scope config) and `docs/.ogignore` (excluded paths).
- Existing authoring flows validate and write `edges.tsv` atomically.
- The read-only graph calculation produces `graph-cache.json` (ignored) and feeds the site build adapter.

:::

| Input or output                                      | Tracked    | Holds                                                                                               |
| ---------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------- |
| In-scope Markdown                                    | Yes        | Nodes and their frontmatter IDs                                                                     |
| `docs/.og/edges.tsv`                                 | Yes        | Authored edges only                                                                                 |
| `docs/.og/og.config.json`                            | Yes        | Scope config: the Product folder                                                                    |
| `docs/.ogignore`                                     | Yes        | Paths the graph leaves out; see [Ops Model → `.ogignore`](<01 Ops Model.md#ogignore>)               |
| `docs/.og/.gitattributes`                            | Yes        | `edges.tsv text eol=lf merge=text`                                                                  |
| `docs/.og/edges-migration.json`                      | Yes        | The authority record of the one-time legacy switch; see [Legacy switch](#legacy-switch)             |
| Graph rules                                          | In the CLI | Derived edges, calculated from the inputs above                                                     |
| `docs/.og/graph-cache.json`                          | No         | The JSON cache: the calculated graph                                                                |
| `docs/.og/.edges.lock`                               | No         | Held while a writer replaces `edges.tsv`                                                            |
| `docs/.og/docs-operational-graph.pre-tsv.bak.sqlite` | No         | Protected copy of the legacy SQLite graph, taken by the legacy switch                               |
| Site JSON projections                                | No         | Build output of this repository's two sites; see [Visualization Model](<03 Visualization Model.md>) |

`docs/.og/.gitignore` ignores the cache, the lock, both backups and the legacy SQLite name. The package ships it and `.gitattributes` without the dot; `deployRenames` in `canonical/manifest.json` gives them their dotted names.

## Edge file

`docs/.og/edges.tsv` stores only authored edges. Write UTF-8 without a BOM and use LF row endings. The tab-separated header is `from_id`, `to_id`, `edge_type`. A header-only file is empty.

Escape backslash, tab, LF, and CR as `\\`, `\t`, `\n`, and `\r` within fields. Reject these:

- unknown or incomplete escapes, and raw CR
- rows with extra or missing fields, and empty fields
- an incorrect header
- duplicate records
- noncanonical order

A record's identity is its source ID, target ID, and edge type. Keep records unique. Sort them by decoded source ID, target ID, and type, in locale-independent UTF-8 byte order.

Use existing Markdown IDs exactly as stored. Edge validation rejects unresolved or ambiguous endpoints. It also rejects types outside the authored edge allowlist. `check` validates the edge file.

### Merging

Git merges `edges.tsv` with its built-in text merge and LF, as `docs/.og/.gitattributes` sets. Never configure Git's union merge driver for the edge file: it brings back an edge that one branch deleted.

Two branches that add different edges in the same sorted gap conflict. `node docs/.og/cli.mjs resolve-edges --dir .` settles that conflict by edge identity.

- It reads the merge base and both sides from Git's index (stages 1, 2 and 3).
- It keeps every edge that one side added or both sides kept. It keeps a deletion when the other side left that edge untouched.
- It writes the canonical file under the edge lock and leaves it unstaged for review.
- It validates the result against the merged documents. It exits 1 and lists `endpointErrors` when an endpoint does not resolve.
- An invalid side stops it, and you resolve the file by hand.

`check` reports invalid rows (including duplicate records) and unresolved or ambiguous endpoints as `edgeErrors`. This repository's `web-docs:build` fails on any of them, so CI validates every merged `edges.tsv`.

### Writes

Every write to `edges.tsv` takes one path. The writer takes the edge lock, rereads the file, changes it, validates it and replaces it atomically. These commands use it: `index --edge`, `unedge`, the authoring scan, the `reindex` prune and `resolve-edges`. Two concurrent writers keep both changes.

| Lock rule      | Behavior                                                                                                                                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Acquire        | The writer writes its PID and a random token (`<pid>\n<token>\n`) to a private temp file, then hard-links it to `docs/.og/.edges.lock`. No reader sees a half-written lock. A PID-only lock from an older version is still read. |
| Wait           | A live holder is waited for, up to 10 seconds                                                                                                                                                                                    |
| Unreadable PID | A young lock with no readable PID is treated as held, since its writer may still be filling it. An older one is stale.                                                                                                           |
| Stale lock     | A lock whose process is dead is renamed to a unique tombstone, then removed. Only one process wins the rename. A tombstone with another inode or other content is a newer lock, and it is linked back.                           |
| Release        | A writer removes the lock only while it has the same inode and the same content. Linux can reuse a freed inode at once, so the inode alone does not prove ownership.                                                             |

On Windows, the atomic rename retries when another reader holds the target.

## JSON cache

The CLI keeps the calculated graph in an ignored JSON cache in `docs/.og/`. A read rebuilds the cache when it is missing, stale or corrupt.

The fingerprint check reads file stats first. `builtAtMs` records when the fingerprint was taken. A Markdown file is trusted by mtime and size only when its recorded mtime is at least 2 seconds older. Otherwise the file is racily clean, as in Git, and its content hash is compared. A file whose mtime or size changed is hashed too. A cache written before this rule (cache version 1) rebuilds once.

| Fingerprint input                 | Compared by                                                                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Every Markdown path under `docs/` | Path, mtime and size when the mtime is at least 2 s older than `builtAtMs`; a content hash otherwise or when mtime or size changed |
| `edges.tsv`                       | Content hash                                                                                                                       |
| `og.config.json`                  | Content hash                                                                                                                       |
| `docs/.ogignore`                  | Content hash                                                                                                                       |
| LLD folder list                   | Hash of the top-level folder names (mirrors edges depend on them)                                                                  |
| Graph rules version               | Exact value                                                                                                                        |
| The tool's own modules            | Hash of every `docs/.og/*.mjs` except tests, so a refreshed tool rebuilds the cache                                                |

- The rebuild writes the cache atomically.
- The rebuild rechecks the fingerprint before the atomic rename. It retries up to 3 times when inputs changed, then fails.
- On invalid inputs a read returns a clear error and keeps any usable cache.
- Git ignores the cache, and the canonical payload does not ship it.
- `check` reads the graph without writing the cache.
- Only a first install (launch / `reindex-graph` Step 0, from the package seed) and the one-time `migrate-edges` create `edges.tsv`; no CLI command does. A missing edge file is an error.
- No command writes `graph.mmd` or uses SQLite.
- Reads and site builds never modify Markdown or the TSV.
- `query`, `search` and `list` answer from this graph.

## Graph model

Nodes come from in-scope Markdown frontmatter. Authored edges come from `edges.tsv`. Derived edges come from the graph rules.

| Node field    | Source                                        |
| ------------- | --------------------------------------------- |
| `id`          | Frontmatter `id`; stable identity             |
| `tier`        | One of HLD/LLD/EngineeringGuide/Story/Product |
| `type`        | Frontmatter `type`, the doc's OKF type        |
| `path`        | Relative repo path                            |
| `title`       | Frontmatter `title`                           |
| `description` | Frontmatter `description`; may be empty       |
| `tags`        | Frontmatter `tags`; may be empty              |
| `created_at`  | Frontmatter `generated.at`                    |
| `modified_at` | Frontmatter `updated.at`                      |

The frontmatter keys, owners and accepted YAML are in [Knowledge Base Format → Frontmatter contract](<./05 Knowledge Base Format.md#frontmatter-contract>).

| Edge field  | Meaning                                                                                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `from_id`   | Source node `id`                                                                                                                                                               |
| `to_id`     | Target node `id`                                                                                                                                                               |
| `edge_type` | One of the nine types in `01 Ops Model.md`'s node and edge model                                                                                                               |
| authored    | The six authored types (five graduation types plus `references`) live in `edges.tsv`. The three derived types (`mirrors-consistent`, `mirrors-gap`, `keyword-match`) never do. |

The same edge between the same two docs is never recorded twice. A repeat write keeps one record.

### Why an edge list, not a single parent reference

The graph holds an edge list, not a single parent reference per doc. A doc can have several outgoing edges of different types. For example, one Story doc has edges to an HLD doc, an LLD doc and an Engineering Guide doc, each with a different edge type. A single parent reference allows only one parent per doc. It also cannot hold the derived mirror edge, which relates an HLD container to its LLD folder rather than a parent and child.

### Why a stable string identity, not an internal counter

Each doc's ID is a stable string stored in the doc's own frontmatter. The graph must be regenerable from Markdown alone. An internal counter would depend on build order and could change on a rebuild. The ID must also be readable from the doc file without querying the graph.

### Example

Markdown nodes:

| id                | tier             | path                                             | title         |
| ----------------- | ---------------- | ------------------------------------------------ | ------------- |
| `s-20261102-a1b2` | Story            | `Stories/[ND-42] Example/design/`                | Example Story |
| `hld-web`         | HLD              | `Target Architecture (HLD)/v1/Containers/Web.md` | Web           |
| `lld-web`         | LLD              | `System Architecture (LLD)/Web/00. Overview.md`  | Web Overview  |
| `eg-deploy`       | EngineeringGuide | `Engineering Guide/12 Deploy.md`                 | Deploy        |

`edges.tsv`:

```text
from_id	to_id	edge_type
s-20261102-a1b2	eg-deploy	impl-to-engineering-guide
s-20261102-a1b2	hld-web	story-to-hld
s-20261102-a1b2	lld-web	impl-to-lld
```

The graph rules add `hld-web` → `lld-folder:Web` as `mirrors-consistent`, because the LLD folder `Web/` exists. That edge is derived, so it never appears in the TSV or in either site projection.

## Build mechanism

One graph calculation module serves every caller. The CLI and the site build adapter both call it, so there is no second copy of the graph rules.

```mermaid
flowchart TD
    subgraph BUILD ["⚙️ Site builds (this repository)"]
        direction TB
        HOOK["web-docs:build · web-explorer:build"]:::build
        ADAPTER["Shared JSON adapter"]:::build
    end

    subgraph AGENT ["🧰 Agent / developer, on demand"]
        direction TB
        SKILL["bootstrap · lifecycle writes · reads"]:::skill
    end

    MODULE["📜 Graph calculation module<br/>cli.mjs + satellites"]:::module
    TSV[("🗄️ docs/.og/edges.tsv")]:::store
    CACHE[("🗄️ Ignored JSON cache")]:::store
    OUT[("🗄️ Site JSON projections")]:::store

    HOOK --> ADAPTER -->|"invokes"| MODULE
    SKILL -->|"invokes"| MODULE
    MODULE -->|"authoring writes"| TSV
    MODULE -->|"rebuilds"| CACHE
    ADAPTER -->|"writes"| OUT

    classDef build  fill:#1A6B3C,stroke:#14532d,color:#fff
    classDef skill  fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef module fill:#D97706,stroke:#B45309,color:#fff
    classDef store  fill:#4B5563,stroke:#374151,color:#fff

    style BUILD fill:#F0FDF4,stroke:#14532d,color:#14532D
    style AGENT fill:#F5F3FF,stroke:#6C3483,color:#3B0764
```

::: details Text version

- Site builds in this repository: `web-docs:build` and `web-explorer:build` call the shared JSON adapter, which invokes the graph calculation module.
- Agent or developer, on demand: bootstrap, lifecycle writes and reads invoke the graph calculation module.
- The graph calculation module (`cli.mjs` and satellites) makes authoring writes to `docs/.og/edges.tsv` and rebuilds the ignored JSON cache.
- The shared JSON adapter writes the site JSON projections.

:::

An agent or developer calls the CLI for bootstrap, for lifecycle writes at Document/Publish time, and for reads. The site builds call it through the adapter and never write the inputs. The same scan that reads `title` from frontmatter also reads `description` and `tags`.

- `reindex` and `build` write only `id` into a doc, never `type`.
- `build` and `reindex` read `description`, else `purpose`, and `tags`, else `keywords`.
- They exit 0 and report `frontmatterErrors`, `scopeViolations` and `orphanedAuthored` in their JSON output.

## `migrate`

`node docs/.og/cli.mjs migrate --dir ROOT [--check] [--dry-run] [--allow-dirty]` brings a project's docs to the frontmatter contract and the OKF layout in one idempotent pass. A second run changes nothing.

| Flag            | Effect                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------- |
| (none)          | Runs every step and writes files                                                               |
| `--check`       | Writes no doc files. Prints `{pending, counts, missingConfig, invalidConfig}`. Always exits 0. |
| `--dry-run`     | Writes no doc files. Runs every step in memory and prints the same JSON as a real run.         |
| `--allow-dirty` | Skips the clean-worktree precondition                                                          |

**Precondition.** `migrate` refuses dirty `.md` files: those under `docs/` and the files the stray-id cleanup will touch. Changes under `docs/.og/` never count as dirty.

**Pending.** `--check` reports `pending: true` when any of these holds:

- An in-scope doc has `purpose:` or `keywords:`, or lacks `type`.
- An `index.md` other than `docs/index.md` carries OG keys (`id`, `purpose`, `keywords`).
- A content-bearing `index.md` still holds its prose.
- A folder is in `overviewConflicts`.
- A present bundle root lacks `index.md`, or its `index.md` lacks `okf_version: "0.2"`.

**Steps**, in order:

| #   | Step                      | What it does                                                                                                                                                                                           |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Config                    | Creates `docs/.og/og.config.json` when absent, from the launch Product-folder answer. Writes `{}` when that answer is "none" or the launch answers record the project as Project-scoped.               |
| 2   | Prose move and navigation | Moves each content-bearing `index.md`'s prose to `00 Overview.md` in the same folder, with its `id`. Writes the `index.md` bullets: `00 Overview` first, then each concept doc in file-name order.     |
| 3   | Frontmatter rewrite       | Rewrites every in-scope doc to the frontmatter contract: renames `purpose` → `description` and `keywords` → `tags`, seeds `title`, `type`, `generated` and `updated` with `by: process:okf-migration`. |
| 4   | Strip OG keys             | Removes `id`, `purpose` and `keywords` from every `index.md` except `docs/index.md`                                                                                                                    |
| 5   | Bundle roots              | Creates each missing bundle root `index.md`, or adds `okf_version: "0.2"` to an existing one                                                                                                           |
| 6   | Stray-id cleanup          | Removes an unowned OG-shaped `id` from git-tracked `.md` files outside `docs/` when it is the only frontmatter key. Reports any other case.                                                            |
| 7   | Reindex                   | Rebuilds the graph from the rewritten files                                                                                                                                                            |
| 8   | Report                    | Prints the JSON result                                                                                                                                                                                 |

- Step 2 treats fenced code blocks as prose: headings and link-like lines inside a fence move to `00 Overview.md` unchanged and never become `index.md` navigation.
- Step 3 seeds `generated.at` from the file's first git commit and `updated.at` from its last, converted to UTC. A file with no git history gets the current time.
- `migrate` leaves `docs/index.md` unchanged.
- In approved and archived Story files, `migrate` edits frontmatter only.
- **Overview collision.** When a folder already has a `00 Overview.md`, `migrate` lists it in `overviewConflicts` and leaves the folder unchanged. `--check` stays pending until a writer resolves it.

| Report key          | Lists                                                              |
| ------------------- | ------------------------------------------------------------------ |
| `needsWriter`       | Docs a writer must fix, as `{ path, reason, line? }`               |
| `overviewConflicts` | Folders whose `00 Overview.md` already existed                     |
| `missingConfig`     | `true` when `og.config.json` is absent and no launch answer exists |
| `invalidConfig`     | The reason `og.config.json` was ignored, or `null`                 |
| `orphanedAuthored`  | Authored edges on pruned documents                                 |

`migrate` exits 1 only when it refuses to run: dirty `.md` files without `--allow-dirty`. Report-only items exit 0.

## Legacy switch

Releases up to 4.4 kept the whole graph in a tracked SQLite file, `docs/.og/docs-operational-graph.sqlite`. 4.5.0 moves its authored edges to `edges.tsv` once, through the package command `node <implementation-harness package>/scripts/migrate-edges.mjs --dir .`. The upgrade steps are in [Update → Updating to 4.5.0](<../09 Distribution/02 Update.md#updating-to-4-5-0-authored-edges-in-tsv>).

**Legacy gate.** While the legacy SQLite exists and `docs/.og/edges-migration.json` does not, every graph command exits 1, names the package command and writes nothing.

`migrate-edges` is the only code that reads SQLite. It ships in the package and is never deployed into a project. It runs the project's deployed `docs/.og/` modules, so the 4.5.0 bundle must be applied first.

| Check or step        | Rule                                                                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| OKF baseline         | Schema v1, a valid `og.config.json`, no retired `impl-to-readme` edge, no unknown authored type, and `migrate --check` not pending                                                                           |
| Endpoints            | Every authored edge resolves to exactly one in-scope doc ID                                                                                                                                                  |
| Node parity          | The graph rebuilt from Markdown and the exported edges matches the legacy nodes on eight fields                                                                                                              |
| Derived parity       | `keyword-match` matches exactly. A `mirrors-*` row only the legacy graph has is stale history: it is dropped and listed in `droppedStaleMirrors`.                                                            |
| Leaving scope        | A legacy node that `.ogignore` now excludes, such as `docs/index.md`, is not compared. Its authored edges are exported and listed in `leavingScope`; the next `reindex` prunes them into `orphanedAuthored`. |
| Existing `edges.tsv` | An identical file is accepted. A divergent one stops the run, and both sources are kept.                                                                                                                     |
| Switch               | Under the edge lock: recheck the SQLite hash, copy the protected backup, install `edges.tsv`, then write `edges-migration.json`                                                                              |
| Removal              | After the record is written: `git rm --cached` in a Git repository, then delete the legacy SQLite and `graph.mmd`                                                                                            |

- Every refusal writes nothing. The legacy SQLite, Markdown and any existing `edges.tsv` stay as they were.
- A rerun with the authority record verifies it, finishes an interrupted removal and changes nothing else.
- `--verify` checks the record, `edges.tsv` and, while it still exists, the SQLite hash. It writes nothing.
- The record is tracked, so a teammate who pulls the switch is not blocked by the gate.
- The protected backup is ignored by Git. No patch deletes it.

On this repository the switch exported 267 authored edges and dropped 6 stale `mirrors` rows. The next `reindex` pruned `docs/index.md` and its 2 `references` edges, leaving 265 authored edges and 250 nodes.

## Compatibility rule

`id` and the edge identity `(from_id, to_id, edge_type)` are stable contracts. Authoring, merging and the site projections all rely on them.

| Artifact             | Contract                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `edges.tsv`          | The fixed header and the format rules above. Authored edges are always preserved.                                                          |
| JSON cache           | Not a contract. A read rebuilds it from the inputs when it is missing, stale or corrupt.                                                   |
| Site JSON projection | Carries a schema version. Browsers validate it before display; see [Visualization Model](<03 Visualization Model.md#projection-contract>). |
