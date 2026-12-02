---
type: Design Research
title: GH-42 Authored Edge Format and Git Merge Behavior
description: Compare four text formats with tracked SQLite and document how each handles Git merges.
tags: [operational graph, authored edges, storage, git]
generated: { by: process:design-research, at: 2026-12-02T12:48:39Z }
updated: { by: process:design-research, at: 2026-12-02T14:53:57Z }
---

# GH-42: Authored Edge Format and Git Merge Behavior — Research

_Produced by the 🔍 Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

## Context

The [Frame](<00 Frame.md>) calls for independent additions to merge cleanly and for deletions to survive adjacent additions or raise a conflict (EC7 and EC10). Graph commands remain the authoring path. The four text options store one record per directed edge. Its fields are the source document ID (`from_id`), the target document ID (`to_id`), and the edge type (`edge_type`). Each option can validate field syntax, known edge types, unique keys, canonical order and endpoints under the scope guard. The tracked rows and Markdown supply the graph used by SQLite caching and both web views. [Storage and Build Model](<../../../../Harness/07 Operational Graph/02 Storage and Build Model.md>) · [Ops Model](<../../../../Harness/07 Operational Graph/01 Ops Model.md>) · [Knowledge Base Format](<../../../../Harness/07 Operational Graph/05 Knowledge Base Format.md>)

The graph lookup returned results from a stale index. Product documents supplied the current context directly. [Design report](Report.md)

### Git merge evidence

Synthetic `git merge-file` fixtures on Git 2.39.3 produced the same outcomes across strict CSV, strict TSV, JSON arrays and JSON Lines. The JSON fixtures represented each edge as a compact array of three values. The proposed JSON profiles use named fields.

| Fixture                                           | Default Git text merge                       | Git union merge                                                                                                     |
| ------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Insertions in separated gaps                      | Kept both additions and exited successfully. | Kept both additions and exited successfully.                                                                        |
| Two insertions in the same gap                    | Reported a conflict.                         | Kept both additions and exited successfully. The earlier TSV fixture showed that union can leave rows out of order. |
| Deletion next to an insertion on the other branch | Reported a conflict.                         | Exited successfully and restored the deleted edge.                                                                  |

A canonical-order check can catch row ordering changes. The restored edge can pass syntax, uniqueness and ordering checks. The observed deletion behavior makes plain union ineligible under EC10. [Git built-in merge drivers](https://git-scm.com/docs/gitattributes#_built_in_merge_drivers)

A keyed three-way merge can compare which edge records are present in the base and on each side. When one side matches the base, it takes the change from the other side. It combines matching changes into one result. Edges added in the same gap can both survive, and a deletion survives an unchanged copy on the other side. With presence-only records, changing an edge type removes the old edge record and adds a new one. All outputs still need endpoint validation when an incoming edge references a document deleted on the other side.

**Conditional merge policies.** Default text qualifies on EC7 if the required clean-merge case covers only separated insertions. An automatic custom driver depends on demonstrated Git configuration in every required merge environment, including hosted pull requests if required. The same keyed operation in an explicit local resolver depends on acceptance of that local workflow. [Git custom merge drivers](https://git-scm.com/docs/gitattributes#_defining_a_custom_merge_driver)

## Options

### Option A — Strict CSV

**Description:** Use fixed columns, UTF-8, LF and one physical line per record. Define header and zero-edge conventions. Quote fields containing commas or quotes and reject literal line breaks in fields.

**Industry precedent:** RFC 4180 documents the common CSV format. The LF-only, one-line profile is a project dialect. [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180.html#section-2)

**Diagram:**

```mermaid
flowchart LR
    A["Graph commands"]:::primary --> B[("Tracked CSV<br/>One physical line per edge")]:::store
    B --> C["Git text or keyed merge"]:::primary --> D["CSV and graph validation"]:::primary
    D --> E[("Generated graph")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- The file is compact and familiar. Each edge record is visible in a line diff.
- Quoting can preserve commas and quotes in IDs.

**Cons:**

- The format requires canonical quoting and dialect validation.
- General CSV tools can emit multiline records or different delimiters and line endings.

**Unknowns / risks:**

- The observed line-based merge behavior depends on one physical line per edge.
- A keyed merge must parse each file before comparing edge records.

---

### Option B — Strict TSV

**Description:** Use fixed columns, LF and one physical line per record. Define header and zero-edge conventions. Reject raw tabs and line breaks in fields, or specify reversible escaping for legacy IDs that require it.

**Industry precedent:** The IANA TSV registration describes a header row and excludes literal tabs in fields. [IANA TSV registration](https://www.iana.org/assignments/media-types/text/tab-separated-values)

**Diagram:**

```mermaid
flowchart LR
    A["Graph commands"]:::primary --> B[("Tracked TSV<br/>Tab-delimited edge records")]:::store
    B --> C["Git merge policy"]:::primary --> D["TSV and graph validation"]:::primary
    D --> E[("Generated graph")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- The file is compact and has little delimiter handling if allowed values fit the profile.
- Each edge record is visible on one line.
- Both sites can reuse the tracked authored edge bytes if the file meets the public browser contract. [Browser Graph Delivery](<01 Research - Browser Graph Delivery.md>)

**Cons:**

- Tabs can be hard to distinguish from spaces.
- A literal profile depends on the legacy ID character set.

**Unknowns / risks:**

- In the fixture, plain Git union restored a deleted edge. Sorting and deduplication leave that edge in the result.
- Default text and keyed approaches depend on the conditions in Git merge evidence.

---

### Option C — JSON array

**Description:** Use one array with a compact object on each record line. Fix object field order and sort edge records by their fields. Validate object shape, duplicate members and duplicate edge records.

**Industry precedent:** RFC 8259 defines JSON arrays and objects. [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.html#section-5)

**Diagram:**

```mermaid
flowchart LR
    A["Graph commands"]:::primary --> B[("Tracked JSON array<br/>One edge object per line")]:::store
    B --> C["Git text or keyed merge"]:::primary --> D["Array and graph validation"]:::primary
    D --> E[("Generated graph")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- Standard JSON parsers can read the entire file.
- Objects support named fields and JSON string escaping. An empty array `[]` represents zero edges.

**Cons:**

- Commas and transitions from empty to nonempty can spread a one-edge edit to neighboring lines.
- General JSON formatters can change the layout and field order.

**Unknowns / risks:**

- In a second fixture, each branch appended one record to a one-record array. Union exited zero and emitted both new records without the comma between them. Python's JSON parser rejected the result.
- A keyed merge can regenerate punctuation and order from parsed inputs.

---

### Option D — JSON Lines

**Description:** Use one complete UTF-8 JSON object per line, followed by LF. Fix field order and sorting, and define how to handle blank lines and duplicate fields.

**Industry precedent:** The NDJSON specification defines newline-delimited serialization of JSON records. [NDJSON specification](https://github.com/ndjson/ndjson-spec#3-functional-specification)

**Diagram:**

```mermaid
flowchart LR
    A["Graph commands"]:::primary --> B[("Tracked JSON Lines<br/>One edge object per line")]:::store
    B --> C["Git text or keyed merge"]:::primary --> D["Line and graph validation"]:::primary
    D --> E[("Generated graph")]:::store
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- Each line has named fields and JSON string escaping. A reader can parse each record independently.
- The format has no commas between records.

**Cons:**

- Field names repeat.
- Whole-file JSON tools need line-aware input.

**Unknowns / risks:**

- Valid lines can contain restored edges or appear out of order.
- Default text can still conflict on tightly grouped insertions.

---

### Option E — Tracked SQLite

**Description:** Keep the tracked database as the source for authored edges. To resolve binary conflicts, extract authored rows from base and both heads. Reconcile authored edge records, then recompute derived rows from the merged documents. A database-aware driver could automate this process where configured.

**Industry precedent:** SQLite documents its binary database format and provides a tool for comparing two databases. [SQLite file format](https://sqlite.org/fileformat2.html) · [SQLite database difference utility](https://sqlite.org/sqldiff.html)

**Diagram:**

```mermaid
flowchart LR
    A["Graph commands"]:::primary --> B[("Tracked SQLite<br/>Authored and derived rows")]:::store
    B --> C["Binary conflict or row reconciliation"]:::problem
    C --> D[("Merged database")]:::store --> E["Regenerate graph outputs"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- Minimal change to authoring and queries.
- Retains the database's constraints and local transaction behavior.

**Cons:**

- Binary conflicts need manual row extraction or a configured tool. Edge-level review needs separate output.
- Tracking SQLite leaves EC2 and the EC6 cutover unmet.

**Unknowns / risks:**

- Selecting either binary revision can discard the other branch's edits.
- SQLite's two-version difference utility can help extract changes. The merge still needs three-way reconciliation and scope validation.

## Open Questions

| #   | Question                                                                                                                                                                                                                                                                                                                                                                                                  | Owner                        |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| M1  | (V) Must independent same-gap insertions merge conflict-free on hosted pull requests? The answer changes whether default text qualifies and where an automatic custom driver must run. Default text is conditional on a separated-gap acceptance case. A custom driver is conditional on support in the required merge path. An explicit local resolver is conditional on acceptance of local resolution. | Developer                    |
| M2  | (E) Which delimiter and control characters must the format preserve from legacy IDs? Sample the canonical data and add fixtures for valid legacy IDs. Use the results to choose field restrictions or reversible escaping.                                                                                                                                                                                | Operational Graph maintainer |
