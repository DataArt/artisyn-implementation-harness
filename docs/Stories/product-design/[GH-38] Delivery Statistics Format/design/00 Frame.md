---
id: b54038f9
type: Design Frame
title: GH-38 Delivery Statistics Format
description: The gaps in the delivery statistics the harness emits today, the criteria a schema revision must meet, and the boundary against the viewer.
tags: [delivery statistics, stat.json, schema revision, lifecycle metrics, consent]
generated: { by: process:design-frame, at: 2026-12-16T20:12:59Z }
updated: { by: process:design-frame, at: 2026-12-17T07:23:59Z }
---

# GH-38 — Delivery Statistics Format

## Problem

```mermaid
graph TD
    DEV["/dev run<br/>stage and step transitions"]:::primary --> TIM["timing.mjs + quality.mjs"]:::secondary
    DSG["/design run<br/>stage and step transitions"]:::primary --> DMM["design-metrics.mjs"]:::secondary
    TIM --> SELF["Orchestrator self-report, not runtime telemetry<br/>an unmarked wait is recorded as work"]:::external
    DMM --> SELF
    SELF --> REC[("stat.json schema v2<br/>in the story folder, committed with the code")]:::store
    REC --> G1["No cost<br/>token_coverage unavailable in 23 of 23"]:::problem
    REC --> G2["No lead time<br/>ticket_created_at set in 3 of 23"]:::problem
    REC --> G3["No design quality<br/>quality block in 14 dev records, 0 of 9 design"]:::problem
    REC --> G4["Fitness to aggregate invisible<br/>unclassified 14.2% average, 75% peak"]:::problem
    REC --> G5["A person named by default<br/>author names an individual in 14 of 23"]:::problem

    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

The harness emits delivery statistics that cannot answer the questions they exist for. Every `/dev` and `/design` run records stage and step transitions, work and wait intervals, and check results into a `stat.json` beside the story report, committed with the code. Five gaps, measured across the 23 completed records in this repository, make that data unusable.

| Gap                  | Measured across 23 records on 2026-12-16                                                                            | What it blocks                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Cost                 | `token_coverage` is `unavailable` in 23 of 23 records, and `usage_samples` is empty in 23 of 23                     | No ticket can be priced                                                 |
| Lead time            | `ticket_created_at` is set in 3 of 23 records, so `lead_time_seconds` is null almost everywhere                     | NFR-OE2 change lead time stays unmeasured                               |
| Design quality       | The design schema carries no `quality` block, so 0 of 9 design records inventory review findings; 14 dev records do | Design review findings are counted nowhere                              |
| Fitness to aggregate | `unclassified` time averages 14.2% and reaches 75%, 58% and 56% in three records                                    | An average over every record reports recording discipline, not delivery |
| A person by default  | `author` carries a named individual in 14 of 23 records, committed alongside per-stage timing                       | No decision records this choice                                         |

Two facts set the timing. Three DORA targets in this repository's non-functional concerns carry no current evidence. They are NFR-OE2 change lead time, NFR-OE3 change failure rate and NFR-OE4 time to restore. Their stated verification computes each from run history, merged pull requests and incident issues. Nothing computes them. A viewer container is also about to be built on this data. Settle the format first. Otherwise the viewer encodes a workaround for every gap above, and those workarounds become the contract.

## Success

### Known ECs

These are the GH-38 acceptance criteria that survive the narrowed scope.

| ID  | Criterion                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------- |
| EC1 | A schema revision for the emitted delivery statistics is defined, and the harness emits it.                         |
| EC2 | Every metric the format supports states its formula, its source fields, its known-data denominator and its caveats. |
| EC3 | Unknown measurements stay null and are never rendered as zero.                                                      |
| EC4 | Records carry no credentials, no raw command output and no payloads.                                                |

### Proposed ECs

The developer accepts or rejects each one.

| ID  | Criterion                                                                                                                                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EC5 | [accepted] A record states whether it is fit to aggregate. `unclassified` is readable today, but nothing marks a record as unusable, and 3 of 23 records exceed 50%.                                                    |
| EC6 | [accepted, amended at Evaluate 2026-12-17] Naming a person in a record is a deliberate and recorded choice rather than a default. `author` names an individual in 14 of 23 records with no recorded decision behind it. |
| EC7 | [accepted] A revision is backward-readable. A consumer on the new revision reads records written by the previous one, and the existing v2 records stay readable without a rewrite.                                      |
| EC8 | [accepted] A record carries what a reader needs to interpret it outside its folder, at minimum the harness version that wrote it. Two records written by different harness versions look alike today.                   |

## Decisions

Each row becomes its own Research → Evaluate → Solution loop. The developer confirms, merges or collapses this breakdown.

| #   | Decision                                                                                                             | Why it's independent                                                                                                                                                                                                                                                                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Which gaps the format closes, what each added field means, and where cost data comes from if the format carries cost | It has its own option set: close all five gaps, close a minimum set, or phase them over releases. No other decision changes the right answer here. The cost-source options belong here too: a Log Hub OpenTelemetry bridge, host-reported usage, or manual import. Their tradeoffs are coupling and operator burden. Deciding to carry cost and deciding where it comes from are settled together. |
| 2   | Whether and how a record identifies a person                                                                         | It is a separate question with a legal dimension. The developer can settle and ship it on its own, before or after any field change. It can be reiterated without touching anything else.                                                                                                                                                                                                          |
| 3   | How a revision reaches existing records and installed projects                                                       | The rollout is its own choice, whatever fields are added. The options are a new major revision with a migration, additive-only fields within the current revision, or parallel fields during a transition. Its tradeoffs are about the 23 records already on schema v2 here and an unknown number in installed projects.                                                                           |

## Boundaries

**In scope**

| Area           | What this design settles                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------ |
| Emitted fields | The fields a dev or design record carries, their meaning and their null semantics                |
| Recorders      | `timing.mjs`, `quality.mjs` and `design-metrics.mjs`, as far as emitting the agreed fields needs |
| Shipped schema | The schema files in `canonical/`                                                                 |
| Rollout        | How a revision reaches projects that already have the harness installed                          |
| Identity       | Whether and how a record identifies a person                                                     |
| Documentation  | The format's documentation under `docs/Harness/`                                                 |

**Out of scope**

| Area                        | Why it is excluded                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| The viewer application      | Its collectors, aggregation, dashboards and `report.json` are a separate container with its own Project-track ticket |
| Tracker and repository data | GitHub Issues, Jira, YouTrack, pull requests and CI runs are collected by the viewer; the harness never emits them   |
| DORA computation            | It needs deploy and incident data the harness never sees                                                             |
| Log Hub telemetry contract  | This design may consume a cost signal from it; it does not redefine it                                               |
| Aggregation and export      | Nothing leaves a project: no roll-up across projects, no fleet comparison, no baseline capture                       |
| The evolve lifecycle        | It has no recorder today, and giving it one is separate work                                                         |

## Constraints

| Area            | Constraint                                                                                                                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Delivery        | The schema ships in `canonical/` and reaches installed projects only through `/implementation-harness patch harvest`, `prepare` and `apply`. A revision must survive that path.                   |
| Installed data  | 23 records exist on schema v2 in this repository, plus an unknown number in installed projects. Nothing may require rewriting them.                                                               |
| Positioning     | These statistics are useful engineering evidence, not measured ROI or human-productivity scoring. The harness measures approval burden and does not advertise unattended delivery.                |
| Recording model | A record is an orchestrator self-report. The recorder cannot tell an unmarked wait from work, so the format must make that limit visible rather than hide it.                                     |
| Runtime         | The recorders are dependency-free Node.js with no build step. New fields must not add a dependency.                                                                                               |
| Secrets         | Records are committed into the project's own repository and are never uploaded. NFR-11 forbids committing secrets. NFR-12 forbids capturing secret-bearing local paths introduced by dev tooling. |
| Guarded work    | `git push` and `cdk deploy` are run by the developer. The agent E2E target spends real budget, so the developer starts it.                                                                        |

## Sizing

| Dimension                  | Estimate                                                                                | Source                                                               |
| -------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Records in this repository | 23 completed, over roughly four months                                                  | Measured 2026-12-16                                                  |
| Total committed size       | 1.6 MB                                                                                  | Measured 2026-12-16                                                  |
| Largest single record      | 298 KB, holding 120 intervals and 77 checks in the largest dev record                   | Measured 2026-12-16                                                  |
| Median record              | 47 KB                                                                                   | Measured 2026-12-16                                                  |
| Growth                     | Records are committed, so every added field is permanent repository weight              | —                                                                    |
| Relevant NFR targets       | NFR-OE1 to NFR-OE6 delivery targets, of which OE2, OE3 and OE4 have no current evidence | `Non-Functional Concerns/Well Architected/Operational Excellence.md` |
| Relevant NFR targets       | NFR-11 secrets never committed; NFR-12 no secret-bearing local paths captured           | `Non-Functional Concerns/Deployment/Environment and Secrets.md`      |

## Links

- Ticket: [GH-38](https://github.com/DataArt/artisyn-implementation-harness/issues/38)
- Related tickets: none linked. The viewer application has no ticket yet.
- Context, coverage measurements and evidence: [Report.md](Report.md)
- [Feature Comparison](<../../../../Harness/01 Explore/02 Feature Comparison.md>)
- [Artisyn Capability Audit](<../../../../Harness/01 Explore/03 Artisyn Capability Audit.md>)
- [Harness Principles](<../../../../Harness/05 Principles/00 Overview.md>)
- [Operational Excellence](<../../../../Target Architecture (HLD)/v1/Non-Functional Concerns/Well Architected/Operational Excellence.md>)
- [Environment and Secrets](<../../../../Target Architecture (HLD)/v1/Non-Functional Concerns/Deployment/Environment and Secrets.md>)
- [Log Hub](<../../../../Target Architecture (HLD)/v1/Containers/Log Hub.md>)
