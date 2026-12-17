---
id: 4c48caa7
type: Solution Design
title: 'GH-38: Delivery Statistics Format — Design: Person Identity'
description: The settled removal of the person identity field from the dev delivery record and the story report, and what stays untouched
tags: [design, delivery statistics, person identity, stat.json, dev recorder]
generated: { by: process:design-solution, at: 2026-12-17T10:30:00Z }
updated: { by: process:design-solution, at: 2026-12-17T10:30:00Z }
---

# GH-38: Delivery Statistics Format — Design: Person Identity

No part of a story folder names a person after this change. The dev lifecycle stops writing one, and nothing else moves. Decisions are rows in the [decision register](<Architecture.md#decision-register>).

```mermaid
flowchart LR
    G["git config user.name"]:::src
    subgraph BEFORE["Before"]
        R1["delivery record<br/>author field"]:::drop
        P1["story report<br/>Author row"]:::drop
        C1["check record<br/>source: developer"]:::keep
    end
    subgraph AFTER["After"]
        R2["delivery record<br/>no person named"]:::ok
        P2["story report<br/>no person named"]:::ok
        C2["check record<br/>source: developer"]:::keep
    end
    H["git history on<br/>the story folder"]:::src

    G --> R1
    G --> P1
    R1 -. "field removed · D12" .-> R2
    P1 -. "row removed · D13" .-> P2
    C1 == "untouched" ==> C2
    H -. "answers who worked on this" .-> AFTER

    classDef src fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef drop fill:#FFF0F0,stroke:#D9534F,color:#8B0000
    classDef ok fill:#D1FAE5,stroke:#059669,color:#064E3B
    classDef keep fill:#FEF3C7,stroke:#B45309,color:#78350F
    style BEFORE fill:#FDF5F5,stroke:#D9534F,color:#8B0000
    style AFTER fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

## What is removed

| Surface                     | Change                                                                 | Decision |
| --------------------------- | ---------------------------------------------------------------------- | -------- |
| Canonical dev schema        | The `author` property leaves `templates/stat.schema.json`              | D12      |
| Dev recorder                | `timing.mjs` stops writing `author` into a fresh record                | D12      |
| Initialisation command      | `timing.mjs init` loses its `--author` argument                        | D12      |
| Dev report template         | The Author row leaves the header table in `templates/report.md`        | D13      |
| Context gathering           | Step 2 stops reading `git config user.name`                            | D13      |

The git identity read disappears with the row that consumed it. Context gathering fills Ticket, Branch, PR, Status and Phase as before.

## What stays untouched

The `source` field on a check record keeps its role vocabulary: `developer`, `self`, `orchestrator`, `command`. A sign-off still states which role attributed it. That mechanism names a role and never a person, so this change leaves it exactly as it is. Identity removal and sign-off attribution are separate concerns, and only the first one moves.

## Compatibility

The `author` property is optional today. It sits outside the root `required` list, which holds fourteen entries, and the record root sets `additionalProperties: true`. Removing the property from the schema therefore keeps the fourteen committed records that carry a name both valid and readable (D2, D3).

The change is forward-only (D15). Committed records keep their names. No command rewrites them, and this design retracts nothing already written.

## What answers "who worked on this"

Git history on the story folder is the replacement. Commits on `docs/Stories/[TICKET] name/` carry the author and the date for every file in the run.

A consumer that reads only the delivery record no longer has that answer. The record states what a run cost and how long it took, not who ran it.

## Design-side position

The design schema never held the field, and nine completed design records prove the lifecycle runs without it. After this change both lifecycles hold the same position. The agreement is recorded in D12 rather than left as an accident of two separate schemas.

## Failure modes

Nothing fails. An unknown field is retained and ignored.

| Situation                                                | Outcome                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| A recorder on an older harness still writes the field    | The record validates. The root accepts additional properties, so the value is kept   |
| A committed record already holds the field               | It stays valid and readable. No step rewrites it                                     |
| A project's tooling reads the field                      | New records return no value, the same as records written before the field existed    |

## Configuration and secrets

None. The removal takes away one read of the local git identity and adds no key, no file and no switch.

## Downstream documents to change

| Document                                                      | Change                                                      |
| ------------------------------------------------------------- | ------------------------------------------------------------ |
| `canonical/skills/dev/templates/stat.schema.json`             | Drop the `author` property                                  |
| `canonical/skills/dev/scripts/timing.mjs`                     | Drop `author` from the option list and from the fresh record |
| `canonical/skills/dev/templates/report.md`                    | Drop the Author row                                         |
| `canonical/skills/dev/references/01-context-gathering.md`     | Drop the git identity read and the `--author` argument      |
| `canonical/skills/dev/patterns/metrics.md`                    | Drop `--author` from the init example and its explanation   |
| Product documentation of the delivery record (`docs/Harness/`) | State that no delivery record names a person                |
