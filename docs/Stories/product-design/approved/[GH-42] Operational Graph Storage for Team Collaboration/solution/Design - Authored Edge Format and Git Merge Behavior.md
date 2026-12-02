---
id: 07f13725
type: Solution Design
title: GH-42 Design - Authored Edge Format and Git Merge Behavior
description: Specify the tracked edge file, safe merge behavior, and JSON cache lifecycle.
tags: [operational graph, authored edges, git]
generated: { by: process:design-solution, at: 2026-12-02T20:23:01Z }
updated: { by: process:design-solution, at: 2026-12-02T22:30:00Z }
---

# GH-42 — Design - Authored Edge Format and Git Merge Behavior

## Project inputs and graph state

```mermaid
flowchart LR
    WRITE["Explicit authoring or maintenance"]:::primary --> LOCK["Serialize, validate, and replace"]:::primary
    LOCK --> TSV[("Project-owned edges.tsv")]:::store
    MD[("Existing Markdown IDs")]:::store --> GRAPH["Read-only graph calculation"]:::primary
    TSV --> GRAPH
    GRAPH --> DB[("Fingerprint-checked JSON cache")]:::store
    GRAPH --> WEB["Site build adapters"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

The project tracks one strict TSV file at `docs/.og/edges.tsv`. Edge endpoints use existing in-scope Markdown IDs as stored. An ignored JSON cache holds the calculated graph for the CLI. [Architecture](Architecture.md) · [Graph constants and edge types](../../../../../../docs/.og/constants.mjs) · [Operational Graph storage](<../../../../../Harness/07 Operational Graph/02 Storage and Build Model.md>)

| Field or rule   | Contract                                                                                                                                                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Format          | UTF-8 without a BOM. Rows end with LF. The first row contains the exact tab-separated header `from_id`, `to_id`, `edge_type`. A header-only file represents no authored edges.                                                                                  |
| Identity        | The source ID, target ID, and authored edge type identify a record. Preserve ID strings exactly when reading and writing.                                                                                                                                       |
| Escapes         | Within fields, encode literal backslash as `\\`, tab as `\t`, line feed as `\n`, and carriage return as `\r`. Reject unknown or incomplete escapes, raw CR, and rows with extra or missing field delimiters.                                                    |
| Canonical order | Sort by decoded source ID, then target ID, then type, using locale-independent UTF-8 byte order for each field. Writers produce unique records.                                                                                                                 |
| Validation      | Reject invalid encoding, incorrect header, empty fields, duplicate records, noncanonical order, and any type outside the existing authored edge type allowlist. Check both endpoints against in-scope indexed documents. Derived types are computed separately. |

Existing authoring and indexing keep today's document ID behavior. The read-only graph calculation uses those IDs exactly as stored. It reports an unresolved or ambiguous referenced endpoint and leaves documents and edge records unchanged. [Current CLI entry points](../../../../../../docs/.og/cli.mjs)

## Authoring and merge behavior

| Trigger                                                       | Behavior                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index --edge`, `unedge`, or a confirmed `reindex-graph` scan | Lock project graph writes. Read the current TSV after acquiring the lock. Apply the requested change, validate it, and replace the TSV atomically. Release the lock after publishing. A retry rereads the file and applies the operation to the latest state.                  |
| Explicit authoring `reindex`                                  | Use existing document indexing behavior. Prune authored edges for deleted nodes with the same lock. Validate the remaining edges and report paths on failure.                                                                                                                  |
| `build`, `check`, or a read                                   | Validate the tracked inputs and calculate the graph without mutating Markdown or TSV. Report actionable file and line information for invalid edge records.                                                                                                                    |
| Git merges non-overlapping edits                              | Configure `docs/.og/edges.tsv text eol=lf merge=text` in `.gitattributes`. CI validates the resulting file and both document endpoints.                                                                                                                                        |
| Git reports an overlap                                        | Local resolution uses the common base and both sides to compare changes by decoded edge identity. Apply disjoint changes and identical changes once. Review any ambiguous or invalid change manually. Emit canonical order and rerun validation before staging the resolution. |

Preserve a deletion when the other side leaves that edge untouched. Reconcile authored edge changes with merged documents so an added edge cannot silently point to a deleted node. Keep Git's visible conflict when the result cannot be established safely. [Git merge evaluation](<../design/02 Evaluate - Authored Edge Format and Git Merge Behavior.md>)

## Cache and artifact lifecycle

The CLI keeps the calculated graph in an ignored JSON cache in `docs/.og/`. It never uses SQLite after the 4.6 cutover.

| Step              | Contract                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fingerprint       | Hash the in-scope Markdown, `docs/.og/edges.tsv`, the scope configuration, and the graph rule version. Store the fingerprint in the cache.                        |
| Rebuild           | A read rebuilds the cache when it is missing, stale, or corrupt. Stale means the fingerprint differs. Corrupt means it does not parse or fails schema validation. |
| Write             | Write to a temporary file in `docs/.og/` and rename it atomically. Recheck the input fingerprint before the rename. Retry when inputs change during the build.    |
| Read              | `query`, `search`, and `list` load the cache into an in-memory graph. Reads never modify Markdown or TSV.                                                         |
| Invalid input     | Return a clear error and keep any usable cache.                                                                                                                   |
| Missing edge file | A missing `edges.tsv` is an error. No command creates it except `launch`.                                                                                         |
| `check`           | `check` reads the graph without writing the cache.                                                                                                                |
| OKF `migrate`     | OKF `migrate` no longer touches authored edges.                                                                                                                   |
| Git and payload   | Ignore the cache in Git and leave it out of the canonical payload.                                                                                                |

The JSON cache never uses the legacy SQLite path. Remove tracked SQLite after migration verification and cleanup. Stop generating `graph.mmd` and remove it from this repository, the canonical payload, and installed projects through the verified downstream update. [Migration design](<Design - Migration and Downstream Patch Cutover.md>)

## Acceptance

| Case                       | Expected result                                                                                                                                                                                                                                                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Legacy and fresh files     | Round-trip every valid legacy ID, including backslashes and control characters, with exact identity. Verify header-only files and reject malformed rows, bad escapes, duplicates, disabled types, and invalid endpoints.                                                                                                                                  |
| Real Git merges            | Preserve separated insertions. For same-gap insertions and deletion beside an insertion, retain the conflict or verify the local resolution. Test an incoming edge whose document was removed on another branch.                                                                                                                                          |
| Concurrent authoring       | Two writers preserve both updates. A failed write leaves the previous file available. Retry uses current data.                                                                                                                                                                                                                                            |
| Read and cache correctness | A missing, stale, or corrupt JSON cache rebuilds from the current input fingerprint and is replaced atomically. No graph command opens SQLite. Check unresolved and ambiguous referenced endpoints. Verify that Markdown and TSV bytes stay unchanged on read, failure, and site build. Verify that a document move with the same ID preserves its edges. |
