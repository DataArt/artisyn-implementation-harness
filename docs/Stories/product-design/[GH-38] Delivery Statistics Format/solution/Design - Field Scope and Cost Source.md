---
id: ab939654
type: Solution Design
title: 'GH-38: Delivery Statistics Format — Design: field scope and cost source'
description: The four added field blocks, the three cost availability values, the sample envelope and the out-of-process cost reader
tags: [solution design, delivery statistics, cost reader, cost availability, sample envelope]
generated: { by: process:design-solution, at: 2026-12-17T10:40:00Z }
updated: { by: process:design-solution, at: 2026-12-17T12:00:00Z }
---

# GH-38: Delivery Statistics Format — Design: field scope and cost source

Four blocks join the delivery record, and one new cost reader fills the last of them. Every added field is optional and nullable (D1, D2). This document is the detail companion to [Architecture.md](Architecture.md), and `D` numbers are rows in its [decision register](<Architecture.md#decision-register>).

Block names below are meanings, not keys. The exact key names are an implementation choice.

## Added field blocks

```mermaid
flowchart TB
    subgraph CORE["Record core, unchanged"]
        K[("stages · steps · intervals · checks")]:::store
        US[("usage_samples<br/>the only container<br/>for token counters")]:::store
    end
    subgraph ADD["Added blocks, each optional and nullable"]
        FIT["Recording fitness<br/>unclassified ratio · denominator<br/>verdict · threshold"]:::primary
        PROV["Writer provenance<br/>harness version that<br/>wrote the record"]:::primary
        LTB["Lead-time basis<br/>the two endpoints the<br/>lead time was taken between"]:::primary
        COST["Cost<br/>availability · reason<br/>producer provenance<br/>attribution rule · model"]:::gov
    end
    VER["Committed harness<br/>version file"]:::external
    TRACK["Tracker fetch<br/>ticket creation time"]:::external
    READER["Cost reader<br/>out of process<br/>counter fields only"]:::gov

    K --> ADD
    VER -->|"null when absent"| PROV
    TRACK -->|"null when not captured"| LTB
    READER -->|"usage import"| US
    COST -.->|"describes, never copies"| US

    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef gov fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    style CORE fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    style ADD fill:#EAF3FC,stroke:#2C5F8A,color:#2C5F8A
```

| Block             | Holds                                                                                              | What each value means                                                                                                                                   | Null means                                              |
| ----------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Recording fitness | The unclassified ratio, the denominator that ratio was taken over, a three-state verdict, and the threshold that produced the verdict (D5, D6) | The ratio is unclassified time over the denominator. The verdict reads fit to aggregate, unfit to aggregate, or not determined. The threshold is the ratio limit applied when the verdict was written | The recorder did not classify this record               |
| Writer provenance | The harness version that wrote the record, read from the committed version file (D4)               | The version string identifies the writer, so a reader tells an older writer from an unknown value                                                       | The committed version file was absent at write time     |
| Lead-time basis   | The names of the two endpoints the lead time was computed between                                  | The two names say which instants the measurement spans, so a null lead time is distinguishable from a measured zero                                     | No creation time was captured, so no lead time was taken |
| Cost              | An availability value, its reason, the producer's provenance, the attribution rule and the model (D7, D8, D11) | Availability says whether counters exist and why. Provenance names the producer and its version. The attribution rule says how the counters were tied to this ticket. The model names what the counters belong to | The record was written by a writer older than this revision |

The threshold travels with the verdict (D6). A later threshold change cannot reclassify a record already written.

**Counters have exactly one home.** `usage_samples` is already a top-level required array in both schemas, and it stays the only container for token counters. The cost block describes those counters and never holds a second copy of them. No precedence rule is needed, because no second container exists.

The cost block carries token counts only, never a currency amount (D7).

**The four added blocks sit at the record root, never inside `metrics`.** A recorder rebuilds `metrics` on every save, so only the record root retains a block an older provider copy does not understand. The full reason is in [Design - Revision Rollout.md](<Design - Revision Rollout.md#the-additive-rule>).

## Cost availability values

Cost availability states why `usage_samples` holds what it holds. Every value carries a reason field naming the condition that held.

| Value                    | Means                                                                 | `usage_samples` |
| ------------------------ | ----------------------------------------------------------------------- | ---------------- |
| Data present             | A producer ran and reported counters for this record                  | One or more samples |
| No producer configured   | This project configures no cost producer, so none ran                 | Empty           |
| Producer yielded nothing | A producer ran, and it returned no usable counters for this record    | Empty           |

Three values, no more. A deliberate-disabling value does not exist, because the revision adds no configuration surface and no owner for one (D8).

**Availability supersedes the old field, and does not merge with it.** `metrics.token_coverage` stays required, keeps its meaning, and keeps its closed enum of `unavailable` and `partial` (D16). That enum cannot express full coverage, and widening it would break a provider still on the old schema. So the two vocabularies are never merged into one. A consumer reading cost reads availability. Retiring `token_coverage` waits for a future non-additive revision.

## The sample envelope

**The usage envelope does not change (D20).** Its seven required fields, its `scope` constant and the "accepts only" statement in both canonical `patterns/metrics.md` files stay exactly as they are. The producer's provenance, the attribution rule and the model live in the cost block, written once per record.

| Usage envelope field             | Status    | Holds                                                   |
| -------------------------------- | --------- | --------------------------------------------------------- |
| Sample identity, source, session | Unchanged | The three values that together identify one sample      |
| Scope and measurement            | Unchanged | Ticket scope and a delta measurement                    |
| Input and output token counters  | Unchanged | The counters the producer reported                      |

### The session identifier

**The reader never writes the host's raw session identifier.** It writes a stable value derived one way from it, so the transcript file cannot be located from the record (D19).

The usage envelope requires `sample_id`, `source`, `session_id`, `scope`, `measurement`, `input_tokens` and `output_tokens` (`canonical/skills/dev/templates/stat.schema.json`). `session_id` is a required non-empty string, so the reader must write some value there. On the measured host the session identifier is the transcript file's own name. Writing it verbatim would record an identifier that resolves to a local file of conversation content, which the provenance bound forbids (D10).

| Identity field | Filled by  | Holds                                                                  |
| -------------- | ---------- | ------------------------------------------------------------------------ |
| `sample_id`    | The reader | The identifier of the one ticket-scoped sample it imports (D19)         |
| `source`       | The reader | The name of the producer that reported the counters (D19)               |
| `session_id`   | The reader | A stable value derived one way from the host's session identifier (D19) |

The derivation is one way, and the same host session always derives the same value. A consumer can group samples by session and can never recover the file name.

### What the cost block carries around the counters

The recorder writes the producer's provenance, the attribution rule and the model into the cost block, once per record. Samples are ticket-scoped, and one reader produces every sample in a record, so one statement per record describes all of them.

**Limit:** a record that carried samples from more than one producer would be misreported by a single per-record provenance. Moving these three fields into the usage envelope is then a separate, non-additive revision (D20).

| Cost block field | Holds                                                                        | Bound                                                                                                   |
| -------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Provenance     | The producer's name and its version, and nothing else (D10)                  | Never a filesystem path. Never an identifier that resolves to a local file of conversation content       |
| Attribution    | The rule that tied these counters to this ticket (D11)                       | The rule's name only, never the session text it was applied to                                          |
| Model          | The model the counters belong to, null when the producer does not report it  | A model name only                                                                                       |

The existing import rules continue to apply unchanged. An identical replay of a sample is ignored. A sample that conflicts with a stored sample of the same identity fails the import. Samples are non-overlapping ticket-scoped deltas, and the recorder rejects any other scope (D17).

## The cost reader

The cost reader runs out of process and is the only component that opens the transcript (D10). The completion step of each lifecycle invokes it. It takes a fixed list of counter fields and returns counters alone, then imports them through the existing usage command (D9).

```mermaid
sequenceDiagram
    autonumber
    participant OP as Operator or orchestrator
    participant REC as Recorder
    participant RD as Cost reader, separate process
    participant TR as Host session transcript
    participant ST as Delivery record

    OP->>RD: Completion step invokes the reader, asserting the ticket link and the rule
    RD->>RD: Derive the transcript path from the project it runs in
    RD->>TR: Open the transcript, in the reader process only
    TR-->>RD: Turns carrying counter fields and conversation content
    RD->>RD: Take the fixed counter field list, drop everything else
    RD->>RD: Build one ticket-scoped delta sample from the counters
    RD-->>OP: Return counters alone, no content and no path
    RD->>REC: Import the sample through the usage command
    REC->>ST: Append to usage_samples
    REC->>ST: Write availability as data present, with provenance, rule and model
    ST-->>OP: Record carries the counters once, described by the cost block
```

The session never opens the transcript itself. A deny entry covers the transcript path, and a stated contract alone does not satisfy that obligation (D10).

| Contract rule                                                              | Decision |
| ---------------------------------------------------------------------------- | -------- |
| Only fields on the fixed counter list reach a record                       | D10      |
| No conversation content reaches a record or the session                    | D10      |
| No filesystem path reaches a record or the session                         | D10      |
| Provenance holds the producer's name and version, and no other key         | D10      |
| The model field holds a model name, and never a local file identifier      | D10      |
| The attribution field holds the rule's name, and never the session text    | D10, D11 |
| The reader never derives the ticket link, the operator asserts it          | D11      |
| The session field holds a one-way derived value, never the host's raw session identifier | D10, D19 |

## Design findings

The design-side findings inventory derives from the WAF recommendations (D14). The design report template emits those recommendations in a parseable shape with severity rows.

| Inventory field | Holds                                                           |
| --------------- | ---------------------------------------------------------------- |
| Counts by severity | One count per severity level across the parsed recommendations |
| Source artifact | The path of the report the inventory was parsed from            |
| Source hash     | The hash of that artifact when it was parsed                    |

The source artifact and its hash mirror the traceability fields the dev side already carries.

## Failure modes

Every failure degrades to a stated availability value or to a null. No failure writes a zero, and no failure throws away the record.

| Failure                                      | Recorded outcome                                                                                        |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Transcript absent                            | No sample. Availability reads no producer configured, and the reason names the missing transcript       |
| Transcript unreadable or malformed           | No sample. Availability reads producer yielded nothing, and the reason names the read or parse condition |
| Counter field missing from a turn            | That counter is null for the sample. The sample is still imported                                       |
| Sample overlaps an existing sample           | The import fails and writes nothing. The stored sample stays as it is                                   |
| Committed version file absent                | Writer provenance is null. The run completes                                                            |
| WAF section absent or unparseable            | The findings inventory and its source fields are null                                                   |

A transcript that is present but unusable is a producer that ran and yielded nothing. It never collapses into no producer configured, because telling those two states apart is why the value set exists.

## Configuration and secrets

The change adds no configuration key and no credential. The cost reader derives its transcript path from the project it runs in. That path never reaches a record and never reaches the session (D10). Nothing on the cost path reads or writes a secret.

## Downstream documents to change

| Document                                                                                  | Change                                                            |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `skills/implementation-harness/canonical/skills/dev/templates/stat.schema.json`           | Add the four blocks and drop the author field                     |
| `skills/implementation-harness/canonical/skills/design/templates/stat.schema.json`        | Add the four blocks                                               |
| `skills/implementation-harness/canonical/skills/dev/scripts/timing.mjs`                   | Write the new blocks and stop writing the author field            |
| `skills/implementation-harness/canonical/skills/design/scripts/design-metrics.mjs`        | Write the new blocks and the findings inventory                   |
| `skills/implementation-harness/canonical/skills/design/templates/report.md`               | Emit WAF recommendations with parseable severity rows             |
| A new delivery statistics section under `docs/Harness/`                                   | Describe the format, its formulas, its denominators and its caveats |

Neither schema widens the `metrics.token_coverage` enum (D16).
