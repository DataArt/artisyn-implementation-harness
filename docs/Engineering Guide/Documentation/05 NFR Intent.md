---
id: afdcc32a
type: Guide
title: NFR Intent
description: Shared contract for NFR concern docs — the three concern groups, the package-only interfaces, required coverage, sourced defaults and acceptance evidence
tags:
  [
    NFR intent,
    NFR interface,
    non-functional concerns,
    Well Architected,
    Web,
    Deployment,
    acceptance evidence,
  ]
generated: { by: process:okf-migration, at: 2026-09-14T23:13:59Z }
updated: { by: artisyn-harness/4.8, at: 2026-12-08T01:11:01Z }
---

# NFR Intent

An NFR concern document states the approved non-functional requirements for one
concern. It also states the constraints that apply and how acceptance is shown.
Concerns come in three groups. Each concern is defined upfront by its own interface.
The interface says what the concern document must answer and proposes sourced
default targets. This page is the contract every concern document shares.

## Concern groups

| Group            | Concerns                                                                                                 | Written when                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Well Architected | Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability | Every project, whether it runs in the cloud or on-prem        |
| Web              | Accessibility, Performance, Agent Readiness, Design System                                               | A web front end is detected and the team confirms the group   |
| Deployment       | Environment and Secrets, Pipeline Security                                                               | Proposed for every project, written when the team confirms it |

Each concern document lives at `Non-Functional Concerns/<Group>/<Concern>.md` under
the active HLD version. A links-only `Non-Functional Concerns/index.md` lists them.
`02 Structure.md` shows the full layout.

The Well Architected pillars are not tied to a cloud host. An on-prem system has the
same reliability, security and cost questions. Only the vocabulary and the reference
links change with the framework (see Framework vocabulary below).

## Interfaces

The interfaces ship in the harness package at
`package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/<Group>/`, the same layout
as the project's concern docs. They are never installed. Launch and patch apply read them
and write populated concern docs into the active HLD version.

An interface is not a template. It fixes what the concern document must answer, not
its headings or length. Every interface has the same six sections:

- **Purpose:** what the concern covers.
- **Must answer:** the questions the concern document answers.
- **Applies when:** the signals that make the concern relevant.
- **Default targets:** proposed targets, each with a unit, conditions and a linked source.
- **Verification:** how each target is shown to be met.
- **Tradeoffs:** what a team gives up when it tightens or relaxes a target.

| Group            | Interface                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Well Architected | `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Well Architected/Operational Excellence.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Well Architected/Security.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Well Architected/Reliability.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Well Architected/Performance Efficiency.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Well Architected/Cost Optimization.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Well Architected/Sustainability.md` |
| Web              | `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Web/Accessibility.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Web/Performance.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Web/Agent Readiness.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Web/Design System.md`                                                                                                                                                                                                                                                                                                   |
| Deployment       | `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Deployment/Environment and Secrets.md` · `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/Deployment/Pipeline Security.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Required semantic coverage

| Key            | Required content                                                       |
| -------------- | ---------------------------------------------------------------------- |
| `scope`        | Systems, actors, environments and critical flows the concern governs   |
| `requirements` | Approved outcomes, targets and their measurement conditions            |
| `constraints`  | Confirmed operational, technical, policy and resource boundaries       |
| `verification` | Acceptance method, evidence and pass criteria for each requirement     |
| `flows`        | Critical ordered processes needed to interpret or satisfy requirements |

Headings may vary. Record justified non-applicability in the verification record.
Do not invent requirements or processes just to fill a section.

## Requirement statements

For each requirement, state its subject and the required outcome. For a quantitative
requirement, give the approved target, unit, measurement window and operating
conditions. For a qualitative requirement, give clear pass criteria that someone can
observe. Link the approval or requirement evidence. Keep required behavior apart from
current implementation.

A measurement is not a target by itself. A configured limit is not an approved
requirement, and it does not prove compliance. Label current evidence as evidence.
State acceptance only when the conditions and criteria have been verified.

Implementation choices are context, not required outcomes. A framework, a rendering
technique or the absence of a database does not replace a target. Every essential
NFR needs a target and an acceptance method.

Unknown targets, open decisions and missing approval belong in the launch, design or
review record. This follows the certainty principle in `01 Principles.md`. Missing
essentials keep the document's readiness unresolved in that record. Missing test
results block a compliance claim. They do not block documenting an approved
requirement and its verification method. Never hide an incomplete essential by
leaving it out.

## Defaults

- Reuse existing approved targets first.
- Otherwise, take the interface's default targets. These defaults are proposals with
  sources, not decisions.
- Show each proposal with its source, unit and conditions. The team confirms or edits
  it before the concern document is published.
- A target the team has not confirmed stays in the run or design record, not in the
  concern document.
- Never present proposed levels as settled decisions.
- A benchmark is a starting point, not project approval. A platform SLA is not the
  application SLO.
- Never name a cloud region in a target. Regions are deployment configuration.

## Critical flows and acceptance evidence

Document ordered flows where the sequence matters to a requirement. Examples are
recovery, access control and deployment. State the trigger, the actors, the ordered
steps, the data and trust boundaries, the outcome and the failure path. Use a
colored sequence or flow diagram only when it makes the process clearer.

Map each requirement to its verification method. That can be a test, a measurement,
a configuration inspection or an exercise. Name the evidence source and the
conditions under which it supports a pass. Give each requirement a stable identifier
that traces it to its target, conditions, method and pass criteria.

A quantitative method names the metric, the aggregation or percentile, the workload,
the relevant device, network or environment conditions and the evaluation window. A
qualitative control names the inspection or exercise and the result to observe. A
configuration inspection proves only what it checks. A design technique cannot prove
an outcome such as latency.

Keep pending runs and missing acceptance evidence in the external record. Record
confirmed decisions as statements, with rationale only when a decision source
supports it. Never claim a test or exercise happened without its results. Keep
document readiness apart from proven system compliance.

## Framework vocabulary

Launch question Q11 picks the vocabulary for the Well Architected group: AWS, Azure,
GCP or generic. It sets pillar names and reference links. It never removes the group
or a pillar. "None" means the generic six names used on this page. File names always
use the generic names, such as `Well Architected/Reliability.md`. The framework's
names appear only in titles and text.

Azure lists five pillars of its own. Its sustainability workload guidance supplies
the sixth. GCP calls Performance Efficiency "performance optimization".

Reference links:
[AWS pillars](https://docs.aws.amazon.com/wellarchitected/latest/framework/the-pillars-of-the-framework.html),
[Azure pillars](https://learn.microsoft.com/en-us/azure/well-architected/pillars),
[Azure sustainability workloads](https://learn.microsoft.com/en-us/azure/well-architected/sustainability/sustainability-get-started)
and [Google Cloud Well-Architected Framework](https://cloud.google.com/architecture/framework).
These guide requirement discovery. Project approval sets the actual obligations.

## See also

- `03 HLD Intent.md`: confirmed container architecture.
- `04 LLD Intent.md`: implemented behavior and evidence.
- `02 Structure.md`: document placement.
- `01 Principles.md`: presentation and diagram conventions.
