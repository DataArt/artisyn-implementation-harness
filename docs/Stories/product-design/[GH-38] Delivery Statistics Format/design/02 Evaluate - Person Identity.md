---
id: 02b621ba
type: Design Evaluation
title: 'GH-38: Delivery Statistics Format — Evaluate: Person Identity'
description: 'Evaluate for GH-38 decision 2: five identity options scored against the Frame criteria, recommending removal of identity from both the record and the report Author row'
tags: [evaluate, delivery statistics, person identity, personal data, stat.json, schema revision]
generated: { by: process:design-evaluate, at: 2026-12-17T08:41:14Z }
updated: { by: process:design-evaluate, at: 2026-12-17T08:41:14Z }
---

# GH-38: Delivery Statistics Format — Evaluate: Person Identity

_Produced by the 🏗 Evaluate phase. This is the judgment artifact for decision 2 of three._

**Recommended: option B. Remove identity from the record, and remove the Author row from the report template in the same change.**

Options come from `01 Research - Person Identity.md`. Criteria come from `00 Frame.md`. Step 1b answers come from the Assumptions table in `Report.md`.

## What Step 1b Settled

Four answers reshape this decision. Together they remove every stated consumer need for identity.

```mermaid
flowchart TD
    A1["D2-1 a record means<br/>the whole story folder"]:::ans
    A2["D2-2 no consumer needs<br/>grouping by individual"]:::ans
    A3["D2-6 the viewer is<br/>team level only"]:::ans
    A4["Frame identity is<br/>decision 2 alone"]:::ans

    A1 --> SCOPE["scope = JSON record<br/>+ report Author row"]:::scope
    A4 --> SCOPE
    A2 --> NEED{"any stated consumer<br/>need for identity?"}:::gate
    A3 --> NEED

    NEED -->|none| DROP["D pseudonym<br/>disqualified"]:::drop
    NEED -->|none| SET["A · B · C · E<br/>stay in the matrix"]:::ok
    SCOPE --> SET
    SET --> PICK["B remove identity<br/>from record and report"]:::pick
    PICK --> AMEND["EC6 amended to<br/>deliberate and recorded"]:::warn

    classDef ans fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef scope fill:#CFFAFE,stroke:#0E7490,color:#0E7490
    classDef gate fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef ok fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef pick fill:#D1FAE5,stroke:#059669,color:#064E3B
    classDef drop fill:#FFF0F0,stroke:#D9534F,color:#8B0000
    classDef warn fill:#FEF3C7,stroke:#B45309,color:#78350F
```

| #     | Answer                                                        | Effect on this decision                                                              |
| ----- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| D2-1  | A record means the whole story folder, not only the JSON file | The report's Author row is in scope. Dropping the schema field alone does not answer EC6 |
| D2-2  | No consumer needs a project's records grouped by individual   | Grouping was the pseudonym's only advantage, so option D is disqualified              |
| D2-6  | The planned viewer is team level only                         | Individual views stay out, so no viewer need survives                                 |
| Frame | Identity belongs to this decision alone                       | Decision 1 may change the field slot, but not the policy                              |

## Requirements × Options Matrix

Rows are the criteria from `00 Frame.md` and the constraints Research added. Columns are the five options.
✅ satisfies · ⚠️ partially · ❌ does not satisfy

| Criterion                             | A keep                                                       | B remove                                      | C role                                         | **D pseudonym — disqualified**                 | E configuration switch                                  |
| ------------------------------------- | ------------------------------------------------------------ | --------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------- |
| EC6 a deliberate, configurable choice | ❌ documented, not configurable                              | ⚠️ settled and recorded, not configurable     | ⚠️ settled, not configurable                   | ⚠️ settled, not configurable                   | ✅ satisfies the wording literally                       |
| Minimises personal data               | ❌ a named individual by default                             | ✅ none written                               | ✅ none written                                | ❌ pseudonymous data is still personal data    | ⚠️ depends on the default                                |
| Covers the whole story folder         | n/a                                                          | ✅ when the report row goes too               | ✅ same                                        | ✅ same                                        | ✅ when the mode governs both                            |
| Serves a stated consumer need         | — none exists                                                | ✅ none to serve                              | ✅ none to serve                               | ❌ its need was ruled out                      | ✅ none to serve                                         |
| Sign-off attribution intact           | ✅                                                           | ✅                                            | ✅                                             | ✅                                             | ✅                                                       |
| No new surface                        | ✅                                                           | ✅                                            | ⚠️ needs a new field name or an in-record mode | ⚠️ same, plus handle assignment                | ❌ a config file, a launch question and a recorder read  |
| Dev and design lifecycles agree       | ❌ two positions, no decision behind either                  | ✅ dev converges on what design already does  | ⚠️ adds a field design does not have           | ⚠️ same                                        | ⚠️ one mode, but a new field in both                     |
| Per-person comparison stays hard      | ❌ a name sits beside rework and approval wait               | ✅                                            | ✅                                             | ❌ grouping is the whole objection             | ⚠️ depends on the default                                |
| Safe in a client engagement           | ❌ writes a named person into a client repository by default | ✅                                            | ✅                                             | ⚠️ re-identification is trivial in a small team | ⚠️ depends on the default                                |
| Resume signal preserved               | ⚠️ present but names the starter, not the holder             | ⚠️ git log answers it instead                 | ⚠️ same                                        | ✅                                             | ⚠️ depends on the mode                                   |

## Tradeoffs

| Option                   | Operational Excellence                         | Security                                           | Reliability                                                   | Performance Efficiency | Cost Optimization            | Sustainability | Integration Complexity              | Vendor Lock-in |
| ------------------------ | ---------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------- | ---------------------- | ---------------------------- | -------------- | ----------------------------------- | -------------- |
| A keep                   | ✅ nothing to run                              | ❌ personal data in committed files                | ✅ no failure mode                                            | ✅ no effect           | ✅ one string                | ✅ none        | ✅ nothing to build                 | ✅ none        |
| B remove                 | ✅ nothing to run                              | ✅ removes the data at source                      | ✅ the field is already optional                              | ✅ no effect           | ✅ smaller records           | ✅ none        | ✅ a removal plus a template edit   | ✅ none        |
| C role                   | ✅ nothing to run                              | ✅ no name written                                 | ✅ no failure mode                                            | ✅ no effect           | ✅ one token                 | ✅ none        | ⚠️ a new field and a vocabulary     | ✅ none        |
| D pseudonym              | ⚠️ handles must stay stable across machines    | ❌ still personal data, trivially re-identified here | ⚠️ collisions and departures                                  | ✅ no effect           | ⚠️ a mapping to protect      | ✅ none        | ❌ assignment, stability, collisions | ✅ none        |
| E configuration switch   | ⚠️ a mode chosen once drifts and nothing re-asks | ⚠️ safety rests entirely on the default            | ⚠️ the recorder now fails differently when config is missing  | ✅ no effect           | ⚠️ a file, a question and a field | ✅ none   | ❌ four new surfaces                | ✅ none        |

## Recommendation

**Option B: remove identity from the record, and remove the Author row from the report template in the same change.**

Why, referencing the matrix:

- Every stated consumer need for identity is gone. No grouping is required and the viewer is team level. Sign-off attribution runs through a separate mechanism this decision does not touch.
- The lifecycle already proves it works. Nine completed design records carry no identity field, and nothing depended on it.
- It is the only option that both removes the data and adds no surface. The role option writes a field that would read `developer` in almost every record, which is a constant rather than information.
- It makes the two lifecycles agree. Only a configured mode also does that, and it costs a configuration file, a launch question and a recorder read.
- It is the safest default for a client engagement, because nothing has to be configured correctly for the safe outcome to happen.

**One criterion is not met, and the recommendation asks to amend it.** EC6 asks that naming a person be a deliberate, configurable choice. Option B makes it deliberate and recorded, not configurable. A configuration surface whose only purpose is to re-enable something no consumer needs is cost without benefit. The recommendation is therefore to amend EC6 to read "a deliberate and recorded choice". If the developer prefers the literal wording, option E satisfies it. Its default then becomes the real decision.

Why the others lose:

- **A** meets no privacy criterion and disagrees with the design lifecycle for no recorded reason. It also writes a named person into a client repository by default.
- **C** writes a field with effectively one value. It still needs a new field name, so that no consumer reads a role token as a name.
- **D** is disqualified. Grouping was its only advantage, and no consumer needs it. Pseudonymous data remains personal data, and re-identification here takes one command.
- **E** is the correct answer to a question that is not being asked. With no consumer need, a switch only relocates the decision to its default.

**Falsifiable assumption.** The recommendation rests on no consumer needing per-person data. If a named consumer later requires it, the decision reopens, and the configuration switch becomes the option to revisit.

**Forward-only limit, stated plainly.** Fourteen committed records already carry a name, and the Frame forbids rewriting them. This decision changes what is written from here, and retracts nothing.

## Open Questions Before Implementation

| #   | Question                                                                                                      | Owner          |
| --- | ------------------------------------------------------------------------------------------------------------- | -------------- |
| 1   | Does the developer accept the EC6 amendment, or prefer the configuration option?                              | Developer      |
| 2   | Does the report template lose the Author row entirely, or keep a row naming a role?                           | Developer      |
| 3   | Is the field removed from the schema, or retained as always null for compatibility?                           | Implementation |
| 4   | Who is the controller of records in a client repository? Conditional, carried from Research.                  | Business       |
| 5   | Do any engagements sit in jurisdictions with employee-monitoring consultation requirements? Conditional, carried from Research. | Business       |

## Closing WAF Assessment

The closing WAF assessment covers all three recommendations and lives in `02 Evaluate - Field Scope and Cost Source.md`, because they form one change.
