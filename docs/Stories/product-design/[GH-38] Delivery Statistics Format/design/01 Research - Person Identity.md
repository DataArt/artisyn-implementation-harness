---
id: 97b72c71
type: Design Research
title: GH-38 Person Identity in a Record
description: Compare five options for whether and how a delivery statistics record identifies a person.
tags: [delivery statistics, person identity, consent, stat.json, schema revision]
generated: { by: process:design-research, at: 2026-12-17T07:42:38Z }
updated: { by: process:design-research, at: 2026-12-17T07:42:38Z }
---

# GH-38: Person Identity — Research

_Produced by the 🔍 Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

## Context

This is decision 2 of three. It settles whether and how a delivery statistics record identifies a person. EC6 asks that naming a person become a deliberate, configurable choice rather than a default. [Frame](<00 Frame.md>) · [Design report](Report.md)

Nine measured facts reshape the problem as the Frame states it.

| Measured fact                                                                                            | Why it reshapes the problem                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `author` exists only in the dev schema. It is typed string-or-null and is not required.                  | The design schema has no `author` property at all. The split is a schema difference, not a recorder setting.                                                                                               |
| The fourteen-of-twenty-three split is exactly dev records against design records.                        | All fourteen named records are dev records. All nine design records carry no identity field. Nine completed design records already run with zero identity, and nothing in the lifecycle depends on it.      |
| All fourteen named values in this repository are the same single individual.                             | This repository's own data cannot exhibit the cross-person comparison risk. A client engagement with a team would. This is an evidence limit on every measurement here.                                     |
| The name is set once at init and is not re-derived per stage.                                            | A record names whoever started it, even if someone else finished it.                                                                                                                                       |
| The dev report template writes the same name a second time in prose, into its Author row.                | Both values come from the same `git config user.name`. Changing the schema alone does not remove the person from the story folder.                                                                          |
| `checks[].source` is a separate, already role-shaped mechanism.                                          | Its vocabulary is developer, self and orchestrator. Sign-off attribution does not route through `author`, and no option here touches it.                                                                    |
| This repository is public, so the fourteen named records are publicly readable today.                    | Story folders are not published to the documentation site. This is a repository-access question rather than a web-publication one.                                                                          |
| Records are archived permanently and are never rewritten.                                                | A later removal does not retract names already in git history. Any decision here is forward-only.                                                                                                          |
| Nothing in the product documentation or the non-functional concerns states a position on personal data in committed records. | The existing rules cover secrets and secret-bearing local paths only. This decision establishes a new position rather than applying one.                                                                    |

Two cross-cutting constraints bind every option.

| Constraint                                                       | What it forces                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A field's meaning cannot change while its name stays.            | Keeping `author` and changing what its values mean breaks EC7 in the subtle direction. A consumer written against the current schema, whose text says the field is the developer running the session, would render a role token or a pseudonym as a person's name. Options C, D and E each need either a new field name or a declared mode inside the record. The declared mode also serves EC8. |
| The record and the report must be settled together.              | Whatever is decided for the record and not for the report leaves the name in the story folder. Evaluate must settle whether "record" means the JSON file or the folder.                                                                                                                                                             |

Three legitimate uses exist for identity in a record. Each option changes them differently.

| Legitimate use | Served today by | Keep | Remove | Role | Pseudonym | Config |
| --- | --- | --- | --- | --- | --- | --- |
| Attributing a sign-off | `checks[].source` with evidence, not `author` | unchanged | unchanged | unchanged | unchanged | unchanged |
| Auditing who approved what | `checks[]` plus git history of the recording commit | unchanged | unchanged | unchanged | unchanged | unchanged |
| Resuming someone else's story | `author`, weakly, since it names the starter rather than the current holder | strongest in-file signal but possibly wrong | gone from the file; git log on the folder still answers it | gone, same fallback | preserved as a handle, needs a mapping to act on | depends on the configured mode |

`author` is load-bearing for none of the three uses. It is weakly useful only for the third.

## Options

### Option A — Keep the current behaviour

**Description:** `author` stays as it is: a named individual from git configuration, written once at init into dev records only. No switch and no mode field is added. The revision records the choice explicitly as a settled decision instead of leaving it undocumented. Read strictly, this does not satisfy EC6, which asks for a configurable choice.

**Industry precedent:** The DORA research programme and the SPACE framework both position delivery metrics at team and system level. SPACE cautions that developer productivity cannot be reduced to a single metric or evaluated per individual. The EDPB predecessor's Opinion 2/2017 on data processing at work answers the argument that a developer can just change it. It holds that consent is rarely a valid legal basis in an employment relationship, because of the power imbalance.

**Diagram:**

```mermaid
flowchart LR
    GIT["git config user.name"]:::src --> INIT["recorder init<br/>--author"]:::rec
    INIT --> REC[("dev record<br/>author: named individual")]:::store
    INIT -.->|"same value"| RPT["report Author row"]:::store
    REC --> T["per-stage timing<br/>approval wait"]:::data
    REC --> Q["failed checks<br/>first-pass rate"]:::data
    T --> RISK["named + rework + wait<br/>in one committed file"]:::risk
    Q --> RISK
    DSG[("design record<br/>no author field")]:::ok
    classDef src fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef rec fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef data fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef risk fill:#FFF0F0,stroke:#D9534F,color:#8B0000
    classDef ok fill:#D1FAE5,stroke:#059669,color:#064E3B
```

**Pros:**

- Zero migration, zero recorder change and zero configuration surface.
- EC7 backward-readability is free. The fourteen existing records stay interpretable exactly as written.
- Keeps the strongest in-file signal for resuming a story.
- Adds no file read to the dependency-free recorders.

**Cons:**

- Does not meet EC6 as written. Evaluate would have to amend or reject EC6 to choose it.
- Ships the default into every client repository. The first dev cycle in a client engagement writes a named person's stage timing into the client's repository, with nobody having chosen that.
- Binds a name to rework, approval wait and first-pass rate in one committed file. That turns measuring approval burden into measuring this person's approval burden.
- Internally inconsistent, since design records already carry no identity. Two lifecycles take opposite positions with no decision behind either.
- The fourteen names are publicly readable here today and permanent in git history.
- The name can be wrong. A resumed story still names its starter.

**Unknowns / risks:**

- Whether an employment or works-council constraint in a target engagement makes a default untenable.
- Who the controller is for records written into a client repository.
- Whether any client policy already prohibits per-individual performance-adjacent data.
- Risk of discovery by incident. The first client to notice sets the precedent instead of this design.

---

### Option B — Remove identity from the record entirely

**Description:** The revision drops `author` from the dev schema. The recorder stops writing it, and init loses the flag. Consumers ignore the field where it appears on old records. The dev schema converges on what the design schema already does. Sign-off attribution continues through `checks[].source`, and git log on the story folder answers who did this.

**Industry precedent:** The data minimisation principle requires personal data to be adequate, relevant and limited to what the purpose needs. The stated purpose here does not require a natural person's name. As tooling precedent, Next.js telemetry collects no personally identifiable information and no user identity. Its published rationale is that the data answers questions about the tool rather than the person. Homebrew's analytics take the same line with an anonymous identifier.

**Diagram:**

```mermaid
flowchart LR
    GIT["git config user.name"]:::src -.->|"no longer read"| X(("dropped")):::drop
    INIT["recorder init<br/>no author flag"]:::rec --> REC[("record<br/>no identity field")]:::ok
    CHK["checks[].source<br/>= developer"]:::keep --> REC
    REC --> USE["timing · rework<br/>first-pass rate"]:::data
    GL["git log on the<br/>story folder"]:::resid --> WHO["still identifies<br/>the committer"]:::risk
    OLD[("14 committed records<br/>keep the name")]:::risk
    classDef src fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef rec fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef ok fill:#D1FAE5,stroke:#059669,color:#064E3B
    classDef keep fill:#CFFAFE,stroke:#0E7490,color:#0E7490
    classDef data fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef drop fill:#E5E7EB,stroke:#6B7280,color:#374151
    classDef resid fill:#EDE9FE,stroke:#7C3AED,color:#4C1D95
    classDef risk fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- Smallest permanent surface, with nothing to configure, no mode to interpret and no mapping to protect.
- Has a working in-repository proof. Nine design records already operate this way.
- Cheap on EC7, because the field is already optional and not required.
- Removes the named-person-plus-rework shape at the source.
- No configuration surface means nothing for a patch to collide with.
- Makes the two lifecycles consistent.

**Cons:**

- The privacy gain is smaller than it looks, because git still records the committer.
- For a small team, removal changes how easily data can be tabulated per person. It does not change whether a person can be identified.
- Loses the in-file resume signal. The git fallback is unavailable to a consumer that reads only the record.
- Pre-empts a legitimate per-person need if one exists.
- Does not address the name in the report.
- Does not retract the fourteen existing names. The effect is forward-only, and the settled wording should state that limit.

**Unknowns / risks:**

- Whether the planned viewer assumes per-contributor views.
- Whether removal is a hard schema removal, or a soft one that keeps the field as always null.
- Whether any installed project has already built tooling on the field.
- Risk that this is read as the harness taking a position against attribution. The actual effect is to delegate attribution to git.

---

### Option C — Record a role, not a person

**Description:** Identity narrows from which human to which kind of actor. The record carries a role token from the vocabulary the recorder already uses for check sources. This needs a new field name or an explicit mode. A consumer on the current schema would otherwise render a role token as a name.

**Industry precedent:** The Developer Certificate of Origin sign-off trailer is the instructive counter-case. It deliberately requires a real legal name, because its purpose is a personal legal certification. That shows attribution for certification and attribution for measurement are separate mechanisms with separate requirements. For role-based rather than identity-based actor modelling, OpenTelemetry semantic conventions treat end-user attributes as potentially sensitive. They prefer capturing actor kind over actor identity where the use case allows.

**Diagram:**

```mermaid
flowchart LR
    SRC["check source vocabulary<br/>developer · self · orchestrator"]:::keep --> ROLE["actor_role<br/>= developer"]:::rec
    ROLE --> REC[("record<br/>role, no name")]:::ok
    REC --> CMP["per-person comparison<br/>impossible from the record"]:::ok
    REC --> FUT["human versus agent<br/>becomes expressible"]:::idea
    REC --> LOSS["two developers' stories<br/>indistinguishable in-file"]:::warn
    V2["consumer on the current schema"]:::warn --> CA["renders a role<br/>as a person's name"]:::risk
    classDef keep fill:#CFFAFE,stroke:#0E7490,color:#0E7490
    classDef rec fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef ok fill:#D1FAE5,stroke:#059669,color:#064E3B
    classDef idea fill:#EDE9FE,stroke:#7C3AED,color:#4C1D95
    classDef warn fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef risk fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- Reuses a vocabulary the harness already defines, so no new concept enters the format.
- Makes per-person comparison impossible from the record alone. Keeps a non-empty answer to who ran this.
- Opens an axis the harness will plausibly need anyway: human-driven work against orchestrator-driven work. That makes the human and agent split measurable rather than rhetorical.
- No mapping file, and nothing that interacts with the secrets rules.

**Cons:**

- A field with effectively one value carries almost no information. In practice every dev record would read developer.
- Evaluate should ask whether this differs materially from removal plus a constant.
- Loses the ability to distinguish two developers' stories in a team project without dropping to git. That is a real regression in exactly the setting the harness ships into.
- Needs a new field name or mode, which is additive work that interacts with decision 3.
- If the role axis is genuinely wanted for human-versus-agent attribution, that is arguably a different field answering a different question.
- Does not address the name in the report.

**Unknowns / risks:**

- Whether the role vocabulary is a validated enum or free text, as check sources are today. Free text repeats a weakness the recorder contract already warns about at length.
- Whether role means organisational role or actor kind. The two are different fields with different risk profiles.
- Risk that an organisational reading becomes a proxy identifier. In a three-person project a lead role names one person.

---

### Option D — Stable project-scoped pseudonym

**Description:** The record carries a stable non-identifying handle. The handle is consistent across that project's records, so the same person's records group together. The mapping is either held outside the repository or never created at all. This needs a new field name or a declared mode.

**Industry precedent:** ISO/IEC 20889 distinguishes pseudonymisation from anonymisation. It is explicit that the former retains re-identification potential. NIST IR 8053 documents re-identification risk in small populations. As live product precedent, GitHub's no-reply commit addresses are a platform-default pseudonym for committed-record identity. Git's mailmap is long-standing precedent for a repository-level identity mapping. Reporting tools consult it instead of embedding the mapping in each record.

**Diagram:**

```mermaid
flowchart LR
    NAME["git config user.name"]:::src --> MAP{"assign or derive<br/>stable handle"}:::proc
    MAP --> PSD["contributor-7f3a"]:::rec
    PSD --> REC[("record<br/>pseudonymous handle")]:::ok
    REC --> GRP["groups records<br/>by same person"]:::idea
    GRP --> EASY["per-person comparison<br/>becomes easy"]:::risk
    MAP -.->|"if a mapping exists"| STORE[("mapping or salt<br/>must not be committed")]:::warn
    GH["git history in<br/>the same repository"]:::resid --> REID["re-identification trivial<br/>in a small team"]:::risk
    classDef src fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef proc fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef rec fill:#CFFAFE,stroke:#0E7490,color:#0E7490
    classDef ok fill:#D1FAE5,stroke:#059669,color:#064E3B
    classDef idea fill:#EDE9FE,stroke:#7C3AED,color:#4C1D95
    classDef warn fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef resid fill:#F3E8FF,stroke:#9333EA,color:#581C87
    classDef risk fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- The only option that preserves longitudinal grouping without writing a name. That is the question the "reduce scaffolding over time" principle is about, and the only stated principle that plausibly needs a per-person axis.
- Removes the literal name from the committed artifact. That is a real reduction in casual readability, because this repository is public.
- Distinguishes two contributors' records in a team project, which removal and role cannot.
- A recognised technique with standard terminology, easy to state in a client conversation.

**Cons:**

- Works directly against the positioning constraint, because its entire value is making per-person grouping easy without a name.
- A pseudonymous first-pass-rate leaderboard is still a leaderboard. Evaluate should treat this as the primary objection rather than a footnote.
- Pseudonymous data attributable to a person with additional information remains personal data. This changes the effort required rather than the category.
- Re-identification is trivial here, because the additional information is git log in the same repository.
- Introduces an artifact class that must not be committed, if a mapping exists.
- Highest complexity of the five, covering handle assignment, stability across machines, collisions and departures.
- Does not address the name in the report.

**Unknowns / risks:**

- Whether the handle is derived or assigned, and where a derived handle's salt lives.
- Whether an assigned variant needs a committed registry that defeats the purpose.
- Whether a rotating per-record pseudonym is in scope. It would avoid the comparison objection and deliver none of the grouping benefit.
- Risk of false reassurance. A pseudonym reads as handled privacy to a reviewer who does not check the re-identification path.

---

### Option E — Project-owned configuration switch chosen at launch

**Description:** Identity handling becomes a project-level mode. The launch question-and-answer chooses it, a project-owned configuration file stores it, and the recorder reads it at init. The record states which mode produced it, so a reader can interpret the field outside the folder. The governance decision becomes what the default mode is and who may change it, rather than whether a name appears.

**Industry precedent:** Next.js telemetry is the opt-out-with-one-command precedent. VS Code's graduated telemetry levels are precedent for a mode rather than a boolean, with the active level discoverable by the user. The data-protection-by-default principle covers the default itself. It states that by default only personal data necessary for each specific purpose is processed. That is the recognised framing for why a switch's default is the real decision.

**Diagram:**

```mermaid
flowchart TB
    LQA["launch question<br/>and answer"]:::src --> CFG[("project-owned config<br/>patches never overwrite it")]:::cfg
    CFG --> INIT["recorder init<br/>reads mode"]:::rec
    DEF["default mode<br/>the real decision"]:::warn --> INIT
    INIT --> M1["none"]:::ok
    INIT --> M2["role"]:::ok
    INIT --> M3["name"]:::warn
    M1 --> REC[("record<br/>+ declared identity mode")]:::store
    M2 --> REC
    M3 --> REC
    PA["patch apply"]:::ext -.->|"must not reset<br/>the chosen mode"| CFG
    classDef src fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef cfg fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef rec fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef ok fill:#D1FAE5,stroke:#059669,color:#064E3B
    classDef warn fill:#FFE8CC,stroke:#C2410C,color:#7C2D12
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef ext fill:#E5E7EB,stroke:#6B7280,color:#374151
```

**Pros:**

- The only option that satisfies EC6 literally.
- The pattern already exists in this platform and already solves the hardest part. The operational graph's project-owned configuration file is never overwritten by patches. Launch creates it from an answer, and an absent file or key is a defined default.
- Each client engagement answers for itself. That is the correct altitude, because the controller and jurisdiction questions genuinely differ per engagement.
- Declaring the mode in the record serves EC8 and defuses the silent-meaning-change problem.
- Surfaces the question at launch, where the project's people are present. That matches the explicit-disclosure posture the Log Hub container already establishes.

**Cons:**

- It relocates the decision rather than settling it, because most projects accept defaults.
- If the default names a person, this is option A with extra steps. If it names nobody, it is option B with an escape hatch.
- Largest new surface of the five, covering a configuration file, a launch question, a recorder read, a mode field and documentation of all four.
- Adds a coupling to the dependency-free recorders. They now fail or degrade differently when the configuration is missing or malformed, though the existing precedent has a worked answer.
- A mode chosen once at launch drifts as team, policy or contract change, and nothing re-asks.
- A mode chosen by a team lead is not employee consent. This solves configurability rather than consent.
- Does not address the name in the report, unless the mode also governs the report.

**Unknowns / risks:**

- What the default is. This is the open item with the greatest effect on the outcome.
- Whether the mode lives in the existing project configuration file or in a new one. The existing file is scoped to another concern and would be semantically overloaded.
- Whether a mid-project mode change applies forward only. It produces mixed-mode records, which the in-record mode field at least makes legible.
- Whether a patch can be relied on never to reset a new file.
- Risk of a long launch question set. Each added question lowers the quality of every answer.

---

## Open Questions

| #     | Question                                                                                                                                                 | V/E | Effect                                                                                                                                |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| OQ-1  | Does "a record" in EC6 mean the JSON file, or the story folder? The same name is also written into the report's Author row.                               | V   | Can disqualify removal, role and pseudonym as sufficient answers to EC6. Changes what keeping and configuring must cover.              |
| OQ-2  | Is grouping a project's records by the same individual a required capability for any named consumer?                                                      | V   | The pivotal question. Disqualifies the pseudonym, or disqualifies removal and role.                                                    |
| OQ-3  | If a configurable mode is chosen, what is the shipped default and who may change it after launch?                                                         | V   | Without an answer the configuration option is not evaluable, because its entire risk profile is its default.                           |
| OQ-4  | Who is the controller of delivery records written into a client's repository? Nothing in the product documentation states a position.                     | V   | If the client may require named attribution, hard removal is disqualified. If employee-monitoring rules bind, naming by default is disqualified. |
| OQ-5  | Do any target engagements sit in jurisdictions with works-council or employee-monitoring consultation requirements that make a named-by-default record untenable? | V   | Can disqualify keeping the default, and constrains the configurable default.                                                           |
| OQ-6  | Does the planned viewer's scope include per-contributor breakdowns?                                                                                       | V   | Can disqualify removal and role. If no, it weakens the pseudonym.                                                                      |
| OQ-7  | What is the stated position on the fourteen already-committed named records, which the Frame forbids rewriting?                                           | E   | Affects the settled wording, not option viability. The effect is forward-only either way.                                              |
| OQ-8  | Does a record need to represent more than one participant, given the name is set once at init?                                                            | E   | Affects field shape under keeping and pseudonym. Does not change which option is viable.                                               |
| OQ-9  | May the recorder read a project-owned configuration file at init without violating the dependency-free constraint?                                        | E   | Affects the configuration option's cost and failure design, not its viability.                                                         |
| OQ-10 | If a pseudonym is used, may a name-to-handle mapping exist at all, and where?                                                                             | E   | Shapes the pseudonym's design. A random assign-on-first-use variant avoids the question.                                               |
| OQ-11 | Does role mean actor kind or organisational role?                                                                                                         | E   | Changes the role option's risk profile substantially without disqualifying it, and may indicate two separate fields.                   |
| OQ-12 | Does the identity choice interact with decision 3, given role, pseudonym and configuration all need a new field name or an in-record mode?                | E   | Sequencing and rollout cost. Worth confirming the two decisions can still be settled independently.                                    |

## Governance notes

- No existing product documentation governs personal data in committed records. Whatever is chosen establishes a new product-level position. That raises the altitude of the eventual documentation change: it is a platform contract every downstream implementer inherits, not a schema footnote.
- Two lifecycles currently disagree with no decision behind either. The settled decision should state the position for both dev and design records, or state explicitly why they differ.
- Keep the two attribution mechanisms separate in the eventual wording. Check sources record a role for sign-off and are untouched by every option here. Blurring them would make sign-off integrity harder to reason about.
