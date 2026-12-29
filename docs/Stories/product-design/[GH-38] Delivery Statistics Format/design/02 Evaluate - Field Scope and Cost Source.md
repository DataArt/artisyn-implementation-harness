---
id: 3e31e7ad
type: Design Evaluation
title: 'GH-38: Delivery Statistics Format — Evaluate: Decision 1, field scope and cost source'
description: Requirements-by-options evaluation of field scope and cost source, with the closing WAF assessment for the whole design
tags: [design evaluation, delivery statistics, cost source, host-reported usage, waf]
generated: { by: process:design-evaluate, at: 2026-12-17T08:41:04Z }
updated: { by: process:design-evaluate, at: 2026-12-17T08:41:04Z }
---

# GH-38: Delivery Statistics Format — Evaluate: Decision 1, field scope and cost source

_Produced by the 🏗 Evaluate phase. This is the judgment artifact. Options come from `design/01 Research - Field Scope and Cost Source.md`._

## Step 1b outcome

Fifteen of the twenty viability questions are resolved, and five stay conditional. Two findings reshape this decision.

- **Token usage is readable locally, with no export to enable.** Claude Code writes per-turn input, output and cache counters into its own transcript file, measured on 2026-12-17. Each entry carries a session id. That is one host of four, and the other three are unknown. The file sits outside the repository and holds conversation content, so a reader may take counters only.
- **A project without Docker must still produce a complete record.** That answer disqualifies the Log Hub bridge. The bridge needs a container that ships through no harness channel.

```mermaid
flowchart LR
    F1["Finding 1<br/>host transcript carries<br/>per-session counters<br/>no export to enable"]:::finding
    F2["Finding 2<br/>a project without Docker<br/>must still produce<br/>a complete record"]:::finding
    A["A<br/>interpretation floor"]:::option
    B["B<br/>measurement core"]:::option
    C["C<br/>host-reported usage"]:::option
    D["D<br/>Log Hub bridge"]:::dead
    E["E<br/>core plus declared extensions"]:::option
    R["Recommended<br/>C amended with<br/>availability and reason<br/>every new field optional"]:::pick
    F1 -->|"cost becomes closeable"| C
    F1 -->|"weakens declaring cost out"| B
    F2 -->|"disqualifies"| D
    A -.->|"closes too little"| R
    B -.->|"fallback if the trial fails"| R
    C -->|"basis"| R
    E -->|"availability and reason borrowed"| R
    classDef finding fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef option fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef dead fill:#FFF0F0,stroke:#D9534F,color:#8B0000
    classDef pick fill:#047857,stroke:#064E3B,color:#fff
```

## Requirements × Options Matrix

Rows are the criteria from `design/00 Frame.md`. Columns are the options from `design/01 Research - Field Scope and Cost Source.md`.
✅ satisfies · ⚠️ partially, see the note · ❌ does not satisfy

Option D keeps its cells, so the reasoning behind the disqualification stays visible. EC6 is absent, because identity is decision 2.

| Criterion                                   | A interpretation floor | B measurement core                                              | C host-reported usage                                      | D Log Hub bridge **(disqualified)**                       | E core plus declared extensions                           |
| ------------------------------------------- | ---------------------- | --------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| EC1 revision defined and emitted            | ✅                     | ✅                                                              | ✅                                                          | ✅                                                          | ✅                                                          |
| EC2 formula, sources, denominator, caveats  | ✅                     | ✅                                                              | ⚠️ cost caveats rest on a producer proven for one host only | ⚠️ same, plus bridge provenance                             | ✅ availability and reason make the caveat machine-readable |
| EC3 unknown stays null                      | ✅                     | ✅                                                              | ✅                                                          | ✅                                                          | ✅ strongest: separates three kinds of absent               |
| EC4 no credentials, no raw output           | ✅                     | ✅                                                              | ⚠️ a provenance string could name a local path              | ❌ reads a store holding transcripts and command output     | ✅                                                          |
| EC5 fitness to aggregate                    | ✅                     | ✅                                                              | ✅                                                          | ✅                                                          | ✅                                                          |
| EC7 backward-readable, no rewrite           | ✅                     | ⚠️ tightening a value set narrows against three populated records | ⚠️ widening coverage fails validation against the shipped schema | ⚠️ same                                                 | ⚠️ availability overlaps the existing coverage vocabulary   |
| EC8 harness version carried                 | ✅                     | ✅                                                              | ✅                                                          | ✅                                                          | ✅                                                          |
| Cost becomes measurable                     | ❌ not carried         | ❌ declared out                                                 | ⚠️ one host measured, attribution manual                    | ⚠️ needs Docker and a container that does not ship          | ⚠️ declared; measured only with a producer                  |
| Lead time becomes measurable                | ❌                     | ✅                                                              | ✅                                                          | ✅                                                          | ⚠️ declared; measured only when captured                    |
| Design quality gap closed                   | ❌                     | ⚠️ needs a parseable WAF findings contract                      | ⚠️ same                                                     | ⚠️ same                                                     | ⚠️ ships undecided behind availability                      |
| No new dependency                           | ✅                     | ✅                                                              | ✅ reads a local file                                       | ❌ Docker, a container, and paths the session is denied     | ✅                                                          |
| Tolerates mixed provider versions           | ✅                     | ✅                                                              | ✅                                                          | ❌                                                          | ✅                                                          |
| Positioning respected                       | ✅                     | ✅                                                              | ✅ tokens only                                              | ⚠️ the store may hold a currency amount                     | ✅                                                          |
| Permanent record weight                     | ✅ smallest            | ⚠️ moderate                                                     | ⚠️ samples accumulate                                       | ⚠️ same                                                     | ❌ four blocks on every record                              |

## Tradeoffs

Each cell carries a rating and the one-line reason behind it.

| Dimension              | A interpretation floor   | B measurement core                     | C host-reported usage                           | D Log Hub bridge **(disqualified)**                     | E core plus declared extensions                      |
| ---------------------- | ------------------------ | -------------------------------------- | ----------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------- |
| Operational Excellence | ✅ nothing to operate    | ✅ no operator step                    | ⚠️ cost coverage depends on operator discipline | ❌ Docker in the loop                                    | ⚠️ availability can rest unattended forever           |
| Security               | ✅ nothing new read      | ✅ nothing new read                    | ⚠️ reads a file outside the repository          | ❌ reads a transcript store into a committed file        | ✅ nothing new read by itself                         |
| Reliability            | ✅ no new failure mode   | ✅ additive only                       | ✅ no migration to fail                         | ⚠️ depends on a pinned release                           | ✅ additive only                                      |
| Performance Efficiency | ✅ no change             | ✅ no change                           | ✅ bounded local read                           | ✅ local                                                 | ✅ no change                                          |
| Cost Optimization      | ✅ smallest growth       | ⚠️ moderate growth                     | ⚠️ samples accumulate                           | ⚠️ samples accumulate                                    | ❌ four blocks on every record                        |
| Sustainability         | ✅ no new compute        | ✅ no new compute                      | ✅ no new compute                               | ❌ runs a server and a database                          | ✅ no new compute                                     |
| Integration Complexity | ✅ two concepts          | ⚠️ needs a design findings contract    | ⚠️ a producer contract plus a reader            | ❌ a container plus Docker                               | ⚠️ a new vocabulary to reconcile with coverage        |
| Vendor Lock-in         | ✅ none                  | ✅ none                                | ⚠️ the only proven producer is one host         | ❌ bound to one container that does not ship             | ✅ none                                               |

## Recommendation

**Recommended option: Option C, amended.** Close all five gaps, and take cost from host-reported usage through a producer contract. Carry the cost block with the availability-and-reason shape borrowed from option E. Every new field is optional and nullable.

```mermaid
flowchart TB
    subgraph CORE["Record core, unchanged"]
        K[("stages · intervals · checks")]:::keep
    end
    subgraph ADD["Added fields, each optional and nullable"]
        FIT["recording fitness<br/>basis · unclassified ratio<br/>fitness · threshold"]:::add
        LT["lead time<br/>creation time · source · basis"]:::add
        DQ["design quality<br/>inventory · source kind"]:::add
        PROV["writer harness version"]:::add
        COST["cost block<br/>availability + reason<br/>samples · provenance<br/>attribution · model"]:::add
    end
    HOST["Host transcript<br/>outside the repository<br/>holds conversation content"]:::external
    PROD["Producer contract<br/>counter fields only<br/>no content, no local path"]:::gov
    NONE["No producer configured<br/>availability states why"]:::neutral
    K --> ADD
    HOST --> PROD --> COST
    NONE --> COST
    classDef keep fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef add fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef gov fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef neutral fill:#FFF9E6,stroke:#D4A017,color:#5C4400
    style CORE fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    style ADD fill:#EAF3FC,stroke:#2C5F8A,color:#2C5F8A
```

### Why this option

- It is the only surviving option that closes the cost gap. That gap is now closeable. A producer exists, and it needs neither Docker nor a container that never ships.
- It closes lead time. The Frame's timing argument rests on that gap, and NFR-OE2 needs it.
- Borrowing availability and reason for the cost block repairs the weakest cell in option C. Without it, an empty sample set is ambiguous. It could mean no producer, a producer that yielded nothing, or a project that disabled the block. That ambiguity is what left the current unavailable state reading as a defect.
- Keeping every new field optional is not a detail. Decision 3's recommendation is additive-only inside the current revision. That shape holds only if no field becomes required. This is a binding cross-decision constraint.

### Why the others lose

- **Option A** closes too little. Lead time and design quality stay open, and a second revision follows soon.
- **Option B** declares cost out. That was defensible before the measurement, and it is not after it.
- **Option D** is disqualified. It needs Docker and a container that reaches no installed project. It would also read a store of transcripts and command output into a committed file.
- **Option E** as a whole is heavier than the evidence supports. Four declared blocks on every record is permanent weight for gaps that are already closeable. Its availability idea is worth taking, and its full shape is not.

### Falsifiable assumption

The recommendation rests on two beliefs. The host transcript is readable by a dependency-free script. Manual ticket attribution is workable. If the first trial shows either is false, option C degrades to option B. Cost is then declared out, with the reason recorded.

## Open questions before implementation

| #   | Question                                                                                                        | Owner          |
| --- | ----------------------------------------------------------------------------------------------------------------- | -------------- |
| 1   | Is a parseable WAF findings contract in scope, given the design finding is now defined as a WAF recommendation? | Developer      |
| 2   | Do the other three hosts expose per-session usage locally?                                                      | Implementation |
| 3   | What sampling granularity keeps record growth acceptable: per ticket, per stage or per session?                 | Implementation |
| 4   | How does the reader prove it took counters only, with no path and no content?                                   | Implementation |
| 5   | How do availability and the existing coverage fields reconcile into one vocabulary?                             | Implementation |

## Closing WAF assessment

This assessment covers all three decisions together, because their recommendations form one change, and the single P1 lives here.

| Pillar                 | Rating | Strengths                                                                                                                       | Gaps                                                                                                                      | Recommendations                                                                                                                       |
| ---------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Operational Excellence | 🟡     | No operator step, no migration, no frozen window. Records become self-describing, so aggregation can exclude unfit data.        | Cost coverage depends on operator discipline, the same failure mode that left usage empty in every record so far.          | P2: ship a check that reports coverage and fitness across a project's records.                                                        |
| Security               | 🟡     | Removing identity takes personal data out of committed files. Cost reading takes counters only. No credentials anywhere.        | The host transcript sits outside the repository and holds full conversation content.                                      | **P1: the cost reader needs a narrow, named contract — counter fields only, no content, and no local path written into the record.** |
| Reliability            | 🟢     | Additive-only means no migration can fail and no record is rewritten. Mixed provider versions are tolerated by construction.    | None material.                                                                                                            | —                                                                                                                                     |
| Performance Efficiency | 🟢     | Writes stay local and atomic.                                                                                                   | Reading a large transcript per sample costs time, bounded.                                                                | P3: cap the read.                                                                                                                     |
| Cost Optimization      | 🟡     | Tokens recorded rather than money, so no price list ages. No infrastructure.                                                    | Records are committed and grow permanently. The median record is already 47 KB and the largest 298 KB.                    | P2: state the sampling granularity before implementation.                                                                             |
| Sustainability         | 🟢     | No server, no container, no new compute.                                                                                        | Permanent repository growth, as above.                                                                                    | —                                                                                                                                     |

Three green, three amber, no red. One P1, two P2 and one P3.
