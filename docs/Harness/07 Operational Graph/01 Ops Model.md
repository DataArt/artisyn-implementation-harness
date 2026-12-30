---
id: 04bbbf49
type: Product Concept
title: Ops Model
description: Describe the knowledge graph's system context, node and edge model, scope guard, and how lifecycle, launch and upgrade flows wire into it.
tags:
  [
    knowledge graph,
    ops model,
    system context,
    operational-graph,
    implementation-harness launch,
    reindex-graph,
    scope guard,
    ogignore,
    og.config.json,
    migrate,
    check,
  ]
generated: { by: process:okf-migration, at: 2026-11-02T14:35:32Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Ops Model

The knowledge graph is additive tooling: a CLI entry (`cli.mjs`) with its satellite modules, plus one tracked edge file, `docs/.og/edges.tsv`. No new container joins the architecture.

- Existing documents keep their Markdown IDs through moves. `edges.tsv` uses those IDs for source and target.
- The authoring paths write `edges.tsv` and apply pruning under the same write protection.
- A read calculates the graph from current inputs. It rebuilds the ignored JSON cache when that cache is missing, stale or corrupt.
- Site builds use the same graph rules and leave Markdown and the TSV untouched.

[Storage and Build Model](<02 Storage and Build Model.md#storage-model>)

## System context

OG reads and writes only under `docs/`. The Product folder comes from `docs/.og/og.config.json`.

```mermaid
flowchart TD
    DEV(["👤 Developer / Agent"]):::actor

    subgraph HARNESS ["🧰 Bootstrap & lifecycle skills"]
        direction TB
        BOOT["🚀 /implementation-harness launch"]:::skill
        CTX["🎯 /dev context\n/design frame · research"]:::skill
        PUB["📤 /dev document\n/design publish"]:::skill
    end

    SCRIPT["📜 cli.mjs + satellites\nbuild · index · query · search · list\nmigrate · check · resolve-edges\nreindex · unedge"]:::tool
    TSV[("🗄️ docs/.og/edges.tsv\nauthored edges, tracked")]:::store
    CACHE[("🗄️ docs/.og/\nIgnored JSON cache")]:::store
    CFG["⚙️ docs/.og/og.config.json\nProduct folder"]:::cfg

    subgraph DOCS ["🏛️ Permanent docs/"]
        direction LR
        HLD["🗺️ HLD"]:::hld
        LLD["🔧 LLD"]:::lld
        EG["📖 Engineering Guide"]:::eg
        PCTX["🧠 Product folder\n(this repo: docs/Harness/)"]:::pctx
    end
    STORY["📁 Stories/TICKET"]:::story

    CI["⚙️ Site builds (this repository)\nweb-docs:build · web-explorer:build"]:::infra
    ADAPTER["📜 Shared JSON adapter"]:::tool
    WEB["🌐 Graph pages\nWeb Docs · Operational Graph"]:::web

    DEV --> BOOT & CTX & PUB
    BOOT --> SCRIPT
    CTX --> SCRIPT
    PUB --> SCRIPT
    CFG -->|"Product tier prefix"| SCRIPT
    SCRIPT -->|"validated atomic writes"| TSV
    SCRIPT -->|"rebuild when stale"| CACHE
    SCRIPT -. reads/writes IDs + edges .-> HLD
    SCRIPT -. reads/writes IDs + edges .-> LLD
    SCRIPT -. reads/writes IDs + edges .-> EG
    SCRIPT -. reads/writes IDs + edges .-> PCTX
    SCRIPT -. reads/writes IDs .-> STORY
    CI --> ADAPTER
    ADAPTER -->|"same graph rules"| SCRIPT
    ADAPTER -->|"versioned JSON"| WEB

    classDef actor fill:#2C3E50,stroke:#1A252F,color:#fff
    classDef skill fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef tool  fill:#D97706,stroke:#B45309,color:#fff
    classDef store fill:#4B5563,stroke:#374151,color:#fff
    classDef hld   fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef lld   fill:#0E7490,stroke:#0c4a6e,color:#fff
    classDef eg    fill:#065F46,stroke:#064e3b,color:#fff
    classDef pctx  fill:#7C3AED,stroke:#5B21B6,color:#fff
    classDef story fill:#D97706,stroke:#B45309,color:#fff
    classDef infra fill:#1A6B3C,stroke:#14532d,color:#fff
    classDef web   fill:#0E7490,stroke:#0c4a6e,color:#fff
    classDef cfg   fill:#FEF3C7,stroke:#B45309,color:#78350F

    style HARNESS fill:#F5F3FF,stroke:#6C3483,color:#3B0764
    style DOCS fill:#F8FAFC,stroke:#374151,color:#1F2937
```

::: details Text version

- The Developer / Agent runs the bootstrap and lifecycle skills: `/implementation-harness launch`, `/dev context` with `/design frame` and research, and `/dev document` with `/design publish`.
- All three skills call `cli.mjs` and its satellites: build, index, query, search, list, migrate, check, resolve-edges, reindex, unedge.
- `docs/.og/og.config.json` gives `cli.mjs` the Product folder tier prefix.
- `cli.mjs` makes validated atomic writes to `docs/.og/edges.tsv` (authored edges, tracked).
- `cli.mjs` rebuilds the ignored JSON cache in `docs/.og/` when it is stale.
- `cli.mjs` reads and writes IDs and edges in the permanent `docs/` (HLD, LLD, Engineering Guide, and the Product folder, which is `docs/Harness/` in this repo). It reads and writes only IDs in `Stories/TICKET`. These links are dashed.
- The site builds in this repository (`web-docs:build`, `web-explorer:build`) call the shared JSON adapter. The adapter applies the same graph rules through `cli.mjs` and writes versioned JSON for the graph pages in Web Docs and the Operational Graph.

:::

## Node and edge model

```mermaid
flowchart LR
    subgraph NODES ["Node types"]
        direction TB
        N1["HLD"]:::hld
        N2["LLD"]:::lld
        N3["EngineeringGuide"]:::eg
        N4["Story\n(design/solution/impl as attributes)"]:::story
        N5["Product\n(Product folder from og.config.json,\nthis repo: docs/Harness/)"]:::pctx
    end

    N4 -->|"story-to-product"| N5
    N4 -->|"story-to-hld"| N1
    N4 -->|"impl-to-hld"| N1
    N4 -->|"impl-to-lld"| N2
    N4 -->|"impl-to-engineering-guide"| N3
    N1 -.->|"references\n(scan-authored)"| N3
    N1 -.->|"mirrors-consistent / mirrors-gap\n(derived)"| N2
    N2 -.->|"keyword-match\n(derived)"| N3

    classDef hld   fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef lld   fill:#0E7490,stroke:#0c4a6e,color:#fff
    classDef eg    fill:#065F46,stroke:#064e3b,color:#fff
    classDef story fill:#D97706,stroke:#B45309,color:#fff
    classDef pctx  fill:#7C3AED,stroke:#5B21B6,color:#fff

    style NODES fill:#F8FAFC,stroke:#374151,color:#1F2937
```

::: details Text version

Node types: HLD, LLD, EngineeringGuide, Story (with design, solution and impl as attributes), and Product (the Product folder from `og.config.json`; in this repo, `docs/Harness/`).

Authored edges, all from Story (solid lines):

- `story-to-product` → Product.
- `story-to-hld` and `impl-to-hld` → HLD.
- `impl-to-lld` → LLD.
- `impl-to-engineering-guide` → EngineeringGuide.

Edges the tool finds itself (dashed lines):

- HLD → EngineeringGuide: `references`, scan-authored.
- HLD → LLD: `mirrors-consistent` or `mirrors-gap`, derived.
- LLD → EngineeringGuide: `keyword-match`, derived.

:::

A Story's `design/`, `solution/`, `impl/` subfolders are attributes of its single `Story` node, not separate sub-nodes. Each project bootstrapping the harness instantiates its own `Product` tier under its own name; this repo's instance is `docs/Harness/`.

Nine edge types exist in total, in three families, per `docs/.og/constants.mjs`:

- **`EDGE_TYPES`** (5 types, authored): `story-to-product`, `story-to-hld`, `impl-to-hld`, `impl-to-lld`, `impl-to-engineering-guide` — the named graduation actions from `03 Lifecycles/05 Documents Flow.md`, each authored as a Story-to-destination-tier edge in `edges.tsv` by `index()`'s `--edge` flag.
- **`SCAN_EDGE_TYPES`** (1 type, authored): `references` — a generic content cross-reference, authored by `reindex-graph.md`'s intelligent scan when a doc's content names another doc it references, not a graduation event.
- **`DERIVED_EDGE_TYPES`** (3 types, derived): `mirrors-consistent`/`mirrors-gap`, computed by diffing HLD container file names (`Target Architecture (HLD)/<Version>/Containers/<Name>.md`) against LLD folder names (`System Architecture (LLD)/<Name>/`), per the naming convention in `docs/Engineering Guide/Documentation/02 Structure.md`; and `keyword-match`, computed from shared `tags:` frontmatter tokens between any two docs. Neither pair is ever authored.

HLD version supersession is not modeled as a graph edge — the existing folder-per-version/README-router convention already covers it.

The docs-site Graph Explorer has three edge filter buckets. `keyword-match` is automatic, the largest group, with the most recessive styling. `references` holds scan-authored content links. `graduation` holds the five `EDGE_TYPES` types. The `mirrors-*` pair has no bucket, because it points at LLD-folder placeholders that the public projection leaves out. See `03 Visualization Model.md`.

## Graph type

Nodes are typed — each is one of the five types above. Edges are typed and directed — each of the nine types above has a defined source-tier → destination-tier meaning, except `references` and `keyword-match`, which may connect any two tiers. The six authored edge types (the five graduation types plus `references`) are written to `edges.tsv` by a lifecycle action or the intelligent scan. The three derived types (`mirrors-consistent`, `mirrors-gap`, `keyword-match`) are calculated on every read and never stored. Cycles are permitted — edges are typed relationship statements, not a dependency or control-flow order, so nothing in this design enforces acyclicity.

## Settled interfaces

| Component                 | Settled interface                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cli.mjs` (+ satellites)  | The script. Ships from the canonical shipping root `skills/implementation-harness/canonical/docs/.og/`, deployed into a project's `docs/.og/` by `/implementation-harness launch`'s Materialize stage, by `/implementation-harness patch apply` on update, or by the standalone `/implementation-harness reindex-graph` route.                                                                                                |
| `docs/.og/edges.tsv`      | The project's authored edges. Project-owned and tracked; the package ships an empty seed for fresh installs. See [Storage and Build Model → Edge file](<./02 Storage and Build Model.md#edge-file>).                                                                                                                                                                                                                          |
| JSON cache in `docs/.og/` | The calculated graph. Ignored by Git and rebuilt by a read when missing, stale or corrupt. See [Storage and Build Model → JSON cache](<./02 Storage and Build Model.md#json-cache>).                                                                                                                                                                                                                                          |
| `docs/.og/og.config.json` | Names the Product folder: `{"productDir": "docs/Harness"}`. Project-owned; patches never overwrite it. An absent file or key means no Product tier. An invalid value (outside `docs/`, `docs/.og`, or equal to or overlapping another tier root) is ignored and reported as `invalidConfig`; `index --doc` on a path under it exits 1 naming `invalidConfig`. Tier names are static; only the path prefixes come from config. |
| `migrate`                 | Brings a project's docs to the frontmatter contract and the OKF layout in one idempotent pass. See [Storage and Build Model → `migrate`](<./02 Storage and Build Model.md#migrate>).                                                                                                                                                                                                                                          |
| `check`                   | Prints the conformance report as JSON and exits 0. See [Knowledge Base Format → Conformance check](<./05 Knowledge Base Format.md#conformance-check>).                                                                                                                                                                                                                                                                        |

## Scope guard

The scope guard decides which paths OG may index or write. It runs at OG's single write path and in the reindex walker.

```mermaid
flowchart LR
    classDef writer fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef bundle fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef og fill:#DCFCE7,stroke:#15803D,color:#14532D
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef reject fill:#FEE2E2,stroke:#B91C1C,color:#7F1D1D

    W["Writers<br/>@docs-writer · /design publish · /dev document"]:::writer
    B["Concept doc in a bundle<br/>frontmatter contract<br/>+ index.md bullet"]:::bundle
    I["index --doc"]:::og
    G{"Scope guard<br/>at OG's single write path"}:::og
    GR[("Graph<br/>edges.tsv · JSON cache")]:::store
    X["exit 1<br/>Out of scope [RULE]"]:::reject

    W -->|"1 · write"| B
    W -->|"2 · register"| I
    I --> G
    G -->|"in scope"| GR
    G -->|"outside docs/ · .og/ · .ogignore match"| X
```

::: details Text version

1. Writers (`@docs-writer`, `/design publish`, `/dev document`) write a concept doc in a bundle, with the frontmatter contract and an `index.md` bullet.
2. The writers register the doc with `index --doc`.
3. `index --doc` passes the path to the scope guard at OG's single write path.
   - In scope: the write reaches the graph (`edges.tsv` and the JSON cache).
   - Outside `docs/`, inside `.og/`, or matching `.ogignore`: exit 1 with "Out of scope [RULE]".

:::

A path is in scope only when it passes every rule. Rules run in order; the first failing rule wins.

| Rule id        | A path passes when                                                                    |
| -------------- | ------------------------------------------------------------------------------------- |
| `outside-docs` | It is under `docs/`                                                                   |
| `og-internal`  | It is not under `docs/.og/`                                                           |
| `ogignore`     | No `docs/.ogignore` line matches it, or the last line that matches it starts with `!` |

The error message is `Out of scope [RULE]: PATH`.

| Command                     | On an out-of-scope path             |
| --------------------------- | ----------------------------------- |
| `index --doc`, `index --to` | Exits 1 and writes nothing          |
| `reindex`, `build`          | Skips the file silently and exits 0 |

- `scopeViolations` in the `reindex`/`build` JSON lists files outside `docs/` or inside `docs/.og/` that still carry `id:`. Such a file stays a node until a writer removes its `id:`, so its authored edges are not lost silently.
- A `.ogignore` match is never a scope violation. The file is skipped silently, even when it still carries `id:`.
- A doc that newly matches `.ogignore` is pruned on the next `reindex`. Its authored edges are listed in `orphanedAuthored`, then removed from `edges.tsv`.
- Only `migrate` may write an `index.md` other than `docs/index.md`.
- Stray-id cleanup outside `docs/` is the one bounded exception to writing only under `docs/`. Only `migrate` does it, and only on git-tracked `.md` files whose sole frontmatter key is an OG-shaped `id` that no node owns.

Retired: the `AppReadme` tier and the `impl-to-readme` edge type. Edge validation rejects `impl-to-readme`.

### `.ogignore`

`docs/.ogignore` is the one place that keeps docs under `docs/` out of the graph. It has one rule per line, and `#` starts a comment.

| Line form       | Meaning                                                                                                            | Example                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| Without `*`     | A project-relative path prefix                                                                                     | `docs/vendor/`                      |
| With `*`        | A glob over the project-relative path. `**` matches any folders, none included. `*` stays within one path segment. | `docs/**/drafts/*.md`               |
| Starts with `!` | Puts matching docs back in scope. The last matching line decides, so a `!` line goes after the rule it narrows.    | `!docs/Stories/**/impl/2-report.md` |

- The package ships two defaults, `docs/**/index.md` and `docs/**/log.md`. Navigation pages and logs are not nodes, and the docs-site home `docs/index.md` is one of them.
- No rule is built into the code. A project that removes a default line makes those files ordinary docs.
- This repo's file also has `docs/Stories/`, `!docs/Stories/**/impl/2-report.md` and `!docs/Stories/**/solution/Architecture.md`. Of each story, only the implementation report and the solution architecture are graph nodes. After the reindex of 2026-12-30 the graph has 139 nodes, 30 of them under `docs/Stories/`.
- Matching is case-sensitive.
- The project owns the file. Launch and `reindex-graph` create it from the package's `canonical/docs/ogignore` when it is absent. When it exists, they append only the default lines it lacks and keep every other line. `patch apply` follows the same rule.
- `check` still reads every `index.md` as its folder's navigation page, by file name, whatever `.ogignore` says.

## Lifecycle wiring

Read is required at Context Gathering/Research (`/dev context`, `/design frame`/`research`), with required fallback to existing grep/glob when the graph cannot be calculated or the script is unavailable.

Write is required but tool-automated, not manually authored, at Document/Publish (`/dev document`, `/design publish`): the writer writes the doc with contract frontmatter and adds its bullet to the folder `index.md`; the same script assigns `id`, and `type` when missing, and writes the corresponding graduation edge as a side effect of completing.

Context Gathering and Research query the graph first, with a required fallback to the existing grep/glob pattern when it isn't available:

```mermaid
sequenceDiagram
    actor Dev as Developer/Agent
    participant Phase as /dev context · /design frame/research
    participant Script as cli.mjs
    participant GR as Graph (JSON cache)
    participant Fallback as grep/glob pattern

    Dev->>Phase: start context gathering
    Phase->>Script: query()/search() by related edges
    alt graph available and current
        Script->>GR: read graph, rebuild cache if stale
        GR-->>Script: related docs by edge
        Script-->>Phase: related docs surfaced
        Phase-->>Dev: context already in hand
    else graph inputs invalid, migration pending, or script unavailable
        Script-->>Phase: unavailable
        Phase->>Fallback: fall back to grep/glob
        Fallback-->>Phase: context via existing pattern
        Phase-->>Dev: proceeds unblocked
    end
```

::: details Text version

1. Developer/Agent → `/dev context` · `/design frame`/research: start context gathering.
2. The phase → `cli.mjs`: `query()`/`search()` by related edges.
3. If the graph is available and current:
   1. `cli.mjs` → Graph (JSON cache): read the graph, rebuild the cache if stale.
   2. Graph → `cli.mjs`: related docs by edge.
   3. `cli.mjs` → the phase: related docs surfaced.
   4. The phase → Developer/Agent: context already in hand.
4. If the graph inputs are invalid, a migration is pending, or the script is unavailable:
   1. `cli.mjs` → the phase: unavailable.
   2. The phase → grep/glob pattern: fall back to grep/glob.
   3. grep/glob → the phase: context through the existing pattern.
   4. The phase → Developer/Agent: proceeds unblocked.

:::

```mermaid
sequenceDiagram
    actor Dev as Developer/Agent
    box rgb(219,234,254) Writers
        participant Pub as /design publish
    end
    box rgb(255,251,235) OKF bundle
        participant Tier as Destination tier doc
        participant Idx as Folder index.md
    end
    box rgb(240,253,244) Operational Graph
        participant Script as cli.mjs
        participant GR as edges.tsv
    end

    Dev->>Pub: complete publish
    Pub->>Tier: write doc with contract frontmatter
    Pub->>Idx: add or update the doc's bullet
    Pub->>Script: index --doc · assign id, and type when missing · write graduation edge
    Script->>GR: write graduation edge atomically
    Script-->>Pub: graph updated as side effect of publish completing
```

::: details Text version

Participants: Developer/Agent; the writer `/design publish`; the OKF bundle (destination tier doc, folder `index.md`); the Operational Graph (`cli.mjs`, `edges.tsv`).

1. Developer/Agent → `/design publish`: complete publish.
2. `/design publish` → destination tier doc: write the doc with contract frontmatter.
3. `/design publish` → folder `index.md`: add or update the doc's bullet.
4. `/design publish` → `cli.mjs`: `index --doc`. It assigns the id, and the type when missing, and writes the graduation edge.
5. `cli.mjs` → `edges.tsv`: write the graduation edge atomically.
6. `cli.mjs` → `/design publish`: the graph is updated as a side effect of publish completing.

:::

`/dev document` records each graduation edge from the story's `2-report.md`. It updates app READMEs through `@docs-writer` and records them in the story's `2-report.md` only. An app README is not a graph node and gets no edge.

## Bootstrap and upgrade wiring

Patch apply and launch both lead to `reindex-graph`, which runs `migrate`, `build` and `check` in that order.

```mermaid
flowchart LR
    classDef flow fill:#EDE9FE,stroke:#6D28D9,color:#3B0764
    classDef og fill:#DCFCE7,stroke:#15803D,color:#14532D
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef cfg fill:#FEF3C7,stroke:#B45309,color:#78350F

    PA["patch apply<br/>deploys new OG code"]:::flow
    LA["launch<br/>Product-folder answer"]:::flow
    CFG["og.config.json<br/>productDir"]:::cfg
    RG["reindex-graph"]:::flow
    M["migrate<br/>--check · --dry-run · run"]:::og
    BU["build"]:::og
    CK["check<br/>conformance report"]:::og
    GR[("Graph<br/>edges.tsv · JSON cache")]:::store

    MEG["migrate-edges<br/>(legacy SQLite only)"]:::flow

    PA -.->|"closing step:<br/>run next"| RG
    PA -.->|"legacy: run first"| MEG -.-> RG
    LA --> CFG
    LA --> RG
    RG --> M --> BU --> CK
    M --> GR
    BU --> GR
    CFG -.->|"Product tier"| BU
```

::: details Text version

- `patch apply` deploys new OG code. As its closing step it tells you to run `reindex-graph` next (dashed).
- On a legacy SQLite install, `patch apply` runs `migrate-edges` first, then `reindex-graph` (dashed).
- `launch` writes the Product-folder answer to `og.config.json` (`productDir`) and runs `reindex-graph`.
- `reindex-graph` runs `migrate` (`--check`, `--dry-run`, run) → `build` → `check` (conformance report).
- `migrate` and `build` write the graph: `edges.tsv` and the JSON cache.
- `og.config.json` gives `build` the Product tier (dashed).

:::

The script ships from the canonical shipping root `skills/implementation-harness/canonical/docs/.og/`. `/implementation-harness launch`'s Materialize stage deploys it into the project's `docs/.og/` and runs it proactively: it assigns deterministic, collision-safe frontmatter IDs to any doc missing one and builds the initial graph in the same pass, silently on success. The standalone `/implementation-harness reindex-graph` route deploys and runs the same script on demand, without a full launch. `/implementation-harness patch apply` deploys updated OG code into an installed project and runs no migration. On a legacy SQLite install it runs the installed `build` once before the 4.5.0 bundle.

`/implementation-harness launch` invokes the same script to seed the graph for an existing doc tree:

```mermaid
sequenceDiagram
    actor Dev as Developer/Agent
    box rgb(245,243,255) Harness flows
        participant Boot as /implementation-harness launch
    end
    box rgb(240,253,244) Operational Graph
        participant Script as cli.mjs
        participant GR as JSON cache
    end
    box rgb(255,251,235) Project files
        participant Docs as Existing docs/
    end

    Dev->>Boot: launch bootstrap
    Boot->>Script: run build
    Script->>Docs: scan existing docs
    Script->>Docs: assign deterministic ID (skip if already present)
    Script->>GR: build initial graph from Markdown and edges.tsv
    GR-->>Boot: graph built
    Boot->>Script: migrate --check
    Script-->>Boot: pending flag
    Boot->>Script: check
    Script-->>Boot: conformance report
```

::: details Text version

Participants: Developer/Agent; the harness flow `/implementation-harness launch`; the Operational Graph (`cli.mjs`, JSON cache); the project files (existing `docs/`).

1. Developer/Agent → launch: launch bootstrap.
2. Launch → `cli.mjs`: run build.
3. `cli.mjs` → existing `docs/`: scan the existing docs.
4. `cli.mjs` → existing `docs/`: assign a deterministic ID, skipping docs that already have one.
5. `cli.mjs` → JSON cache: build the initial graph from Markdown and `edges.tsv`.
6. JSON cache → launch: graph built.
7. Launch → `cli.mjs`: `migrate --check`.
8. `cli.mjs` → launch: pending flag.
9. Launch → `cli.mjs`: `check`.
10. `cli.mjs` → launch: conformance report.

:::

| Flow                                 | Behaviour                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `launch`                             | Writes `docs/.og/og.config.json` from the launch Product-folder answer ("none" → `{}`). Creates the bundle root `index.md` files and the empty `edges.tsv` seed. Graph verify runs `migrate --check` and `check`.                                                                                                                                                                      |
| `launch` into a pre-existing `docs/` | Shows `migrate --dry-run`, asks the developer to confirm, then runs `migrate --allow-dirty`.                                                                                                                                                                                                                                                                                           |
| `reindex-graph`                      | Runs `migrate --check`. On `missingConfig` it asks for the Product folder and writes `og.config.json` before the dry-run. When pending, it shows `migrate --dry-run`, asks the developer to confirm, then runs `migrate`. Then `build`, then `check`.                                                                                                                                  |
| `reindex-graph`, `migrate` exits 1   | Stops, prints the reason and skips `build`.                                                                                                                                                                                                                                                                                                                                            |
| `reindex-graph`, developer declines  | Skips `migrate`, still runs `build` and `check`, and reports "migration pending".                                                                                                                                                                                                                                                                                                      |
| `patch apply`                        | Never runs a migration. When OG files changed, its closing step tells the developer to run `/implementation-harness reindex-graph`.                                                                                                                                                                                                                                                    |
| Legacy SQLite, not migrated          | Before the 4.5.0 bundle, `patch apply` runs the installed `build` once. After it, graph commands refuse and name the package command `migrate-edges`. `reindex-graph` copies nothing and stops. `patch apply` ends by telling the developer to run `migrate-edges` first. See [Update → Updating to 4.5.0](<../09 Distribution/02 Update.md#updating-to-4-5-0-authored-edges-in-tsv>). |

`reindex-graph` always prints the `check` report.

## Visualization surface

Web Docs and the Web Explorer Operational Graph page show the graph from versioned JSON. Each site's existing build generates its own JSON through the shared adapter. This delivery belongs to this repository, not the portable harness. [Visualization Model](<03 Visualization Model.md>)
