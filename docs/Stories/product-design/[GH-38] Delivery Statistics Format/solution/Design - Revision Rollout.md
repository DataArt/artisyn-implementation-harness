---
id: 792b8cad
type: Solution Design
title: 'GH-38: Delivery Statistics Format — Design: Revision Rollout'
description: The additive rule this revision binds itself to, how a reader reads an absent field, and what happens when one provider copy stays behind
tags: [solution design, delivery statistics, stat.json, compatibility, patch workflow]
generated: { by: process:design-solution, at: 2026-12-17T11:10:00Z }
updated: { by: process:design-solution, at: 2026-12-17T12:00:00Z }
---

# GH-38: Delivery Statistics Format — Design: Revision Rollout

Every field this revision adds is optional and nullable, so the revision ships through the ordinary patch workflow with no migration step. This is the detail companion to [Architecture.md](Architecture.md). Decisions cited as `D1` to `D22` are rows in its [decision register](<Architecture.md#decision-register>).

## The additive rule

The additive rule is the contract the whole revision rests on. A change obeys it when it adds an optional, nullable field and leaves every existing field alone.

| The rule                                             | Holds because                                                                           |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Every added field is optional and nullable           | D2. A record written without the field still validates                                   |
| Each schema's required list is unchanged             | D2. Fourteen entries in the dev schema, sixteen in the design schema                      |
| The record stays on schema version 2                 | D3. `schema_version` keeps its `const: 2`                                                |
| The recorder's version gate is untouched             | D3. Both recorders keep the `=== 2` check                                                |
| No record is rewritten                               | D15. No migration command exists                                                          |
| Every added block sits at the record root            | A recorder rebuilds `metrics` on every save, so only the root retains unknown fields       |

**Every block this revision adds sits at the record root, never inside `metrics`.** The recorder contract retains unknown fields, and that retention holds at the record root alone. Both recorders replace the whole `metrics` subtree on every save.

| Recorder                                                 | Replaces `metrics` on save                  |
| --------------------------------------------------------- | --------------------------------------------- |
| `canonical/skills/dev/scripts/timing.mjs:349`            | `data.metrics = deriveMetrics(data, utc())` |
| `canonical/skills/design/scripts/design-metrics.mjs:356` | `data.metrics = derive(data, utc())`        |

A block placed inside `metrics` is deleted without warning when an older provider copy updates the record. A block at the record root survives that save.

The rule forbids four changes. Each one breaks an installed reader or an installed recorder, and each one forces a different rollout.

| Forbidden                            | Why it breaks the rule                                                            |
| ------------------------------------ | ---------------------------------------------------------------------------------- |
| Making a field required              | Every record written before the change stops validating                            |
| Removing a required field            | The required list changes, so the schema no longer accepts an existing record      |
| Re-typing a field                    | A reader that trusted the old type reads a value it cannot handle                  |
| Changing an existing field's meaning | Two records stamped 2 carry the same key with two meanings, and neither says which |

The evaluation of this rule against four alternatives is in [02 Evaluate - Revision Rollout.md](<../design/02 Evaluate - Revision Rollout.md>).

## The one removal

D12 removes the author field from the dev schema, and the recorder stops writing it. The removal obeys the additive rule for three reasons.

| Fact                                                        | Consequence                                               |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| The field is optional in the current schema                 | Its absence was already valid before this revision         |
| The field is absent from the required list                  | The required list does not change                          |
| The record root sets `additionalProperties: true`           | A record that still carries the key validates unchanged    |

The fourteen records that already carry a name keep it, and no run rewrites them (D15). This is the only removal in the revision.

## Reading an absent field

Field presence alone cannot tell an older writer from a value the writer could not determine. The harness-version block is the discriminator, and it ships in this same revision (D4).

```mermaid
flowchart TD
    START["Consumer opens<br/>a delivery record"]:::primary
    V{"Harness-version<br/>block present?"}:::gate
    NULLV{"Harness version<br/>is null?"}:::gate
    OLD["Writer predates this revision<br/>every new block is absent by age"]:::external
    UNK["Writer is this revision or later<br/>an absent block means unknown"]:::primary
    ANY["Treat every absence<br/>as unknown"]:::neutral

    START --> V
    V -->|"no"| OLD
    V -->|"yes"| NULLV
    NULLV -->|"yes"| ANY
    NULLV -->|"no"| UNK

    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef neutral fill:#FFF9E6,stroke:#D4A017,color:#5C4400
```

A consumer must read the harness version first, then interpret absence. A null harness version means the committed harness-version file was absent when the record was written. The consumer then treats every absence as unknown, because the record carries no evidence of its writer's age.

A consumer must never read an absent field as zero. An unknown value is null, never a number (D2).

## Mixed provider versions

Three provider copies of the recorder are installed in this repository, under `.agents/`, `.claude/` and `.pi/`. `patch apply` resolves its scope from the installed providers and deploys provider by provider. One provider copy therefore may sit on the new recorder while the others stay on the old one.

```mermaid
flowchart LR
    PATCH["patch apply<br/>provider-scoped run"]:::gov
    NEW[".claude copy<br/>updated recorder"]:::primary
    OLD1[".agents copy<br/>previous recorder"]:::external
    OLD2[".pi copy<br/>previous recorder"]:::external
    REC[("One in-flight<br/>delivery record<br/>schema version 2")]:::store

    PATCH -->|"in scope"| NEW
    PATCH -.->|"out of scope"| OLD1
    PATCH -.->|"out of scope"| OLD2
    NEW -->|"writes the new blocks"| REC
    OLD1 -->|"writes a valid record<br/>without the new blocks"| REC
    OLD2 -->|"writes a valid record<br/>without the new blocks"| REC

    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef gov fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

| Actor in a half-applied project | Writes                                            | Reads another copy's record                         |
| -------------------------------- | --------------------------------------------------- | ----------------------------------------------------- |
| The updated provider copy       | The new blocks, with null where a value is unknown | Accepts a record without the new blocks              |
| A provider copy left behind     | A valid record without the new blocks              | Accepts a record that carries the new blocks          |
| The version gate in either copy | Unchanged `schema_version` of 2                    | Passes, because the version did not move (D3)        |

No recorder refuses another copy's record. Nothing is frozen, and a story that is mid-flight when the patch lands keeps running.

That safety rests on root placement. A copy left behind retains the new blocks only because they sit at the record root. The same copy rebuilds `metrics` on every save, so a block inside `metrics` would be deleted. See [the additive rule](#the-additive-rule) above.

## Delivery

The two revised schemas travel in the canonical payload and reach installed projects through the patch workflow. The change is additive, so the rollout needs nothing else.

| Rollout step             | Required | Why                                                       |
| ------------------------- | --------- | ----------------------------------------------------------- |
| Migration command        | No       | No record is rewritten (D15)                               |
| Release note             | No       | No installed reader or recorder has to change             |
| Recovery procedure       | No       | No step in the rollout can fail part way                   |
| Operator action          | No       | `patch apply` is the only action, and it is the usual one  |

A project that applies the patch late, or never, keeps writing valid records.

## Failure modes

| Situation                                             | Outcome                                                                                 |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| A project never applies the patch                     | Every record stays valid. The new blocks are absent, and the harness version marks the writer as older |
| A project applies the patch to one provider only      | Records from the updated copy carry the new blocks. The others stay valid without them    |
| A consumer reads a record with the new blocks absent  | The consumer reads the harness version, then treats the absence as age or as unknown      |
| A consumer reads a record whose harness version is null | The consumer treats every absence as unknown and excludes the record from any aggregate that needs the new blocks |

## What this forecloses

The additive rule cannot express a required field, a removed required field, a re-typed field or a changed meaning. A future change that needs one of those cannot ride this path. That is the boundary of the rule, and it holds for as long as the revision stays additive.

## Downstream documents to change

| Document                                                               | Change                                                           |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `canonical/skills/dev/templates/stat.schema.json`                       | Add the new optional blocks. Remove the author field (D12)        |
| `canonical/skills/design/templates/stat.schema.json`                    | Add the new optional blocks                                       |
| `canonical/skills/dev/scripts/timing.mjs`                               | Write the new blocks. Stop writing the author field               |
| `canonical/skills/design/scripts/design-metrics.mjs`                    | Write the new blocks                                              |
| A new section in the Product folder (`docs/Harness/`)                   | State the record format, the additive rule and the reader's rule for an absent field |
