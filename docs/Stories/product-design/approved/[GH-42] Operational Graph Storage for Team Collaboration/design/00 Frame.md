---
id: 8080ee42
type: Design Frame
title: GH-42 Operational Graph Storage for Team Collaboration
description: Requirements for mergeable authored edges and a data-preserving Operational Graph upgrade.
tags: [operational graph, authored edges, storage]
generated: { by: process:design-frame, at: 2026-12-02T01:39:40Z }
updated: { by: process:design-frame, at: 2026-12-02T22:30:00Z }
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

On 2026-12-02, the developer made Web Docs and Web Explorer the two dogfood consumers in scope for graph visualization. The ticket's EC2 originally called for untracking and ignoring `graph.mmd`. The earlier EC12 called for regenerating it in CI. The updated criteria retire the file and require both web views to build independently from one agreed input contract.

On 2026-12-02, the developer also retired SQLite from the Operational Graph completely. After the 4.6 cutover, the CLI keeps an ignored, fingerprint-checked JSON cache of the calculated graph. Legacy SQLite is only an input to the one-time 4.6 migration, and the cleanup patch removes it.

| ID  | Criterion                                                                                                                                                                                                                                                                                                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EC1 | The ticket baseline stores authored edges in `docs/.og/edges.tsv`, keyed by document ID, sorted and deduplicated, with `merge=union`.                                                                                                                                                                                                                       |
| EC2 | Remove generated SQLite from version control in this repo and the canonical templates. Stop generating or using SQLite after cutover. The CLI keeps an ignored JSON cache of the calculated graph. Stop generating `graph.mmd`, remove the tracked copy from this repo and the canonical payload, and remove installed copies through the downstream patch. |
| EC3 | `index --edge`, `unedge` and the `reindex-graph` scan write authored edges to the tracked store. `reindex` and `build` load them.                                                                                                                                                                                                                           |
| EC4 | Read commands check a fingerprint and rebuild a missing, stale or corrupt JSON cache. No command reads or writes SQLite after cutover.                                                                                                                                                                                                                      |
| EC5 | Pruning a deleted document also removes its authored edges. `check` validates the tracked edge file.                                                                                                                                                                                                                                                        |
| EC6 | `migrate-edges` exports existing authored edges. The rebuilt graph matches this repo's graph before migration. The migration is the only reader of legacy SQLite.                                                                                                                                                                                           |
| EC7 | Tests cover an edge round trip, independent additions merging cleanly in a temporary Git repository, preserved deletion, missing, stale and corrupt JSON cache rebuilds, migration equivalence, and a check that no graph command opens SQLite after cutover.                                                                                               |
| EC8 | Ship a harness release with a patch for consumer upgrades through `patch apply`. Release notes explain the cutover conflict.                                                                                                                                                                                                                                |
| EC9 | Update the Operational Graph implementation docs, Documents Flow article and `reindex-graph` reference.                                                                                                                                                                                                                                                     |

### Proposed ECs

| ID   | Criterion                                                                                                                                                                                                                                                               |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EC10 | [proposed] Preserve a deletion or raise an explicit conflict when another branch adds a neighboring edge. Verify Git's result and restore canonical file order after the merge.                                                                                         |
| EC11 | [proposed] A retry after interruption preserves authored edges specific to the consumer or branch. Verify the export before retiring legacy data. Test clean checkouts and checkouts with local authored changes.                                                       |
| EC12 | Build Web Docs Graph Explorer and Web Explorer's Dogfood graph independently in clean CI from one agreed input contract, without checked-in generated assets or `graph.mmd`. Verify node and edge parity per view, asset URLs, and the Web Docs document list fallback. |
| EC13 | [proposed] Concurrent local writes preserve both authored updates. A read that rebuilds the JSON cache leaves the tracked edge file untouched.                                                                                                                          |

## Decisions

Decision 1 selects the tracked edge format. Decision 3 takes that choice as an input and applies only to this repository's two dogfood sites.

| #   | Decision                                                                                                                                                                                                                               | Why it's independent                                                                                                        |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Authored edge format and Git merge behavior.** Compare CSV, TSV, JSON arrays, JSON Lines and tracked SQLite. For each text format, assess how merges preserve deletions or raise a conflict.                                         | This choice defines what authors commit and how Git merges changes. The rollout and browser asset can be chosen separately. |
| 2   | **Migration and downstream patch cutover.** Compare exporting and verifying edges before a one-time switch with a compatibility period across releases. Assess how each option preserves branch-local and downstream edges on retry.   | Either rollout can deliver the chosen format. The tradeoffs are upgrade timing, retry behavior and data preservation.       |
| 3   | **Browser graph delivery.** Compare CI conversion to CSV, JSON, or SQLite with serving the selected source unchanged and decoding it in the browser. Preserve the Web Docs document list fallback and the Dogfood authored-only graph. | Decision 1 fixes the Git format. Decision 3 selects delivery for the two local sites.                                       |

## Boundaries

| Boundary     | Scope                                                                                                                                                                                                                                                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| In scope     | Compare strict CSV, TSV, JSON arrays, JSON Lines and the current SQLite baseline. Cover graph commands, the JSON cache that replaces SQLite, the canonical payload and launch, repository migration, downstream patch upgrades, and retirement of `graph.mmd`. Cover delivery for both dogfood sites and possible direct reuse of the chosen source. |
| Out of scope | Site redesign, changes to the wider frontmatter contract, standing infrastructure, and distributing browser graph delivery with the harness.                                                                                                                                                                                                         |

## Constraints

| Area           | Constraint                                                                                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity       | Authored edges use stable document IDs from Markdown frontmatter. Document moves preserve those IDs.                                                                                                      |
| Installed data | The upgrade must account for the existing SQLite schema v0 to v1 compatibility path. The current repo database contains 258 authored edges and 2,507 derived edges. The canonical seed has no edges.      |
| Runtime        | After cutover the Operational Graph has no SQLite dependency. Only the one-time 4.6 migration reads legacy SQLite.                                                                                        |
| Patch delivery | `patch apply` supports text diffs and explicit deletions. The existing upgrade flow runs graph migration and reindexing after patch application.                                                          |
| Web rendering  | Both sites are public and static. Web Docs Graph Explorer shows authored and derived edges and has a document list fallback. Web Explorer's Dogfood graph shows authored edges between indexed documents. |

## Links

- [GH-42](https://github.com/DataArt/artisyn-implementation-harness/issues/42)
- [Context, merge fixtures and storage evidence](Report.md)
- [Storage and Build Model](<../../../../../Harness/07 Operational Graph/02 Storage and Build Model.md>)
- [Visualization Model](<../../../../../Harness/07 Operational Graph/03 Visualization Model.md>)
- [Harness Update](<../../../../../Harness/09 Distribution/02 Update.md>)
