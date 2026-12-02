---
type: Solution Design
title: GH-42 Design - Authored Edge Format and Git Merge Behavior
description: Specify the tracked edge file, safe merge behavior, and local cache lifecycle.
tags: [operational graph, authored edges, git]
generated: { by: process:design-solution, at: 2026-12-02T20:23:01Z }
updated: { by: process:design-solution, at: 2026-12-02T20:31:29Z }
---

# GH-42 — Design - Authored Edge Format and Git Merge Behavior

## Project inputs and graph state

```mermaid
flowchart LR
    WRITE["Explicit authoring or maintenance"]:::primary --> LOCK["Serialize, validate, and replace"]:::primary
    LOCK --> TSV[("Project-owned edges.tsv")]:::store
    MD[("Existing Markdown IDs")]:::store --> GRAPH["Read-only graph calculation"]:::primary
    TSV --> GRAPH
    GRAPH --> DB[("Fingerprint-checked SQLite cache")]:::store
    GRAPH --> WEB["Site build adapters"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

The project tracks one strict TSV file at `docs/.og/edges.tsv`. Edge endpoints use existing in-scope Markdown IDs as stored. SQLite caches the calculated graph for the CLI. [Architecture](Architecture.md) · [Graph constants and edge types](../../../../../docs/.og/constants.mjs) · [Operational Graph storage](<../../../../Harness/07 Operational Graph/02 Storage and Build Model.md>)

| Field or rule   | Contract                                                                                                                                                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Format          | UTF-8 without a BOM. Rows end with LF. The first row contains the exact tab-separated header `from_id`, `to_id`, `edge_type`. A header-only file represents no authored edges.                                                                                  |
| Identity        | The source ID, target ID, and authored edge type identify a record. Preserve ID strings exactly when reading and writing.                                                                                                                                       |
| Escapes         | Within fields, encode literal backslash as `\\`, tab as `\t`, line feed as `\n`, and carriage return as `\r`. Reject unknown or incomplete escapes, raw CR, and rows with extra or missing field delimiters.                                                    |
| Canonical order | Sort by decoded source ID, then target ID, then type, using locale-independent UTF-8 byte order for each field. Writers produce unique records.                                                                                                                 |
| Validation      | Reject invalid encoding, incorrect header, empty fields, duplicate records, noncanonical order, and any type outside the existing authored edge type allowlist. Check both endpoints against in-scope indexed documents. Derived types are computed separately. |

Existing authoring and indexing keep today's document ID behavior. The read-only graph calculation uses those IDs exactly as stored. It reports an unresolved or ambiguous referenced endpoint and leaves documents and edge records unchanged. [Current CLI entry points](../../../../../docs/.og/cli.mjs)

## Authoring and merge behavior

| Trigger                                                       | Behavior                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index --edge`, `unedge`, or a confirmed `reindex-graph` scan | Lock project graph writes. Read the current TSV after acquiring the lock. Apply the requested change, validate it, and replace the TSV atomically. Release the lock after publishing. A retry rereads the file and applies the operation to the latest state.                  |
| Explicit authoring `reindex`                                  | Use existing document indexing behavior. Prune authored edges for deleted nodes with the same lock. Validate the remaining edges and report paths on failure.                                                                                                                  |
| `build`, `check`, or read-triggered rebuild                   | Validate the tracked inputs and calculate the graph without mutating Markdown or TSV. Report actionable file and line information for invalid edge records.                                                                                                                    |
| Git merges non-overlapping edits                              | Configure `docs/.og/edges.tsv text eol=lf merge=text` in `.gitattributes`. CI validates the resulting file and both document endpoints.                                                                                                                                        |
| Git reports an overlap                                        | Local resolution uses the common base and both sides to compare changes by decoded edge identity. Apply disjoint changes and identical changes once. Review any ambiguous or invalid change manually. Emit canonical order and rerun validation before staging the resolution. |

Preserve a deletion when the other side leaves that edge untouched. Reconcile authored edge changes with merged documents so an added edge cannot silently point to a deleted node. Keep Git's visible conflict when the result cannot be established safely. [Git merge evaluation](<../design/02 Evaluate - Authored Edge Format and Git Merge Behavior.md>)

## Cache and artifact lifecycle

Fingerprint the in-scope Markdown, tracked TSV, scope configuration, and applicable graph rule version. A read recomputes when the fingerprint is stale or SQLite is missing. Build into a temporary cache under writer coordination. Recheck the input fingerprint before publishing the replacement atomically. Retry when inputs change during the build. Validate before replacing a usable cache, and return a clear error if current inputs are invalid.

Keep generated SQLite ignored in the repository and canonical payload. Remove tracked SQLite after migration verification and cleanup. Defer the cache at its former path until cleanup finishes. Stop generating `graph.mmd` and remove it from this repository, the canonical payload, and installed projects through the verified downstream update. [Migration design](<Design - Migration and Downstream Patch Cutover.md>)

## Acceptance

| Case                       | Expected result                                                                                                                                                                                                                                                                  |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Legacy and fresh files     | Round-trip every valid legacy ID, including backslashes and control characters, with exact identity. Verify header-only files and reject malformed rows, bad escapes, duplicates, disabled types, and invalid endpoints.                                                         |
| Real Git merges            | Preserve separated insertions. For same-gap insertions and deletion beside an insertion, retain the conflict or verify the local resolution. Test an incoming edge whose document was removed on another branch.                                                                 |
| Concurrent authoring       | Two writers preserve both updates. A failed write leaves the previous file available. Retry uses current data.                                                                                                                                                                   |
| Read and cache correctness | A missing or stale cache rebuilds from the current input fingerprint. Check unresolved and ambiguous referenced endpoints. Verify that Markdown and TSV bytes stay unchanged on read, failure, and site build. Verify that a document move with the same ID preserves its edges. |
