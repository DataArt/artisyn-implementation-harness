---
type: Design Frame
title: GH-42 Operational Graph Storage for Team Collaboration
description: Requirements for mergeable authored edges and a data-preserving Operational Graph upgrade.
tags: [operational graph, authored edges, storage]
generated: { by: process:design-frame, at: 2026-12-02T01:39:40Z }
updated: { by: process:design-frame, at: 2026-12-02T01:46:50Z }
---

# GH-42 — Operational Graph Storage for Team Collaboration

## Problem

```mermaid
flowchart TD
    A["Branch A edits an authored edge"]:::primary --> DB[("Tracked SQLite<br/>Authored and derived edges")]:::store
    B["Branch B edits an authored edge"]:::primary --> DB
    DB --> M["Tracked graph.mmd"]:::store
    DB --> C["Git merge conflicts<br/>Choosing one SQLite file can discard authored edges"]:::problem
    M --> C

    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

Independent edge changes land in the same tracked SQLite file. Git cannot reconcile its rows, and picking either version can discard edits from the other branch. The generated Mermaid file can also conflict. The design must select how to store and merge authored edges in Git.

## Success

### Known ECs

The ticket proposes TSV with `merge=union`. The developer asked to compare CSV, TSV and JSON before settling that choice. [GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42)

| ID  | Criterion                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EC1 | The ticket baseline stores authored edges in `docs/.og/edges.tsv`, keyed by document ID, sorted and deduplicated, with `merge=union`.                                                 |
| EC2 | Git ignores SQLite and `graph.mmd`. Remove both files from version control in this repo and in the canonical templates.                                                               |
| EC3 | `index --edge`, `unedge` and the `reindex-graph` scan write authored edges to the tracked store. `reindex` and `build` load them.                                                     |
| EC4 | Read commands check a fingerprint and rebuild a missing or stale cache.                                                                                                               |
| EC5 | Pruning a deleted document also removes its authored edges. `check` validates the tracked edge file.                                                                                  |
| EC6 | `og migrate` exports existing authored edges. The rebuilt graph matches this repo's graph before migration.                                                                           |
| EC7 | Tests cover an edge round trip, independent additions merging cleanly in a temporary Git repository, preserved deletion, missing and stale cache rebuilds, and migration equivalence. |
| EC8 | Ship a harness release with a patch for consumer upgrades through `patch apply`. Release notes explain the cutover conflict.                                                          |
| EC9 | Update the Operational Graph implementation docs, Documents Flow article and `reindex-graph` reference.                                                                               |

### Proposed ECs

| ID   | Criterion                                                                                                                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EC10 | [proposed] Preserve a deletion or raise an explicit conflict when another branch adds a neighboring edge. Verify Git's result and restore canonical file order after the merge.                                              |
| EC11 | [proposed] A retry after interruption preserves authored edges specific to the consumer or branch. Verify the export before retiring legacy data. Test clean checkouts and checkouts with local authored changes.            |
| EC12 | [proposed] A clean CI checkout builds the IDE Mermaid file and both browser views without checked-in generated files. Verify node and edge parity against each view's contract, asset URLs and the Web Docs static fallback. |
| EC13 | [proposed] Concurrent local writes preserve both authored updates. A read that rebuilds the cache leaves the tracked edge file untouched.                                                                                    |

## Decisions

These three decisions are proposed for developer confirmation.

| #   | Decision                                                                                                                                                                                                                             | Why it's independent                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Authored edge format and Git merge behavior.** Compare CSV, TSV, JSON arrays, JSON Lines and tracked SQLite. For each text format, assess how merges preserve deletions or raise a conflict.                                       | This choice defines what authors commit and how Git merges changes. The rollout and browser asset can be chosen separately. |
| 2   | **Migration and downstream patch cutover.** Compare exporting and verifying edges before a one-time switch with a compatibility period across releases. Assess how each option preserves branch-local and downstream edges on retry. | Either rollout can deliver the chosen format. The tradeoffs are upgrade timing, retry behavior and data preservation.       |
| 3   | **Browser graph delivery.** Compare publishing rebuilt SQLite with producing a versioned JSON snapshot at build time. Check the Web Docs static fallback and the Dogfood page export of authored edges.                              | The static sites can use either generated asset with any chosen Git source format.                                          |

## Boundaries

| Boundary     | Scope                                                                                                                                                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| In scope     | Compare strict CSV, TSV, JSON arrays, JSON Lines and the current SQLite baseline. Cover graph commands, cache behavior, the canonical payload and launch, repository migration and downstream patch upgrades. Check compatibility with IDE Mermaid, the Web Docs Graph Explorer and its fallback, and the Web Explorer Dogfood page export. |
| Out of scope | Site redesign, changes to the wider frontmatter contract and standing infrastructure.                                                                                                                                                                                                                                                       |

## Constraints

| Area           | Constraint                                                                                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity       | Authored edges use stable document IDs from Markdown frontmatter. Document moves preserve those IDs.                                                                                                 |
| Installed data | The upgrade must account for the existing SQLite schema v0 to v1 compatibility path. The current repo database contains 258 authored edges and 2,507 derived edges. The canonical seed has no edges. |
| Patch delivery | `patch apply` supports text diffs and explicit deletions. The existing upgrade flow runs graph migration and reindexing after patch application.                                                     |
| Web rendering  | Both sites are public and static. Web Docs reads a SQLite asset and has a static fallback. The Dogfood page consumes a JSON export of nodes and authored edges.                                      |

## Links

- [GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42)
- [Context, merge fixtures and storage evidence](Report.md)
- [Storage and Build Model](<../../../../Harness/07 Operational Graph/02 Storage and Build Model.md>)
- [Visualization Model](<../../../../Harness/07 Operational Graph/03 Visualization Model.md>)
- [Harness Update](<../../../../Harness/09 Distribution/02 Update.md>)
