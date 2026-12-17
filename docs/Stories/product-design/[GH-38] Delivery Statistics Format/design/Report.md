---
id: 6d1843cd
type: Design Report
title: GH-38 Delivery Statistics Format
description: Record the design of what the harness emits as delivery statistics, and the consent and coverage questions that come with it.
tags: [delivery statistics, stat.json, lifecycle metrics, schema, consent]
generated: { by: process:design-context, at: 2026-12-16T19:40:08Z }
updated: { by: process:design-solution, at: 2026-12-17T14:30:00Z }
---

# Design Report — GH-38 Delivery Statistics Format

## Context

| Field               | Value                                                                                                                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Track               | Product                                                                                                                                                                                                                                   |
| Source docs         | `docs/Harness/`                                                                                                                                                                                                                           |
| Dest docs           | `docs/Harness/10 Delivery Statistics/` _(proposed new subfolder)_                                                                                                                                                                         |
| Stories root        | `docs/Stories/product-design/`                                                                                                                                                                                                            |
| Subfolder           | `10 Delivery Statistics` _(proposed new subfolder — no existing section covers emitted delivery statistics)_                                                                                                                              |
| Architect agent     | `@product-architect`                                                                                                                                                                                                                      |
| Writer agent        | `@docs-writer`                                                                                                                                                                                                                            |
| Implementation note | The canonical recorder and schema live in this repo (`skills/implementation-harness/canonical/skills/{dev,design}/`), so `/dev` here is the expected next step; installed projects pick the change up through the shipped patch workflow. |
| Task tracking       | Claude Code native plan, mirrored in this report                                                                                                                                                                                          |

[GH-38](https://github.com/DataArt/artisyn-implementation-harness/issues/38) as filed proposes a container `apps/web-delivery-report` plus the statistics format it would read. The developer split that during Context Gathering: **this design covers only what the harness emits as delivery statistics.** The viewing application is separate work, and the developer settled its home at sign-off: a container in this repo (`apps/web-delivery-report`), run locally and reading `docs/Stories/` directly — the shape Log Hub and Implementation Harness E2E already use. Because producer and consumer share one repository, the format stays an internal file: it does not become a published cross-repository contract and carries no cross-repository compatibility guarantee. The viewer is its own Project-track ticket, raised at Completion.

The ticket's own framing is partly out of date: it states the format "does not exist yet". It does — `stat.json` schema v2, with a JSON Schema shipped in `canonical/`, and 23 populated files in this repo.

## State

```yaml
current_stage: review-gate
completed_stages: [context-gathering, ceremony, frame, research, evaluate, solution]
selected_artifacts: [architecture, design, efforts]
next_action: 'Review Gate: open the draft pull request and park for approval.'
context_fingerprint: GH-38|Product|10 Delivery Statistics|stat-json-v3-coverage-consent
```

## Evidence

| Source                                                                                                 | Read at stage     | Relevant decision or constraint                                                                                                                                                                                              | Reference/version   |
| ------------------------------------------------------------------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| GH-38 tracker record                                                                                   | context-gathering | Title `feat: web-delivery-report …`; labels `enhancement`, `idea`; no assignee, no comments, no linked issues; 9 acceptance criteria, all unticked                                                                           | Fetched 2026-12-16  |
| `canonical/skills/dev/templates/stat.schema.json`                                                      | context-gathering | The format exists: JSON Schema draft 2020-12, 18 top-level properties, 14 required. Any change is a schema revision, not a new definition                                                                                    | schema_version 2    |
| `canonical/skills/design/templates/stat.schema.json`                                                   | context-gathering | Design variant carries `design_revision` but **no `quality` block** — design findings are not inventoried anywhere                                                                                                           | schema_version 2    |
| `.claude/skills/dev/patterns/metrics.md`                                                               | context-gathering | Records are a self-report, not runtime telemetry: without `wait start` the developer's reply time is recorded as work. Unknown measurements stay null, never zero                                                            | —                   |
| `docs/Stories/**/stat.json` (23 files)                                                                 | context-gathering | Observed coverage: tokens 0/23 (`token_coverage: unavailable` everywhere); `ticket_created_at` 3/23, so lead time is null; `quality` 14/23, all dev, 0 design; `unclassified` 14.2% overall but 75%/58%/56% in three stories | Measured 2026-12-16 |
| `docs/Stories/**/stat.json` — `author` field                                                           | context-gathering | 14 of 23 files carry a named person alongside per-stage timing, committed to the repo. No consent decision was ever recorded                                                                                                 | Measured 2026-12-16 |
| `docs/Harness/01 Explore/02 Feature Comparison.md`                                                     | context-gathering | Positioning constraint: "useful engineering evidence, not measured ROI or human-productivity scoring"; "measure approval burden; do not advertise unattended delivery"                                                       | —                   |
| `docs/Harness/01 Explore/03 Artisyn Capability Audit.md`                                               | context-gathering | Stage/step timing and rework/first-pass already rated M, with the caveat that interpretation needs denominator and coverage                                                                                                  | —                   |
| `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Well Architected/Operational Excellence.md` | context-gathering | NFR-OE1–OE4 already state DORA targets; verification says "compute from run history, merged pull requests and incident issues". OE2, OE3, OE4 carry **no current evidence** — nothing computes them                          | NFR-OE1–OE6         |
| `docs/Target Architecture (HLD)/v1/Containers/Log Hub.md`                                              | context-gathering | Precedent for opt-in local telemetry: explicit disclosure, loopback only, local scope, nothing committed. Contrast: `stat.json` is committed into the project's own repo and never uploaded                                  | —                   |
| `docs/Harness/05 Principles/00 Overview.md`                                                            | context-gathering | "Reduce scaffolding over time" — every ticket should be faster than the last. This is the claim statistics would make falsifiable                                                                                            | —                   |

## Status

| Field  | Value                                                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ticket | GH-38                                                                                                                                                                               |
| Branch | `docs/gh-38-delivery-statistics-format`                                                                                                                                             |
| Status | 🔄 In Progress                                                                                                                                                                      |
| Phase  | 🎯 Context Gathering ✅ · 🚀 Ceremony ✅ · 📋 Frame ✅ · 🔍 Research ✅ · 🏗 Evaluate ✅ · 📦 Solution ✅ · 🔎 Review 🔄 · 💬 Address Feedback ⏳ · 📤 Publish ⏳ · 🏁 Completion ⏳ |

**Tracker state.** Ceremony could not transition GH-38. The authenticated GitHub token grants read-only access to issues, so adding `priority: medium`, `area: harness` and `design`, removing `idea`, and assigning the developer all failed with `Resource not accessible by personal access token`. The issue is still `enhancement` + `idea`, unassigned and open. The design proceeds on the branch regardless; the tracker does not reflect this work until the token gains `Issues: Read and write` and the transition is re-run.
---

## Stage Metrics

<!-- design-metrics:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 1h 39m 57s · Wait to date: 11h 48m 18s (closed 11h 22m 16s + current 26m 2s) · Unclassified: 53m 19s

| Stage                         | Started (UTC)            | Completed (UTC)          | Elapsed     | Work    | Wait       | Input tokens | Output tokens | Coverage | Attempts | Failed checks |
| ----------------------------- | ------------------------ | ------------------------ | ----------- | ------- | ---------- | ------------ | ------------- | -------- | -------- | ------------- |
| context-gathering (completed) | 2026-12-16T19:44:21.825Z | 2026-12-16T19:44:22.927Z | 1s          | 1s      | 0s         | unavailable  | unavailable   | partial  | 1        | 0             |
| ceremony (completed)          | 2026-12-16T19:44:23.546Z | 2026-12-16T19:52:56.588Z | 8m 33s      | 8m 33s  | 0s         | unavailable  | unavailable   | partial  | 1        | 0             |
| frame (completed)             | 2026-12-16T20:08:46.931Z | 2026-12-17T07:27:14.993Z | 11h 18m 28s | 12m 9s  | 11h 6m 19s | unavailable  | unavailable   | partial  | 1        | 0             |
| research (completed)          | 2026-12-17T07:28:07.314Z | 2026-12-17T07:52:15.892Z | 24m 9s      | 22m 9s  | 2m 0s      | unavailable  | unavailable   | partial  | 1        | 0             |
| evaluate (completed)          | 2026-12-17T08:26:42.588Z | 2026-12-17T08:58:42.309Z | 32m 0s      | 20m 12s | 11m 47s    | unavailable  | unavailable   | partial  | 1        | 0             |
| solution (waiting)            | 2026-12-17T09:00:50.861Z | unavailable              | unavailable | 36m 53s | 2m 10s     | unavailable  | unavailable   | partial  | 1        | 0             |
| review-gate (pending)         | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| address-feedback (pending)    | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| publish (pending)             | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |
| completion (pending)          | unavailable              | unavailable              | unavailable | 0s      | 0s         | unavailable  | unavailable   | partial  | 0        | 0             |

<!-- design-metrics:end -->

## Assumptions

_From Research OQ triage (2026-12-17), resolved at Evaluate Step 1b (2026-12-17). Fifteen of the twenty viability questions are answered: five from repository evidence, six from orchestrator proposals the developer accepted, four by the developer directly. The five still open are marked Conditional and carry into Solution as named risks._

| #     | Open question                                                                                 | V/E | Answer / status                                                                                                                                                                                                                                                                                                                    |
| ----- | --------------------------------------------------------------------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1-1  | Does cost mean token counts, or a currency amount?                                            | (V) | **Tokens, not money.** A currency amount needs price lists that age, and collides with the not-measured-ROI positioning.                                                                                                                                                                                                           |
| D1-2  | Must a project with no Log Hub and no Docker be able to produce a complete record?            | (V) | **Yes.** A field only this repository can populate makes the format two-tier. Disqualifies the Log Hub bridge.                                                                                                                                                                                                                     |
| D1-3  | Does any supported host expose per-session token usage to a dependency-free local script?     | (V) | **Yes for one host, measured 2026-12-17.** Claude Code writes per-turn input, output and cache token counts with a session id into its own local transcript, with no export to enable. Unknown for the other three hosts. The file sits outside the repository and holds conversation content, so a reader may take counters only. |
| D1-4  | Can a session be attributed to one ticket well enough for the existing non-overlap rule?      | (V) | **No.** One session often spans several tickets and one ticket spans many sessions, so cost must be attributed deliberately rather than derived.                                                                                                                                                                                   |
| D1-5  | What is a design finding: a WAF recommendation, a review-gate concern, or a feedback item?    | (V) | **WAF recommendations.** P1 to P3 are already severity-classified and produced on every design. The parseable output is the contract to define.                                                                                                                                                                                    |
| D1-6  | Is adding a canonical findings table to the design report template in scope?                  | (V) | **Conditional.** D2-1 already brings the report into scope for identity. Whether a parseable findings contract is also in scope gates the design-quality gap.                                                                                                                                                                      |
| D1-7  | Is the committed harness-version file present and current at record-write time everywhere?    | (V) | **Present.** The committed harness-version file reads 4.8.1 here. A partial launch elsewhere may still leave it absent, so the field stays nullable.                                                                                                                                                                               |
| D1-8  | Does closing the person gap belong to decision 1, or only whether the field slot changes?     | (V) | **No.** Identity is decision 2, confirmed at the Frame decisions sign-off. Decision 1 may change the field slot but not the policy.                                                                                                                                                                                                |
| D1-9  | Does widening an existing value set count as backward-readable under EC7?                     | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D1-10 | What inputs feed the fitness judgement beyond the unclassified share?                         | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D1-11 | Who sets the fitness threshold, and is it stored in the record or applied by the reader?      | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D1-12 | Is there a size budget per record, given every added field is permanent weight?               | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D1-13 | Must the viewer tolerate every record shape, or may it assume fields exist?                   | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D2-1  | Does a record in EC6 mean the JSON file, or the story folder?                                 | (V) | **The whole story folder.** The decision covers the report Author row as well as the record, so removing the field alone does not answer EC6.                                                                                                                                                                                      |
| D2-2  | Is grouping a project records by the same individual required by any named consumer?          | (V) | **No.** No consumer needs a project records grouped by individual. This removes the pseudonym option, since grouping was its only advantage.                                                                                                                                                                                       |
| D2-3  | If a configurable mode is chosen, what is the shipped default and who may change it?          | (V) | **Conditional.** Binds only if the configuration option wins. Its default is then the real decision.                                                                                                                                                                                                                               |
| D2-4  | Who is the controller of delivery records written into a client repository?                   | (V) | **Conditional.** Needs a position from the business. Keeping a name by default is the option most exposed to the answer.                                                                                                                                                                                                           |
| D2-5  | Do target engagements sit in jurisdictions where a named-by-default record is untenable?      | (V) | **Conditional.** Needs engagement facts. Can disqualify naming by default without changing the other options.                                                                                                                                                                                                                      |
| D2-6  | Does the planned viewer scope include per-contributor breakdowns?                             | (V) | **No, team level only.** Individual views stay out, matching the ticket own stated position.                                                                                                                                                                                                                                       |
| D2-7  | What is the stated position on the fourteen already-committed named records?                  | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D2-8  | Does a record need to represent more than one participant?                                    | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D2-9  | May the recorder read a project-owned config at init without breaking the runtime constraint? | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D2-10 | If a pseudonym is used, may a name-to-handle mapping exist at all, and where?                 | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D2-11 | Does role mean actor kind, or organisational role?                                            | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D2-12 | Does the identity choice interact with decision 3 through the new-field-name requirement?     | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D3-1  | Does no rewriting forbid any in-place rewrite, or only making old records unreadable?         | (V) | **The weaker reading.** EC7 is operative: existing records stay readable without a rewrite. An in-place migration is not forbidden outright.                                                                                                                                                                                       |
| D3-2  | Which consumers must a revision satisfy: this project only, or installed projects too?        | (V) | **This repository only.** The viewer is a container here reading local files, so the format is not a cross-repository contract.                                                                                                                                                                                                    |
| D3-3  | May the version gate become a supported set rather than strict equality?                      | (V) | **Yes.** The gate is this project own code and may accept a declared set of versions.                                                                                                                                                                                                                                              |
| D3-4  | Must schema_version remain an integer?                                                        | (V) | **Keep the integer.** Changing the type is itself a compatibility event; a two-part scheme would carry its minor in a separate field.                                                                                                                                                                                              |
| D3-5  | Must the format tolerate one project with providers on different harness versions?            | (V) | **Yes, and not hypothetical.** Three providers are installed here, all on schema 2. A partial patch apply breaks any option that drops the old write path.                                                                                                                                                                         |
| D3-6  | Does migrate with preserved originals admit a lossless automatic forward migration?           | (V) | **Conditional.** Binds only if the transitional window wins. Without an amendment that option must preserve originals and loses its advantage.                                                                                                                                                                                     |
| D3-7  | Are archived records in scope for any migration, or permanently out of bounds?                | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D3-8  | Who owns the close of a transitional window, and against what release?                        | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D3-9  | Does the harness-version stamp ship in the same revision as the field changes?                | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D3-10 | Must a downgrade be supported after a project adopts the revision?                            | (E) | Open                                                                                                                                                                                                                                                                                                                               |
| D3-11 | Can a locally diverged recorder be promoted back through patch harvest?                       | (E) | Open                                                                                                                                                                                                                                                                                                                               |

## Solution scope and concern scan

| Concern                      | Applicability and owning artifact                                                                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Boundaries and ownership     | Material. Architecture sets who owns the record shape, who owns the transcript the reader touches, and where the viewer's boundary begins.                                                                |
| User and business behavior   | Not applicable. No actor journey, no interface and no business rule changes.                                                                                                                              |
| Data and state               | Material. Design covers the added fields, their null semantics, the removal of the identity field and the permanence of committed records.                                                                |
| Interfaces and compatibility | Material. Design covers the additive rule, the untouched required list, and records written by providers on different harness versions.                                                                   |
| Security and privacy         | Material. Architecture carries the reader's counter-only contract, which closes the WAF P1. Design carries the removal of person identity from both the record and the report template.                   |
| Reliability and recovery     | Informational. No migration exists to fail, and the recorder already writes atomically under a lock.                                                                                                      |
| Performance and capacity     | Informational. Writes stay local. The transcript read is bounded and runs once per ticket.                                                                                                                |
| Operations and delivery      | Material. Architecture covers delivery through the patch workflow and the behaviour of a partial apply across three installed providers.                                                                  |
| Cost and licensing           | Informational. No new spend. Permanent record growth is carried as a WAF P2 on sampling granularity.                                                                                                      |
| Compliance and policy        | Resolved by removal. The controller and jurisdiction questions were conditional on keeping a name. With identity removed they no longer apply, and the design records that rather than leaving them open. |
| Evolution and migration      | Material. Architecture states the change is forward-only, and Design states how a reader tells an older writer from an unknown value.                                                                     |

Architecture, Design and Efforts are selected. Stack is omitted because the change introduces no technology, platform or dependency decision. The new reader is the same dependency-free Node the recorders already use, and it reads a file the host already writes. An empty artifact is not created.

Two material decisions were missing from the frame and the evaluation, and the developer settled both on 2026-12-17. This revision ships the producer contract and one reader, for the host whose transcript was measured. Cost is populated from the first run rather than deferred to a later revision. The Author row leaves the dev report template rather than being replaced by a role. No part of the story folder names a person.

---

## WAF Assessment

_Filled in during the Evaluate phase closing step and updated by any `patterns/waf-review.md` invocation._

### WAF — Evaluate — 2026-12-17

_Covers the three recommendations together, because they form one change. Close all five gaps with cost from host-reported usage and an availability-declared cost block. Remove person identity from the record and the report. Ship every new field as optional inside the current revision._

| Pillar                 | Rating | Headline                                                                                           |
| ---------------------- | ------ | -------------------------------------------------------------------------------------------------- |
| Operational Excellence | 🟡     | No operator step and no migration, but cost coverage rests on operator discipline                  |
| Security               | 🟡     | Identity leaves committed files; the cost reader touches a transcript holding conversation content |
| Reliability            | 🟢     | Additive-only, so no migration can fail and mixed provider versions are tolerated by construction  |
| Performance Efficiency | 🟢     | Writes stay local and atomic; the transcript read is bounded                                       |
| Cost Optimization      | 🟡     | Tokens rather than money, so no price list ages, but committed records grow permanently            |
| Sustainability         | 🟢     | No server, no container and no new compute                                                         |

**P1 items (resolve before implementation):**

- The cost reader needs a narrow, named contract against the host transcript. The contract allows counter fields only, with no conversation content and no local path written into the record. Without it the reader collides with NFR-12.

**P2 items:**

- Ship a check that reports coverage and fitness across a project's records, so empty cost data is visible rather than silent.
- State the sampling granularity before implementation. Records are committed; the median is 47 KB and the largest 298 KB.

Full elaboration: `design/02 Evaluate - Field Scope and Cost Source.md`

### WAF — Solution — 2026-12-17

_Assessed against `solution/Architecture.md` and the three `solution/Design - *.md` files. The Evaluate P1 on the cost reader is closed by decisions 10, 10a and 19._

| Pillar                 | Rating | Headline                                                                                                                                                                           |
| ---------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operational Excellence | 🟡     | No migration and no operator step for rollout, but cost attribution and lifecycle disjointness both rest on an operator acting correctly                                           |
| Security               | 🟡     | Identity leaves the record and the report, and the reader is out of process with a one-way derived session identifier, but three provider installs of four can carry no deny entry |
| Reliability            | 🟢     | Additive-only with root placement, so no migration can fail and a metrics rebuild cannot delete a new block                                                                        |
| Performance Efficiency | 🟢     | Local atomic writes and one bounded transcript read per ticket                                                                                                                     |
| Cost Optimization      | 🟡     | Token counters rather than money, but committed records grow permanently and reruns are bounded only by replay deduplication                                                       |
| Sustainability         | 🟢     | No server, no container and no new compute                                                                                                                                         |

**P1 items: none.** The Evaluate P1 is closed. Decision 10 makes the reader out of process and the sole opener of the transcript. Decision 10a demotes the deny entry to optional hardening. Decision 19 forbids writing the host's raw session identifier.

**P2 items:**

- The disjointness obligation in decision 21 has no detection. A check should flag the same host session imported into two records.
- The reader's no-leak test must run against a fixture transcript holding content that would be obviously wrong to leak. That keeps the assertion meaningful rather than vacuous.
- Sample count per ticket across reruns is bounded only by replay deduplication. Decision 17 names the exposure without closing it.

### Design quality gate — Solution — 2026-12-17

**Result: pass, with one recorded limitation.**

| Check                                                               | Result                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framed requirements mapped to a decision or a not-applicable record | Pass. Every criterion from the Frame resolves to a decision in the register, and EC6 carries its approved amendment.                                                                                                                                                        |
| Material concerns from the preliminary scan addressed               | Pass. All six material concerns own an artifact, and the two compliance concerns are recorded as resolved by removal.                                                                                                                                                       |
| Solution artifacts hold decisions and interfaces, not rationale     | Pass. Rationale and rejected options stay in the three Evaluate documents.                                                                                                                                                                                                  |
| Architecture is the canonical end-to-end record                     | Pass after three passes. Two architecture reviews raised findings that added seven decisions and withdrew one.                                                                                                                                                              |
| Mermaid rendering                                                   | **Limitation recorded.** The repository's Mermaid CLI cannot run because puppeteer is absent. A structural inspection of all 28 blocks found no issue: every block declares a known diagram type, brackets and quotes balance, and every referenced style class is defined. |
| Relative links resolve                                              | Pass. All 12 relative links in the design and solution artifacts resolve from their own locations.                                                                                                                                                                          |
| Result recorded before the review gate                              | Pass. This block.                                                                                                                                                                                                                                                           |

---

## Gate

- Approver: —
- Draft MR: —
- Approved: —
- Decline reason: —

---

## Efforts

| Date       | Phase    | Notes                                                                                                                                                                                                                                                        |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-17 | Evaluate | Recommended additive optional fields, host-reported cost with declared availability, and no person identity; WAF 3 green and 3 amber; 1 P1 and 2 P2                                                                                                          |
| 2026-12-17 | Solution | Architecture, three Design companions and Efforts written; Stack omitted with reason; architecture review ran twice and a third pass closed its findings; WAF pass with no P1 and three P2; quality gate pass with the Mermaid rendering limitation recorded |
| 2026-12-17 | Research | @product-architect returned 15 options across 3 decisions; 36 open questions classified, 20 viability and 16 evaluation-input; developer confirmed the sets complete                                                                                         |
| 2026-12-17 | Frame    | 4 known requirements, 4 proposed requirements accepted; 3 decisions confirmed                                                                                                                                                                                |

---

## Implementation Tickets

_Filled in during Completion after implementation tickets are created._

| Ticket | Summary | Tracker |
| ------ | ------- | ------- |
