---
id: f3714908
type: Product Concept
title: Evolve Lifecycle
description: Describe how the evolve lifecycle improves harness skills, agents, and conventions from observed friction
tags: [evolve lifecycle, reflect, triage, draft, validate, adopt]
generated: { by: process:okf-migration, at: 2026-09-14T23:13:59Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Evolve Lifecycle

Evolve improves the harness from observed friction, successful practice or a concrete
improvement request. It covers skills, agents, workflows, conventions and supporting
scripts. Design decides what to build; Dev delivers it; Evolve improves how work is guided.

## Flow

```mermaid
flowchart TD
    OBS["Observed friction or successful practice"]:::input
    REF["Reflect: capture evidence"]:::stage
    QUEUE["Saved reflection: capture ends here"]:::artifact
    TRI["Triage: assess evidence, scope and owner"]:::stage
    ACTION{"Choose action"}:::gate
    DEFER["Defer: record missing evidence<br/>and reconsideration condition"]:::artifact
    ARC["Archive: record no-action reason"]:::artifact
    REQ["Concrete improvement request"]:::input
    DRAFT["Within Triage: prepare proposed changes<br/>and acceptance criteria"]:::stage
    CAND["Inactive draft candidate<br/>Report, content and validation plan"]:::artifact
    VAL["Validate: structure, references and conflicts<br/>Intended use, non-trigger and regression checks"]:::stage
    RESULT{"Validation verdict"}:::gate
    BLOCK["Record blocker and next action"]:::artifact
    ACCEPT{"Candidate accepted?"}:::gate
    ADOPT["Adopt: integrate locally<br/>Verify content, callers and discovery"]:::stage
    LOCAL["Active local improvement<br/>Verified adoption recorded"]:::artifact

    OBS --> REF --> QUEUE
    QUEUE -. "When triage is requested" .-> TRI
    TRI --> ACTION
    ACTION -->|"Update / create / merge / retire"| DRAFT
    ACTION -->|"Defer"| DEFER
    ACTION -->|"Archive"| ARC
    DEFER -. "Reconsideration requested with new evidence" .-> TRI
    REQ --> TRI
    DRAFT --> CAND
    CAND -. "Validation requested" .-> VAL
    VAL --> RESULT
    RESULT -->|"Fail: revise"| DRAFT
    RESULT -->|"Blocked"| BLOCK
    BLOCK -. "Required evidence becomes available" .-> VAL
    RESULT -. "Pass: adoption requested" .-> ACCEPT
    ACCEPT -->|"Changes requested"| DRAFT
    ACCEPT -->|"Accepted or already authorized"| ADOPT
    ADOPT --> LOCAL

    classDef input fill:#334155,stroke:#1e293b,color:#fff
    classDef stage fill:#1d4ed8,stroke:#1e3a8a,color:#fff
    classDef artifact fill:#047857,stroke:#064e3b,color:#fff
    classDef gate fill:#92400e,stroke:#78350f,color:#fff
```

::: details Text version

Solid arrows are the direct flow. Dashed arrows wait for a later request or new evidence.

1. Observed friction or successful practice → Reflect captures evidence → a saved reflection. Capture ends here.
2. When triage is requested (dashed), Triage assesses evidence, scope and owner. A concrete improvement request also enters Triage directly.
3. Triage chooses an action:
   - Update, create, merge or retire: go to step 4.
   - Defer: record the missing evidence and the reconsideration condition. A reconsideration request with new evidence returns to Triage (dashed).
   - Archive: record the no-action reason.
4. Within Triage, prepare the proposed changes and acceptance criteria. This yields an inactive draft candidate: report, content and validation plan.
5. When validation is requested (dashed), Validate checks structure, references and conflicts, plus intended use, non-trigger and regression checks.
6. The validation verdict:
   - Fail: revise the draft (back to step 4).
   - Blocked: record the blocker and next action. When the required evidence becomes available, Validate runs again (dashed).
   - Pass: when adoption is requested (dashed), ask whether the candidate is accepted.
7. Candidate accepted?
   - Changes requested: back to step 4.
   - Accepted or already authorized: Adopt integrates locally and verifies content, callers and discovery. The result is an active local improvement with its adoption recorded.

:::

Solid arrows show the full improvement flow. Dashed arrows require a later request
or a change in circumstances; reflection capture and local adoption do not trigger
the next lifecycle automatically.

| Command          | Outcome                                                               |
| ---------------- | --------------------------------------------------------------------- |
| /evolve reflect  | Save an attributed observation and stop                               |
| /evolve triage   | Scope improvements and write inactive drafts, or archive observations |
| /evolve validate | Record intended-use, non-trigger and regression evidence              |
| /evolve adopt    | Integrate the accepted candidate and verify callers and discovery     |

Concrete improvement requests enter Triage, which checks ownership and duplication
and prepares drafts internally. Draft is not a command. Triage stops with inactive
candidates by default; validation and publishing through Adopt are requested later.
Native tasks track the current invocation. There is no session-continuation protocol.

## Stage responsibilities

### Reflect — capture experience

Record what happened, what helped or caused friction, the impact, and supporting
task evidence or user attribution. Distinguish observations from suggested fixes;
do not infer that an isolated experience is a universal rule. The stage ends with
a saved observation awaiting triage. It does not change the active harness.

### Triage — decide and prepare

Review saved observations or a direct request, identify the underlying concern and
scope, and inspect the existing owner and affected callers. Choose an action:

| Action  | Candidate or decision                                                              |
| ------- | ---------------------------------------------------------------------------------- |
| Update  | Revise the existing owner of the concern                                           |
| Create  | Add a skill, agent, convention or supporting script where no suitable owner exists |
| Merge   | Consolidate overlapping guidance and identify superseded content and callers       |
| Retire  | Propose removal with caller handling and rollback information                      |
| Defer   | Preserve the observation with missing evidence and a reconsideration condition     |
| Archive | Record why no harness change is warranted                                          |

For actionable items, prepare reviewable draft content, destination mappings and
acceptance criteria. Draft is a candidate state and an internal Triage activity,
not an executable command. An update or retirement is also a draft proposal; a
candidate does not have to be a new skill. Triage ends with inactive candidates or
recorded defer/archive decisions, without automatically validating or publishing.

### Validate — establish evidence

Check candidate structure, discovery metadata, references and instruction conflicts.
Exercise intended behavior, inappropriate triggers and affected existing callers,
using checks appropriate to the artifact type. Record inputs, expected and actual
outcomes, methods and limitations against the exact patch hashes.

The verdict is pass, fail (needs revision), or blocked. Revisions return to the
internal drafting activity and invalidate affected checks. A blocked result records
what is needed to proceed. A pass makes the candidate eligible for adoption; it
does not publish it. Evidence, rather than elapsed time, determines readiness.

### Adopt — publish and integrate locally

Verify that the candidate is accepted, its validation still applies, and the active
destination has not changed since drafting. Publish the recorded changes, update
callers, discovery entries and lifecycle documentation, and retire superseded
content only where specified. Verify the installed content and its integration.

The stage ends with an active local improvement and its adoption evidence.
Failed integration is recorded as incomplete, with recovery details.

## Artifacts and ownership

Observations live in the configured provider's reflections directory. Candidates
live under its evolve/{id}/ directory: Report.md, candidate/ and Validation.md.
The candidate/ folder holds one patch per affected file, at its path plus `.patch`.
These patches are the only stored copy of the change. Validate and Adopt apply them as one stream,
and `git apply -R` rolls them back. Report.md owns state, provenance and path
mappings. It also holds baseline and patch hashes, prerequisites, acceptance and the
next action. Validation is based on demonstrated behavior, never a week-long waiting rule.

Adopt activates skills in name/SKILL.md layout, updates relevant callers and the
provider-selected root instruction file, and verifies installed content. Legacy
reflections and drafts remain readable; replacement of old commands occurs during
authorized deployment, not by deleting user history.

Evolve ends when local adoption and integration are verified.
