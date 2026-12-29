---
id: 9424c3de
type: Solution Architecture
title: 'GH-38: Delivery Statistics Format — Architecture'
description: The settled end-to-end record shape, recorder obligations and cost reader for the delivery statistics the harness emits
tags: [architecture, delivery statistics, stat.json, cost reader, decision register]
generated: { by: process:design-solution, at: 2026-12-17T09:40:00Z }
updated: { by: process:design-solution, at: 2026-12-17T11:20:00Z }
---

# GH-38: Delivery Statistics Format — Architecture

The harness closes all five measured gaps in its delivery record. It adds optional, nullable fields inside schema version 2. One new cost reader fills the cost block from the host's own local session transcript.

## Scope and ownership

The change touches the record shape, the recorders that write it and one new cost reader. The viewer that consumes records is a separate container with its own ticket.

```mermaid
flowchart TB
    subgraph HARNESS["Harness ownership"]
        RUN["/dev or /design run<br/>stage and step transitions"]:::primary
        REC["Recorders<br/>timing.mjs · quality.mjs<br/>design-metrics.mjs"]:::primary
        READ["Cost reader<br/>new, out of process<br/>counter fields only"]:::gov
        SCHEMA["Shipped schema<br/>canonical payload"]:::gov
    end
    subgraph PROJECT["Project repository"]
        STAT[("Delivery record<br/>stat.json in the story folder<br/>committed with the code")]:::store
    end
    HOST["Host session transcript<br/>outside the repository<br/>holds conversation content"]:::external
    VIEW["Viewer<br/>separate container, read-only<br/>out of scope here"]:::neutral

    RUN -->|"stage · step · check calls"| REC
    RUN -->|"completion step invokes"| READ
    REC -->|"atomic local write"| STAT
    HOST -->|"token counters only"| READ
    READ -->|"usage --file, ticket-scoped sample"| REC
    SCHEMA -->|"validates"| STAT
    STAT -->|"read from the same repository"| VIEW

    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef gov fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef neutral fill:#FFF9E6,stroke:#D4A017,color:#5C4400
    style HARNESS fill:#EAF3FC,stroke:#2C5F8A,color:#2C5F8A
    style PROJECT fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

| Boundary           | Owns                                                                   | Never does                                                          |
| ------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Harness            | The record shape, the recorders and the producer contract              | Write a person's name into a record                                 |
| Cost reader        | Opening the transcript and returning counters alone                    | Return conversation content, a filesystem path or any other key     |
| Host               | Its own session transcript, which the reader reads                     | Owes the harness nothing; it is a third-party tool                  |
| Project repository | The committed records and the story folders                            | Require a rewrite of a record already written                       |
| Viewer             | Presentation and aggregation                                           | Write any part of a record                                          |

## Record delta

Every added field is optional and nullable. Each block states what an absent value means.

| Block              | Carries                                                                     | Null semantics                                   |
| ------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| Writer provenance  | The harness version that wrote the record                                   | The committed harness-version file was absent    |
| Recording fitness  | The unclassified ratio, the threshold applied and the verdict               | The recorder did not classify the record         |
| Lead time basis    | The ticket creation time, its source and the basis used                     | No creation time was captured                    |
| Design quality     | The design findings inventory and the kind of source it came from           | The run produced no parseable findings output    |
| Cost               | Availability, a reason, producer provenance, the attribution rule and the model | Written only by a writer older than this revision |

**Every new block sits at the record root, never inside `metrics`.** Both recorders replace the whole `metrics` subtree on every save: `data.metrics = deriveMetrics(data, utc())` at `canonical/skills/dev/scripts/timing.mjs:349`, and `data.metrics = derive(data, utc())` at `canonical/skills/design/scripts/design-metrics.mjs:356`. The retention rule for unknown fields therefore holds at the root only. A block placed inside `metrics` is deleted the moment any provider copy updates the record.

**Counters have exactly one home.** `usage_samples` is already a top-level required array in both schemas, and it stays the only container for token counters. The cost block carries the context around them and never a second copy, so no precedence rule is needed. The sample envelope itself is unchanged.

**The reader never writes the host's raw session identifier.** On the measured host that identifier is the transcript file's own name. The reader supplies `sample_id` and a `session_id` derived one way from the host's value. The written identifier therefore cannot locate the file. `source` names the producer, matching the provenance bound. The derivation function is an implementation choice.

**Availability has three values**, each with a reason: available, no producer configured, producer yielded nothing. No value for deliberate disabling exists, because no configuration surface and no owner exist for one.

**Provenance is bounded.** The recorder writes the producer's name and its version into the cost block. It never writes a filesystem path, and never an identifier that resolves to a local file of conversation content.

**Lead time basis supplies an input, not a verdict.** It feeds a lead-time metric. It does not close NFR-OE2, which is measured from commit to deployment.

The dev schema loses the author field, and the recorder stops writing it. Records already written keep theirs.

## Representative paths

### Normal path

```mermaid
flowchart LR
    S1["1 · Run starts<br/>recorder writes the record<br/>stamps the harness version"]:::primary
    S2["2 · Stages and steps<br/>work, wait and checks<br/>recorded as today"]:::primary
    S3["3 · Completion step<br/>invokes the cost reader<br/>out of process"]:::gov
    S4["4 · Reader takes the<br/>fixed counter field list<br/>no content, no path"]:::gov
    S5["5 · Operator asserts<br/>the ticket link<br/>attribution rule recorded"]:::gate
    S6[("6 · usage_samples holds the counters<br/>the cost block reads available<br/>with its provenance and rule")]:::store
    S1 --> S2 --> S3 --> S4 --> S5 --> S6

    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef gov fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

The completion step invokes the reader in both lifecycles: `/dev complete` and the design lifecycle's Completion phase. The reader imports one ticket-scoped delta through the recorder's existing `usage --file` command. The recorder's duplicate and conflict rules apply unchanged.

### The host transcript is absent or unreadable

The reader writes no sample. Cost availability states that no producer is configured, and the reason field records which condition held. The run completes and every other block is written as usual. Nothing fails and no step is retried.

### A partial patch apply leaves one provider behind

`patch apply` is provider-scoped, so one provider copy may stay on the previous recorder. Two cases follow, and both are safe.

An older copy writing its own records keeps producing valid ones without the new fields. Each schema's required list is unchanged and the version gate still reads `=== 2`.

An older copy may also update a record a newer copy created, because three providers share one story folder. The recorder contract settles this: "Unknown fields are retained" (`canonical/skills/dev/patterns/metrics.md`, data contract section). An older writer therefore preserves every block it does not understand, and no recorder refuses another recorder's record.

That safety rests on root placement. Both recorders rebuild `metrics` from scratch on every save, so the retention rule covers the record root alone. The new blocks sit at the root for exactly this reason. The shipped sentence carries no such qualifier today, so this revision corrects it.

## Decision register

| #   | Decision                                                      | Consequence                                                                                        | Verification                                                              |
| --- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1   | Close all five measured gaps                                  | New fields for fitness, provenance, lead-time basis, design findings and cost                      | Every field is present in the schema with stated null semantics           |
| 2   | Every new field is optional and nullable, and every new block sits at the record root, never inside `metrics` | Additive rollout stays expressible, no existing contract narrows, and no new block is destroyed by a `metrics` rebuild | No existing required list grows and no existing closed object is narrowed or widened. Root required lists hold fourteen entries in the dev schema and sixteen in the design schema; `metrics.required` holds sixteen in the dev schema and seventeen in the design schema; the quality block's sub-objects stay `additionalProperties: false`; no closed enum of an existing required field is widened |
| 3   | The record stays on schema version 2                          | No migration, no gate change, and providers on different harness versions keep working             | The recorder gate is unchanged and the existing twenty-three records still validate |
| 4   | The record carries the harness version that wrote it          | A reader tells an older writer from a genuinely unknown value. The value may be an unreleased build stamp, because the version file is stamped on every pull request | The field reads the committed harness-version file and is null when that file is absent |
| 5   | The record states whether it is fit to aggregate              | Aggregation can exclude unfit records instead of averaging recording discipline                    | The ratio, the threshold and the verdict are all in the record            |
| 6   | The fitness threshold is stored in the record                 | A later threshold change cannot reclassify records already written                                 | The field is present and the consumer reads it from the record            |
| 7   | Cost is carried as token counters, never as a currency amount | No price list ages inside a committed record                                                       | The schema holds no currency field                                        |
| 8   | The cost block declares its availability and a reason         | An empty sample set is no longer ambiguous between no producer and a producer that yielded nothing | Three availability values, each with a reason                             |
| 9   | This revision ships the producer contract and one reader, for the host whose transcript was measured | Cost is populated from the first run on that host rather than deferred | A sample appears in a record written by that host |
| 10  | The primary control against NFR-12 is architectural: the reader runs out of process, is the only component that opens the transcript, and returns counters alone | Transcript bytes never enter the session, so no conversation content and no local path reaches a committed record or the session. This closes the WAF P1. A stated contract alone does not satisfy NFR-12 | The out-of-process property holds, and a test asserts that no key outside the fixed counter list reaches a record, covering the recorder-written provenance and model fields and asserting that no sample's `session_id` equals a filename in the transcript directory |
| 10a | A deny entry is defence in depth, not the control                | Only some providers support one, and the pattern must be an absolute or home-relative path, because the transcript sits outside the repository. The harness ships no such entry; a project adds one where its provider allows | Recorded as an optional hardening step, never as the verification of decision 10 |
| 11  | Attribution of a session to a ticket is deliberate, never derived | The operator or the orchestrator asserts the link and the record says which rule was used       | The attribution field carries the rule                                    |
| 12  | Person identity leaves the record                             | The author field goes from the dev schema and the recorder stops writing it                        | The field is absent from new records while existing records keep theirs   |
| 13  | The Author row leaves the dev report template                 | No part of the story folder names a person                                                         | The template no longer holds the row and context gathering no longer reads the git identity |
| 14  | A design finding is a WAF recommendation                      | The design-side findings inventory has a source                                                    | The WAF output carries severity rows a parser can read                    |
| 15  | The change is forward-only                                    | Records already written are never rewritten                                                        | No migration command exists                                               |
| 16  | `metrics.token_coverage` keeps its meaning, its values and its required place | Its closed enum of `unavailable` and `partial` cannot express full coverage, so the cost block's availability becomes the authoritative statement about cost. `token_coverage` is superseded in practice and left for a future non-additive revision to retire | The enum is byte-identical in both schemas |
| 16a | The cost block wins on precedence, and the rendered report line is not evidence | Both recorders derive coverage as `partial` whenever any sample exists, so a record whose cost block reads available still renders "partial coverage" | A consumer reading cost reads availability, never the rendered line |
| 17  | Sampling is bounded per ticket, never per turn                | Record growth stays proportional to tickets rather than conversation turns. What stays unbounded is the number of samples one ticket accumulates across reruns | A rerun that re-imports an identical sample is ignored, and a conflicting one fails, so sample count grows only with genuinely new deltas |
| 18  | The fourteen already-committed named records stand            | Accepted residual at repository scope: this public repository holds records naming an individual, and decision 15 forecloses remediation | The residual is recorded here and revisited when the format is published |
| 19  | The reader writes a one-way derived `session_id`, never the host's raw identifier | The required `session_id` field is satisfied without recording a value that locates a local file of conversation content. The reader supplies `sample_id` and the derived `session_id`; `source` names the producer | Covered by decision 10's filename assertion                           |
| 20  | The usage envelope does not change                            | Provenance, the attribution rule and the model live in the cost block, written once per record. Samples are ticket-scoped and one reader produces all of a record's samples, so per-record is sufficient and costs nothing in the envelope. Reopening a closed contract every installed project inherits is a cost a single-reader design does not need to pay. **Limit:** if a record ever carries samples from more than one producer, per-record provenance would misreport them, and moving those fields into the envelope becomes a separate, non-additive revision | The seven required fields, the `scope` constant and the "accepts only" statement in both canonical `patterns/metrics.md` files are unchanged |
| 21  | Keeping dev and design samples disjoint is an operator obligation | The reader runs at the completion step of both lifecycles against the same transcript, so nothing mechanical separates them. Decision 11 already makes attribution deliberate, and the operator asserts each session's counters into exactly one record | The attribution rule names the lifecycle, and the design pattern file's disjointness sentence stays satisfied by that assertion |
| 22  | A coverage and fitness check ships with this revision, accepting the WAF P2 | A project sees when cost data is absent instead of discovering it later. That failure mode is why this design exists: records have held no cost since the format shipped, and nothing reported it | The check reports cost coverage and fitness per record and in total; a record with no samples is reported as uncovered together with its availability reason; a record below the fitness threshold is listed |

## How it plugs in

The record stays where it is, in the story folder, committed with the code. The schema ships in the canonical harness payload and reaches installed projects through the patch workflow. The change is additive, so no release note and no migration step are needed. A partial apply leaves older providers writing valid records without the new fields.

## Downstream documents

| Document                                             | Change                                                           |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| `canonical/skills/{dev,design}/templates/stat.schema.json` | The new root blocks. The usage envelope is untouched         |
| `canonical/skills/{dev,design}/patterns/metrics.md`  | Qualify "Unknown fields are retained" to the record root. This corrects an existing statement rather than adding a rule this revision introduces: the sentence is unqualified today, and both recorders rebuild `metrics` on every save, so a reader who places a field inside `metrics` loses it silently and nothing warns them. The inaccuracy predates this design and ships in every installed project. The usage import list is unchanged (decision 20) |
| The dev report template                              | The Author row is removed                                        |
| `docs/Harness/10 Delivery Statistics/`               | The format's own documentation, written at Publish               |

## Considered Options

The full options analysis is in `design/02 Evaluate - Field Scope and Cost Source.md`, `design/02 Evaluate - Person Identity.md` and `design/02 Evaluate - Revision Rollout.md`. Fifteen options were weighed across three decisions. A Log Hub bridge and a pseudonymous handle were both ruled out on evidence. The chosen approach won because it closes every measured gap without a migration, without Docker and without naming a person.
