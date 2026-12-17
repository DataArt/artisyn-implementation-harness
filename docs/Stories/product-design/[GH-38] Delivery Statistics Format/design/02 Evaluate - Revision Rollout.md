---
id: e7d66877
type: Design Evaluation
title: 'GH-38: Delivery Statistics Format — Evaluate: Decision 3, Revision rollout'
description: Evaluation that picks additive-only optional fields inside the current revision, with the harness-version stamp shipping in the same change
tags: [design evaluation, delivery statistics, stat.json, schema revision, rollout]
generated: { by: process:design-evaluate, at: 2026-12-17T08:45:00Z }
updated: { by: process:design-evaluate, at: 2026-12-17T08:45:00Z }
---

# GH-38: Delivery Statistics Format — Evaluate: Decision 3, Revision rollout

_Produced by the 🏗 Evaluate phase. Options come from [01 Research - Revision Rollout.md](<01 Research - Revision Rollout.md>). Criteria come from [00 Frame.md](<00 Frame.md>)._

**Recommendation:** Option B. Every new field is optional and nullable inside the current revision. No migration and no version bump. The harness-version stamp ships in the same change.

## What the Step 1b answers changed

Five answers reshape this decision. [Report.md](Report.md) records them as D3-1 to D3-5.

| #    | Answer                                                                                                            | Effect on the option set                                                           |
| ---- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| D3-1 | The no-rewrite constraint takes its weaker reading. EC7 is operative: existing records stay readable, no rewrite. | An in-place migration is not forbidden outright, so option A stays in the matrix.  |
| D3-2 | The consumer is this repository only. The viewer is a container here, reading local files.                        | The format is not a cross-repository contract, so version discrimination buys less. |
| D3-3 | The recorder's version gate may become a declared set rather than strict equality.                                | C and D become implementable. The gate is this project's own code.                 |
| D3-4 | The version field keeps its integer type.                                                                         | Changing the type is itself a compatibility event. D needs a separate minor field. |
| D3-5 | The format must tolerate one project whose providers sit on different harness versions.                           | Decisive. A and C both produce a mid-story write refusal.                          |

**D3-5 decides the outcome, and it is measured rather than hypothetical.** Three providers are installed in this repository, all on schema 2. `patch apply` is provider-scoped, so a partial apply leaves those copies on different versions. Any option that drops the old write path then fails mid-story.

```mermaid
flowchart LR
    APPLY["patch apply<br/>provider-scoped, partial"]:::primary --> UP["Upgraded provider copy"]:::primary
    APPLY --> OLD["Two provider copies<br/>still on schema 2"]:::external
    UP --> W{"Write to an<br/>in-flight record"}:::gate
    OLD --> W
    W -->|"A or C: version moved"| REFUSE["Refusal mid-story<br/>an old copy rejects the record"]:::problem
    W -->|"B, D or E: shape unchanged"| OK["Write succeeds<br/>every copy agrees"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

## Requirements × Options Matrix

✅ satisfies · ⚠️ partially (see note) · ❌ does not satisfy

| Criterion                                 | A major revision with migration                              | B additive-only                              | C transitional window                                     | D two-part version                                      | E freeze and pin             |
| ----------------------------------------- | ------------------------------------------------------------ | -------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------- | ---------------------------- |
| EC7 existing records readable, no rewrite | ⚠️ a migration rewrites them, allowed under the weaker reading | ✅                                            | ✅ finished records never touched                          | ✅                                                       | ✅                            |
| Tolerates mixed provider versions         | ❌ a mid-story write refusal in a half-upgraded project       | ✅                                            | ❌ worst case: a silent upgrade, then a refusal mid-story  | ✅                                                       | ✅                            |
| The version field keeps meaning           | ✅                                                            | ❌ two records stamped 2 can differ in shape | ✅                                                         | ✅                                                       | ✅                            |
| Expresses a required or re-typed field    | ✅                                                            | ❌ optional and nullable only                | ✅ for records written after the upgrade                   | ⚠️ minor only; a major still needs the migration path   | ✅ for new records            |
| No operator step                          | ❌ a separate migration command, plus release notes and recovery | ✅                                         | ✅ until the window closes                                 | ✅                                                       | ✅                            |
| Keeps the integer type                    | ✅                                                            | ✅                                            | ✅                                                         | ⚠️ needs a separate minor field                         | ✅                            |
| Answers future revisions once             | ❌                                                            | ❌                                            | ❌ defers the question                                     | ✅ the only option that does                            | ❌                            |
| Consumer read surface                     | ✅ one shape                                                  | ✅ one shape                                  | ⚠️ two shapes while the window is open                    | ✅ one shape                                            | ❌ two shapes permanently     |
| Permanent record weight                   | ⚠️ preserved originals double the weight                      | ✅                                            | ✅                                                         | ✅                                                       | ✅                            |

## Tradeoffs

| Option                    | Operational Excellence                      | Security            | Reliability                                                  | Performance Efficiency | Cost Optimization                        | Sustainability              | Integration Complexity                           | Vendor Lock-in |
| ------------------------- | ------------------------------------------- | ------------------- | ------------------------------------------------------------ | ---------------------- | ---------------------------------------- | --------------------------- | ------------------------------------------------ | -------------- |
| **A** major revision      | ❌ a frozen window in every installed project | ✅ no new data read | ⚠️ a migration can fail mid-run                              | ✅ no effect           | ⚠️ preserved originals double the weight | ⚠️ duplicate records stored | ❌ a command, release notes and a recovery table | ✅ none        |
| **B** additive-only       | ✅ rides the ordinary patch path            | ✅ no new data read | ✅ nothing can fail, nothing is rewritten                    | ✅ no effect           | ✅ no duplication                        | ✅ none                     | ✅ nothing to build                              | ✅ none        |
| **C** transitional window | ⚠️ no step while open, a migration at close | ✅ no new data read | ⚠️ an upgrade-on-write must leave the record intact on failure | ✅ no effect         | ✅ no duplication                        | ✅ none                     | ⚠️ a supported set, a window and its close      | ✅ none        |
| **D** two-part version    | ✅ rides the ordinary patch path            | ✅ no new data read | ✅ additive only                                             | ✅ no effect           | ✅ no duplication                        | ✅ none                     | ⚠️ a published rule set binding every project   | ✅ none        |
| **E** freeze and pin      | ✅ no step ever                             | ✅ no new data read | ✅ both paths stay live                                      | ✅ no effect           | ✅ no duplication                        | ✅ none                     | ❌ two write paths and two read paths forever    | ✅ none        |

## Recommendation

**Recommended option: Option B — additive-only optional fields inside the current revision**

Every new field is optional, nullable and absent by default. `schema_version` stays 2 and the gate stays `=== 2`. No record is rewritten and no migration command exists. The harness-version stamp ships in the same change.

### Why, from the matrix

- **Mixed provider versions decide it.** Three providers are installed in this repository, all on schema 2. Options A and C both produce a mid-story write refusal in a half-upgraded project. A partial `patch apply` is provider-scoped by design, so that failure mode is live here.
- **The consumer is local and moves with the producer.** The viewer is a container in this repository. Version discrimination buys much less than it would across a repository boundary.
- **The ambiguity option B creates is closed in the same change.** A reader cannot tell an older writer from an unknown value by field presence alone. The harness-version stamp must ship with the field additions, not after them.
- **Nothing is rewritten, nothing is frozen and no operator is needed.** No recovery table is needed either. Option B is the cheapest option that still satisfies every criterion the answers left standing.

### Binding condition

The EC8 harness-version stamp ships in the same revision as the field additions. Without it, an absent field stays ambiguous between an older writer and an unknown value. The recommendation fails if the stamp is deferred.

### One binding constraint on decision 1

Option B cannot express a required field, a removed field, a re-typed field or a changed meaning. Decision 1's recommendation therefore keeps every new field optional and nullable. If that changes, this recommendation fails and the two-part version becomes the option to revisit.

### Why the others lose

| Option                    | Verdict      | Why it loses                                                                                                                                                                                                                      |
| ------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** major revision      | Rejected     | Fails the mixed-provider criterion. It pays the full rollout apparatus: a separate command, release notes and a recovery table. The local consumer does not need what that buys.                                                   |
| **C** transitional window | Rejected     | Fails the same criterion in its sharpest form. The upgrade is automatic and invisible, so an old provider's refusal surfaces mid-story. It also needs an amendment to a shipped contract every downstream project has installed.  |
| **D** two-part version    | Closest call | The strongest of the losing options. It answers the question once for every future revision, which no other option does. It loses because the consumer is local, so its main benefit is speculative. The integer answer also forces it into a separate minor field, which is the uglier form of the idea. |
| **E** freeze and pin      | Rejected     | Keeps two write paths and two read paths permanently. That doubles the recorder's regression surface in a component constrained to dependency-free Node. It also makes two tickets in one project structurally non-comparable.    |

### Falsifiable assumption

The recommendation rests on two facts. The consumer stays local, and no new field needs to be required. If the viewer later moves to its own repository, the two-part version is the option to revisit. The same applies if decision 1 adds a required field.

## Open questions to resolve before implementation

| #    | Question                                                                           | Owner          | Impact if unresolved                                                                     |
| ---- | ---------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------- |
| OQ-1 | Does the harness-version stamp ship in this same revision?                         | Developer      | The recommendation requires it. Without it, an absent field carries two meanings.        |
| OQ-2 | Should the compatibility rule be written down anyway, while staying on one integer? | Developer      | The next revision re-argues decision 3 from the start.                                   |
| OQ-3 | How does a reader distinguish an older writer from an unknown value in practice?   | Implementation | The viewer picks its own rule per field.                                                 |
| OQ-4 | Does the recorder contract need amending for the transitional window?              | Developer      | Carried from Research and conditional. It is moot unless the recommendation changes.     |

**WAF.** The three recommendations form one change, so the closing WAF assessment for the whole design lives in [02 Evaluate - Field Scope and Cost Source.md](<02 Evaluate - Field Scope and Cost Source.md>).
