---
id: 2772d81d
type: Design Evaluation
title: GH-42 Authored Edge Format and Git Merge Behavior
description: Evaluate Git edge storage and merge behavior against data preservation requirements.
tags: [operational graph, design evaluation, authored edges]
generated: { by: process:design-evaluate, at: 2026-12-02T20:04:32Z }
updated: { by: process:design-solution, at: 2026-12-02T21:02:54Z }
---

# GH-42: Authored Edge Format and Git Merge Behavior — Evaluate

_Produced by the 🏗 Evaluate phase. The consolidated WAF assessment lives in `design/Report.md`._

## Requirements × Options Matrix

The rows apply the [Frame](<00 Frame.md>) to the [researched options](<01 Research - Authored Edge Format and Git Merge Behavior.md>). ✅ satisfies · ⚠️ partial or conditional · ❌ does not satisfy

| Requirement                                                 | A · Strict CSV                               | B · Strict TSV                             | C · JSON array                            | D · JSON Lines                             | E · Tracked SQLite                                           |
| ----------------------------------------------------------- | -------------------------------------------- | ------------------------------------------ | ----------------------------------------- | ------------------------------------------ | ------------------------------------------------------------ |
| EC1 · Sorted, unique tracked text                           | ✅                                           | ✅ TSV baseline                            | ✅                                        | ✅                                         | ❌ Binary store                                              |
| EC2 · Ignored JSON cache and `graph.mmd` retirement         | ✅                                           | ✅                                         | ✅                                        | ✅                                         | ❌ SQLite remains tracked                                    |
| EC3 · Authoring and read command integration                | ✅                                           | ✅                                         | ✅                                        | ✅                                         | ⚠️ Existing DB path remains authoritative                    |
| EC4 · Rebuild the JSON cache without changing tracked edges | ✅                                           | ✅                                         | ✅                                        | ✅                                         | ❌ Rebuild changes the tracked database                      |
| EC5 · Validate and prune authored edges                     | ✅                                           | ✅                                         | ✅                                        | ✅                                         | ⚠️ No tracked edge file to validate                          |
| EC6 · Export and verify legacy graph equivalence            | ⚠️ Quoting and legacy line breaks need proof | ⚠️ Legacy ID escaping needs proof          | ✅                                        | ✅                                         | ❌ No authoritative text export                              |
| EC7 · Merge independent additions and verify preservation   | ⚠️ Default text can conflict in one gap      | ⚠️ Default text can conflict in one gap    | ⚠️ Array punctuation extends some changes | ⚠️ Default text can conflict in one gap    | ❌ No Git text merge                                         |
| EC10 · Preserve deletion or report a conflict               | ✅ With text conflicts or keyed resolution   | ✅ With text conflicts or keyed resolution | ⚠️ Validate array after merge             | ✅ With text conflicts or keyed resolution | ⚠️ Manual binary resolution                                  |
| EC13 · Preserve concurrent writes and leave reads read-only | ✅ With serialized writes                    | ✅ With serialized writes                  | ✅ With serialized writes                 | ✅ With serialized writes                  | ⚠️ Transactions protect writes but do not separate the cache |

## Tradeoffs

| Option         | Operational Excellence           | Security                                           | Reliability                              | Performance Efficiency      | Cost Optimization         | Sustainability        | Integration Complexity                  | Vendor Lock-in             |
| -------------- | -------------------------------- | -------------------------------------------------- | ---------------------------------------- | --------------------------- | ------------------------- | --------------------- | --------------------------------------- | -------------------------- |
| A · CSV        | ⚠️ Enforce a CSV dialect         | ✅ Validate fields before write                    | ⚠️ Quoting and overlap fixtures          | ✅ One record per line      | ✅ Small parser and store | ✅ Commit edges alone | ⚠️ Quote-aware parser needed            | ✅ Portable text           |
| B · TSV        | ✅ Diffs are one record per line | ✅ Reject malformed records and validate endpoints | ⚠️ Test Git and escaping behavior        | ✅ Short tab-separated rows | ✅ Small parser and store | ✅ Commit edges alone | ✅ Three fixed fields                   | ✅ Portable text           |
| C · JSON array | ⚠️ Review punctuation changes    | ✅ Validate object shape                           | ⚠️ End-of-array merges need checking     | ✅ Straightforward parsing  | ✅ Standard parser        | ✅ Commit edges alone | ⚠️ Canonical layout and validation      | ✅ Portable text           |
| D · JSON Lines | ✅ Diffs are one record per line | ✅ Built-in string escaping                        | ⚠️ Default text overlaps need resolution | ✅ Parse by line            | ✅ Standard JSON parser   | ✅ Commit edges alone | ⚠️ Check per-line shape and field order | ✅ Portable text           |
| E · SQLite     | ❌ Manual binary conflicts       | ✅ SQL constraints                                 | ⚠️ Binary resolution can lose edits      | ✅ Direct queries           | ⚠️ Manual merge effort    | ⚠️ Commit cached data | ✅ Uses existing storage                | ⚠️ Requires SQLite tooling |

## Recommendation

**Recommended option: Option B — Strict TSV with default Git text merging**

On 2026-12-02, the developer retired SQLite from the Operational Graph. After the 4.6 cutover, the CLI keeps an ignored, fingerprint-checked JSON cache instead.

Use sorted, unique TSV with one record per edge. Each record contains the source document ID, target document ID, and edge type. Let Git merge non-overlapping edits automatically. Use the default text merge policy in `.gitattributes` and preserve a visible conflict for ambiguous edits. An explicit local resolver can compare the base and both sides by edge identity, retain clear additions and deletions, and stop if validation fails. It needs no hosted custom merge driver.

The observed `merge=union` silently restored a deleted edge next to an incoming insert. Preserve EC1's sorted TSV baseline while choosing EC10's deletion safety over the proposed union driver. In CI, validate the merged authored edge file and its document endpoints. On write, serialize changes and replace the file atomically. Read commands rebuild a missing, stale, or corrupt JSON cache without changing tracked edges. Keep migration export and parity verification separate from cache regeneration.

CSV is viable with more quoting rules. JSON array punctuation increases the edit footprint. JSON Lines is a viable fallback if the legacy ID range cannot round-trip under a simple TSV profile. Tracked SQLite misses the generated-cache and text-merge requirements.

Local Git 2.39.3 `merge-tree --write-tree` fixtures used temporary commits and `edges.tsv text eol=lf`. Separated inserts and a distant deletion with an insertion merged as expected. Same-gap inserts and deletion beside an insertion raised conflicts. Before release, verify hosted pull requests and the resolver, including an incoming edge that references a deleted document.

```mermaid
flowchart LR
    EDGES[("Sorted TSV")]:::store --> MERGE["Default Git text merge"]:::primary
    MERGE -->|"Clean"| CHECK["Validate edge records and endpoints"]:::primary
    MERGE -->|"Overlap"| RESOLVE["Explicit three-way resolution"]:::primary --> CHECK
    CHECK --> DB[("Rebuilt JSON cache")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Open questions to resolve before implementation:**

| #   | Question                                                                                                 | Owner                        | Impact if unresolved                                                                         |
| --- | -------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------- |
| M2  | Which legacy document IDs require reversible escaping? Test supported IDs and legacy v0 and v1 fixtures. | Operational Graph maintainer | If the simple TSV profile loses valid IDs, define reversible escaping or revisit JSON Lines. |
| M3  | Do real Git merges preserve the stated cases and leave a conflict for unsafe edits?                      | Operational Graph maintainer | Blocks release until merge and validation tests pass.                                        |

## Closing WAF assessment

| Pillar                 | Rating | Strengths                                                                                    | Gaps                                                      | Recommendations                                                   |
| ---------------------- | ------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| Operational Excellence | 🟡     | Git handles disjoint edits automatically.                                                    | Hosted and local repository behavior still need fixtures. | P2 · Verify a fresh clone and publish the conflict workflow.      |
| Security               | 🟢     | Fixed fields can be validated before writes.                                                 | Public field exposure belongs to browser delivery.        | P3 · Reject unknown fields and malformed IDs at the boundary.     |
| Reliability            | 🟡     | Explicit conflicts prevent silent choice of one branch.                                      | Legacy escaping and overlap cases need proof.             | P2 · Verify repository merges and lock contention before release. |
| Performance Efficiency | 🟢     | Line records support compact diffs and a fingerprint-checked JSON cache, loaded into memory. | Cache rebuild cost depends on graph size.                 | P3 · Measure cold rebuilds in graph fixtures.                     |
| Cost Optimization      | 🟢     | Uses Git and the local toolchain.                                                            | Conflicts can require local review.                       | P3 · Track conflicts during the rollout.                          |
| Sustainability         | 🟢     | Git stores authored rows and excludes generated caches.                                      | Repeated stale reads might repeat work without a lock.    | P3 · Share the rebuilt cache between readers.                     |

No unresolved architecture P1. The design requires hosted merge, resolver, and edge validation fixtures before release.
