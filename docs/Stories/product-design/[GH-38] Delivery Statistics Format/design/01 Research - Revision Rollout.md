---
id: 347d5ed1
type: Design Research
title: GH-38 Revision Rollout — Research
description: Five options for how a delivery statistics revision reaches records that already exist and projects that already have the harness installed.
tags: [delivery statistics, stat.json, schema revision, rollout, migration]
generated: { by: process:design-research, at: 2026-12-17T07:43:12Z }
updated: { by: process:design-research, at: 2026-12-17T07:43:12Z }
---

# GH-38: Revision Rollout — Research

_Produced by the 🔍 Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

## Context

This is decision 3 of the three decisions confirmed in [00 Frame.md](<00 Frame.md>). It settles how a revision of the delivery statistics format reaches records that already exist and projects that already have the harness installed. Decision 1 picks the fields. Decision 2 settles person identity. Neither tells a project how the change arrives.

Three constraints bind every option below.

| Constraint                                        | Source                      | What it forbids                                                                                                         |
| ------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| EC7 backward-readable revision                    | Frame, proposed requirement | A consumer on the new revision must read records written by the previous one. Existing v2 records stay readable without a rewrite. |
| "Nothing may require rewriting them"              | Frame, Installed data       | 23 records exist on schema v2 here, plus an unknown number in installed projects.                                        |
| The schema reaches installed projects only through the patch workflow | Frame, Delivery | A revision must survive `patch harvest`, `patch prepare` and `patch apply`. No other path exists.                       |

Two facts about the current recorders ground the options.

**The recorder gate is strict equality.** Both `canonical/skills/dev/scripts/timing.mjs` and `canonical/skills/design/scripts/design-metrics.mjs` assert `d.schema_version === 2` and fail with `Unsupported schema_version; preserve old data and migrate explicitly`. The gate is symmetric. A v2 recorder refuses a v3 record exactly as a v3 recorder refuses a v2 one. Bumping the number therefore breaks reads in both directions at once.

**`patch apply` never runs a data migration itself.** It writes the bundle and names the next step. Migration is always a separate operator-run command, as the 4.5.0 edge-file switch shows. No rollout option can push the data change onto `patch apply`.

## Options

### Option A — New major revision with an explicit, operator-run migration

**Description:** Bump the shipped schemas to `const: 3` and move the recorder gate to `=== 3`. Ship a package-only migration command that upgrades a v2 record in place and preserves the original beside it. The new recorder refuses to mutate a v2 record and names the migration command. A bundle ships the tooling, the operator runs the migration, and nothing is deleted before verification. An older record stays byte-identical until an operator migrates it. A project that never patches keeps writing v2. A project that patches late has its in-flight stories frozen for writes until the migration runs. A consumer tells the revision directly from `schema_version`.

**Industry precedent:** Versioned migrations with an authoritative applied-migrations record. The expand-migrate-contract sequencing in Sadalage and Fowler's evolutionary database design. Closer precedent in this repository: the 4.5.0 switch from SQLite to `edges.tsv`, with its `edges-migration.json` authority record.

**Diagram:**

```mermaid
flowchart LR
    V2[("23 v2 records<br/>+ unknown installed")]:::store --> GATE{"Recorder gate<br/>schema_version === 3"}:::gate
    BUNDLE["patch apply<br/>ships v3 tooling only"]:::primary --> GATE
    GATE -->|"v2 record"| REFUSE["Refuse · write nothing<br/>name the migration command"]:::problem
    REFUSE --> MIG["Operator runs package-only<br/>migration command"]:::primary
    MIG --> ORIG[("Preserved v2 original")]:::store
    MIG --> V3[("v3 record")]:::store
    GATE -->|"v3 record"| WRITE["Normal recording"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- The version field keeps meaning what it says, so a consumer never infers a revision from field presence.
- Reuses a path this platform has designed, documented and shipped end to end: refusal semantics, preserved originals and an authority record.
- Honours the recorder contract literally.
- Makes required-field changes and field re-meanings expressible. The additive-only options cannot express them at all.

**Cons:**

- A migration rewrites committed files. That is a repository-diff event across every story folder, including the archive.
- The frozen-for-writes window is real operator burden in every installed project. `patch apply` cannot shorten it.
- Preserving originals doubles on-disk record weight wherever it happens.

> ⚠️ **Conflict.** Option A as described collides with the Frame constraint "nothing may require rewriting them" and with EC7's "without a rewrite". A narrower variant migrates only the records the recorder must still mutate. It leaves completed and archived records at v2 permanently. That variant removes the collision, but it reintroduces option E's multi-version reader problem.

**Unknowns / risks:**

- Whether an authority record is needed per record, per story folder or per project, and where it would live.
- Whether a migration can be made idempotent and interruption-safe per record.
- Rollback. A project that downgrades after migrating holds v3 records and a v2 recorder that refuses them.

---

### Option B — Additive-only optional fields inside the current revision

**Description:** Every new field is optional, nullable and absent by default. `schema_version` stays 2 and the gate stays `=== 2`. Absent means unknown, which EC3 already demands. No record is ever rewritten and no migration command exists. An older record is untouched and fully valid forever. A project that patches late or never has nothing frozen and nothing refused. Mixed providers and mixed checkouts coexist without error. The cost is silent divergence. The project never produces the new data and nothing says so. A consumer cannot tell the revision from `schema_version` and must infer it from field presence. "Absent" is then ambiguous between an older writer and a genuinely unknown value.

This option is coherent only if EC8's harness-version stamp ships in the same change. The stamp moves the discriminator from which fields are present to which harness wrote the record.

**Industry precedent:** Protocol Buffers and Apache Avro backward and forward compatibility rules. Confluent Schema Registry `BACKWARD` and `FULL` compatibility levels. The record root already satisfies the reader half, with `additionalProperties: true` and retained unknown fields.

**Diagram:**

```mermaid
flowchart LR
    OLD[("v2 record<br/>written before")]:::store --> READ["New consumer reads"]:::primary
    NEW[("v2 record<br/>written after")]:::store --> READ
    READ --> INFER{"Which revision?"}:::gate
    INFER -->|"field present"| OK["Known value"]:::primary
    INFER -->|"field absent"| AMB["Ambiguous:<br/>old writer, or unknown value"]:::problem
    AMB -.->|"resolved only by<br/>EC8 harness-version stamp"| STAMP["harness_version in record"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- Satisfies EC7 trivially and absolutely, with no collision against the no-rewrite constraint.
- Zero rollout surface: no extra operator step, no gate, no frozen window, no authority record, no recovery procedure.
- Immune to mixed providers and mixed checkouts, the failure mode that makes every other option expensive.
- Precedented twice inside the recorder itself, so it needs no new governance concept.

**Cons:**

- `schema_version` stops carrying information. That weakens a contract the platform treats as meaningful elsewhere.
- Cannot express a required field, a removed field, a re-typed field or a changed meaning. It silently constrains decision 1 rather than only answering decision 3.
- If the fitness marker is optional, "marker absent" becomes a third state aggregation must define.
- Defers the version bump rather than removing it. The first non-additive change later pays option A's full price, with two shapes of v2 to migrate from.

**Unknowns / risks:**

- Whether the viewer validates records against the shipped JSON Schema or only reads fields. Any change to the 14-entry `required` list does not validate.
- Whether optional-and-nullable everywhere can carry EC2's requirement that every metric state its known-data denominator.

---

### Option C — Transitional window, recorder accepts both shapes and forward-migrates on next mutation

**Description:** Bump to `schema_version: 3`, but widen the gate from equality to a declared supported set for reads, with one write path. On the first mutation of a v2 record, the recorder upgrades it in place to v3. It adds the new fields as null and changes nothing already recorded. Records never mutated again stay at v2 forever. The window closes at a named later release. After that the recorder refuses v2 and names a migration command. An older record is untouched if its story is finished. It is silently upgraded, with no operator action, on the first write of a resumed story.

**Industry precedent:** Event-sourcing upcasting in Axon and EventStore. Kafka with Avro reader-schema resolution. In-house precedent: the Completion-stage forward migration already documented in the recorder contract. A record written before that stage existed gains it as pending on the next mutation.

**Diagram:**

```mermaid
flowchart TD
    V2[("v2 record")]:::store --> TOUCH{"Mutated again?"}:::gate
    TOUCH -->|"No · story finished"| STAY[("Stays v2 forever<br/>never rewritten")]:::store
    TOUCH -->|"Yes"| UP["Forward-migrate on write<br/>add nulls · change nothing recorded"]:::primary
    UP --> V3[("v3 record")]:::store
    STAY --> WIN{"Window still open?"}:::gate
    V3 --> WIN
    WIN -->|"Open · reads 2 and 3"| CONSUME["Consumer implements<br/>both shapes"]:::primary
    WIN -->|"Closed at named release"| REFUSE["v2 refused<br/>migration command named"]:::problem
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- Keeps `schema_version` truthful and avoids a forced rewrite, because finished records are never touched.
- No operator step, no frozen window and no authority record while the transition is open.
- Can express required-field changes for records written after the upgrade.
- Precedented in this very recorder.

**Cons:**

- The supported-version set becomes a standing contract the platform must state and maintain. The recorder contract has no notion of one today.
- The viewer pays double-shape cost for the whole window. No document currently owns that window's end date.
- Worst mixed-checkout behaviour of the five. The upgrade is automatic and invisible, so an old provider's refusal surfaces mid-story.
- A window that closes later is a second rollout decision deferred, not avoided.

> ⚠️ **Conflict.** The recorder contract requires old records to be migrated explicitly with preserved originals, rather than recreated. Option C migrates implicitly and preserves nothing. One fix amends that contract text to carve out a lossless forward migration. The other makes C preserve an original on first touch, which loses much of its cheapness. Amending the text changes a shipped contract that every downstream project inherits.

**Unknowns / risks:**

- Whether a forward migration can be proven lossless for every field decision 1 adds.
- Whether the dev and design recorders can close their windows together. They are separate scripts with separate schemas, under one harness version.
- Interruption safety. An upgrade-on-write that fails mid-write must leave the v2 record intact.

---

### Option D — Two-part version with standing compatibility rules

**Description:** Replace the single integer with a stated two-part contract plus a published rule set. An additive, optional, nullable change bumps the minor. A reader accepts any record whose major it knows and ignores unknown minors. A removal, a re-type, a required-field change or a meaning change bumps the major, and requires option A's explicit migration. This revision then ships as a minor, with no migration. The platform already carries a two-part data version on project data, as `okf_version`.

**Industry precedent:** Semantic versioning applied to data contracts. Confluent Schema Registry compatibility levels, declared as a policy per subject. The dialect-version strings of OpenAPI and JSON Schema.

**Diagram:**

```mermaid
flowchart LR
    RULE["Published rule set<br/>in docs/Harness/"]:::rule --> GATE{"Reader gate:<br/>major known?"}:::gate
    R20[("record 2.0")]:::store --> GATE
    R21[("record 2.1<br/>this revision")]:::store --> GATE
    GATE -->|"major matches"| ACCEPT["Accept · ignore unknown minors"]:::primary
    GATE -->|"major differs"| MIGRATE["Explicit migration required<br/>Option A path"]:::problem
    RULE -.->|"additive only"| R21
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef rule fill:#EDE9FE,stroke:#6D28D9,color:#3B0764
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- The only option that answers decision 3 once for every future revision, instead of once for this one. That is the Convergence principle applied to the format contract.
- Costs this revision nothing on disk. EC7 and the no-rewrite constraint hold exactly as in option B.
- Writes down what the version number means before the next judgement call.
- Gives the viewer a stable, machine-checkable acceptance rule.

**Cons:**

- Changes the shape of `schema_version` itself. Every existing record and the shipped `const: 2` commit to an integer, so introducing the rule may need its own one-time compatibility accommodation.
- Largest governance surface of the five.
- Does nothing for this ticket's content that option B does not already do. Its value sits in revisions not yet designed.

**Unknowns / risks:**

- Whether `schema_version` can change type at all without being itself a major change. An integer-preserving variant with a separate minor field may be preferable.
- Whether forward compatibility is actually required, or only backward compatibility.
- Whether the rule set binds the dev and design profiles jointly or separately.

---

### Option E — Freeze the current revision and pin the revision per record

**Description:** No record is ever upgraded. The recorder keeps two write paths. A record that already exists at v2 continues to be written as v2 until it completes. Only records created after the upgrade start at v3. The population permanently holds both shapes and the consumer reads both. There is no migration command, no gate refusal, no window and no sunset. An in-flight story that straddles the upgrade finishes in the shape it started in. That preserves internal consistency within a single record.

**Industry precedent:** Immutable append-only event logs, where each event carries its own schema version and consumers support every version ever written. Kafka topics with multiple active schema versions, and the CloudEvents `specversion` attribute.

**Diagram:**

```mermaid
flowchart TD
    CUT["Harness upgrade"]:::primary --> EXIST{"Record already exists?"}:::gate
    EXIST -->|"Yes"| PIN["Pinned: finish on v2"]:::primary --> P2[("v2 record<br/>permanent, first-class")]:::store
    EXIST -->|"No"| NEW["Created on v3"]:::primary --> P3[("v3 record")]:::store
    P2 --> VIEW["Consumer implements<br/>both shapes permanently"]:::problem
    P3 --> VIEW
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- The only option with a zero-byte diff against existing records and zero operator action. It still allows a genuine non-additive revision for new work.
- Each record is internally consistent end to end.
- Tolerates mixed providers and mixed checkouts by construction, because both write paths stay live.

**Cons:**

- Permanently doubles the recorder's write surface and its regression suite, in a component constrained to dependency-free Node with no build step.
- Permanently doubles the consumer's read surface, with no sunset. Every future revision adds another permanent shape.
- Aggregating a v2 record and a v3 record together is exactly the fitness-to-aggregate concern EC5 raises, now structural rather than per-record.
- The dev and design split already means two schemas. Two live versions makes four code paths.

> ⚠️ **Conflict.** This runs against the Repeatability principle. The format would make two tickets recorded in the same project structurally non-comparable. The lifecycle's own evidence would then depend on when a ticket was run.

**Unknowns / risks:**

- Whether "record already exists" is a stable test, given a story reopened after archive.
- How long the old write path must be maintained, and who retires it.
- Whether `patch harvest` could promote a locally diverged write path back into canonical.

---

## Cross-cutting notes

| Note                                                | What it means for the option set                                                                                                                                                                                 |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rollout is not free in any option                   | `patch apply` cannot do it. Any option needing a data change also needs a separate operator-run command, release notes and a recovery table. Options B, D and E avoid that apparatus. A requires all of it. C requires it only at window close. |
| A partial apply is realistic                        | A project can have three provider copies installed, and `patch apply` is provider-scoped. Only options that keep the old write path survive a partial apply without a mid-story failure.                        |
| EC8 and `schema_version` are different signals      | `schema_version` says what shape a record is. The harness version says who wrote it. Option B leans on EC8 to do a job `schema_version` normally does. EC8 does not satisfy EC7.                                |
| Decision 1 constrains decision 3 in one direction   | If decision 1 settles on any field that is required, re-typed, or changes an existing field's meaning, option B is not expressible and option D's minor-release claim fails.                                    |

## Open Questions

The developer owns every question below. Evaluate cannot recommend an option until each one is answered or classified.

| #     | Question                                                                                                                                                                              | V/E | Effect                                                                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| OQ-1  | Does the Frame's "nothing may require rewriting them" forbid any in-place rewrite of an existing record, or only forbid making old records unreadable? EC7's "stay readable without a rewrite" is the weaker reading. | V   | Disqualifies A outright under the strict reading, and forces C to preserve originals. The most load-bearing question in this decision.                      |
| OQ-2  | Which consumers must a revision satisfy? The Report records that producer and consumer share one repository, yet the schema ships to installed projects.                              | V   | If the answer is own-project-only, B and E become much cheaper and D loses most of its value. If records must cross versions, B's ambiguity is disqualifying. |
| OQ-3  | May the recorder's version gate become a supported set rather than strict equality?                                                                                                  | V   | C and D are not implementable without this, and E needs it for reads. A no leaves only A and B.                                                             |
| OQ-4  | Must `schema_version` remain an integer?                                                                                                                                             | V   | A string or paired form is itself a compatibility event. An integer-only answer forces D into a separate minor field, or removes D.                          |
| OQ-5  | Must the format tolerate one project with providers or checkouts on different harness versions?                                                                                      | V   | A and C both produce mid-story write refusals in a half-upgraded project. B, D and E tolerate it.                                                            |
| OQ-6  | Does the recorder contract's "migrate with preserved originals" admit a lossless automatic forward migration with no preserved original?                                              | V   | C's cheapness depends on amending that text. Without the amendment, C must preserve originals and loses its advantage over A.                               |
| OQ-7  | Are archived records in scope for any migration, or permanently out of bounds?                                                                                                       | E   | Sets A's blast radius. If archived records can never be migrated, A degenerates into E for that population.                                                 |
| OQ-8  | Who owns the close of a transitional window, and against what release?                                                                                                               | E   | An unowned window is an unbounded consumer cost, so it is not free.                                                                                         |
| OQ-9  | Does EC8's harness-version stamp ship in the same revision as the field changes?                                                                                                     | E   | B is coherent only if it does.                                                                                                                              |
| OQ-10 | Must a downgrade be supported after a project adopts the revision?                                                                                                                   | E   | Adds a recovery table to A, and to C at window close.                                                                                                       |
| OQ-11 | Can a downstream project's locally diverged recorder be promoted back through `patch harvest`, carrying a diverged revision into the package?                                         | E   | A maintenance-surface cost on every option, largest for E.                                                                                                  |
