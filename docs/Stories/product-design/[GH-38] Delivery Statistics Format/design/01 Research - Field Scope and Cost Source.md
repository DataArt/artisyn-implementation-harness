---
id: 4b01ab35
type: Design Research
title: 'GH-38: Delivery Statistics Format — Research: Decision 1, field scope and cost source'
description: Five options for which measured gaps the delivery statistics format closes and where cost data comes from, with no recommendation
tags: [design research, delivery statistics, stat.json, cost source, schema revision]
generated: { by: process:design-research, at: 2026-12-17T07:45:59Z }
updated: { by: process:design-research, at: 2026-12-17T07:45:59Z }
---

# GH-38: Delivery Statistics Format — Research: Decision 1, field scope and cost source

_Produced by the 🔍 Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

## Context

Decision 1 settles which of the five measured gaps the format closes, what each added field means, and where cost data comes from. The Frame names the five gaps: cost, lead time, design quality, fitness to aggregate, and a person named by default. This is the first of three decisions. Decision 2 settles identity and decision 3 settles rollout.

### Facts the options rest on

- **The person gap is a dev-side gap.** The design schema has no `author` property at all. Closing the gap does not touch the design record's field set.
- **The design-quality gap is not a port.** The dev quality block is derived by parsing canonical tables in the dev report. The design side has no equivalent canonical source table. Its report template carries a WAF assessment, a gate and assumptions only. The WAF review emits free prose per pillar, not a parseable row set. Any option that closes this gap must first decide what a design finding is and where it is written down.
- **A harness-version source already exists.** It is committed, and the dev and design skills read it at start. EC8 therefore has an in-repository precedent to copy rather than a new concept to invent.
- **Log Hub is this repository's own container.** It is opt-in and Docker-dependent, and it ships through no harness distribution channel. A downstream project that launches the harness gets no Log Hub.
- **The cost gap is a governed limit, not an oversight.** The capability audit records no universal automatic collector, no dependable per-step allocation and no cost dashboard. The roadmap says to expand to cost attribution only when collection quality and actual users justify it. Closing the gap moves a published capability rating.

### The decision's two halves

| Half        | What it settles                                                     | Degrees of freedom                                                                                                          |
| ----------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Field scope | Which of the five gaps the format closes, and what each field means | Close all five · close a measurement subset · an interpretation floor only · declare all five with stated availability      |
| Cost source | Where cost data comes from, if the format carries cost              | Carry no cost · host-reported usage · a Log Hub bridge · manual import · a named producer contract with no producer shipped |

The existing usage import command is already the envelope for every cost-carrying option. The live question is who the producer is, not what the envelope looks like.

### Summary matrix

|                                 | Gaps closed                                    | Cost source                                                   | Altitude of the documentation change                                      |
| ------------------------------- | ---------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------- |
| A Interpretation floor          | fitness and provenance                         | none carried                                                  | smallest, one new statement about fitness and provenance                  |
| B Measurement core              | lead time, design quality, fitness, provenance | none carried; cost declared out with a recorded reason        | medium, three new field contracts and one new design-side source contract |
| C Host-reported usage           | all five                                       | host runtime usage through a vendor-neutral producer contract | large, a new producer contract becomes a cross-project obligation         |
| D Log Hub bridge                | all five                                       | the local Log Hub server's telemetry records                  | large, couples a cross-project format to one container                    |
| E Core plus declared extensions | all five                                       | pluggable, ships with manual import as the only producer      | medium, the format governs declaration rather than collection             |

## Options

### Option A — Interpretation floor

**Description:** Close the fitness gap and the provenance criterion only. The other three gaps are left as they are. The record is made honest about them instead of fuller.

| Added field            | Meaning                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------- |
| Recording basis        | A constant stating the record is an orchestrator self-report, not runtime telemetry |
| Unclassified ratio     | The unclassified share, with its denominator stated in the record                   |
| Fitness                | A three-state judgement on whether the record is fit to aggregate                   |
| Fitness threshold      | The threshold values used to compute the judgement, written into the record         |
| Writer harness version | The harness version that wrote the record                                           |

Storing the threshold in the record is the load-bearing detail. A later threshold change then cannot silently reclassify the existing records. Cost is not carried. The dormant usage channel stays as shipped, and its unavailable state becomes a stated, correct permanent value rather than an apparent defect.

**Industry precedent:** The W3C Data Quality Vocabulary attaches machine-readable fitness-for-use annotations to a dataset rather than cleaning the data. A record that says do not aggregate me is therefore the standard move. OpenTelemetry's no-recorded-value data-point flag is the direct precedent for absent not meaning zero, which is EC3 verbatim.

**Diagram:**

```mermaid
flowchart LR
    REC[("record<br/>existing fields<br/>unchanged")]:::keep
    F["recording block<br/>basis · unclassified ratio<br/>fitness · threshold"]:::add
    W["writer block<br/>harness version"]:::add
    REC --> F
    REC --> W
    F --> OUT["Reader can exclude<br/>unfit records"]:::good
    W --> OUT
    G1["cost"]:::open
    G2["lead time"]:::open
    G3["design quality"]:::open
    G5["person"]:::open
    REC -.->|"left open,<br/>stated as such"| G1
    REC -.-> G2
    REC -.-> G3
    REC -.-> G5
    classDef keep fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef add fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef good fill:#047857,stroke:#064E3B,color:#fff
    classDef open fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- Only two concepts to settle, both computable from data the recorders already hold. No new producer and no new dependency.
- Closes the gap that makes the other four interpretable. Without fitness, closing the others just adds precise numbers to records nobody should be averaging.
- The only option with no new claim to defend. No positioning text needs re-litigating.
- Unblocks the viewer on the one thing it cannot work around. A viewer can compute a ratio itself. It cannot know the project's agreed threshold or which harness wrote a record.
- Smallest permanent repository weight.

**Cons:**

- Three of the five measured gaps stay open. Lead time stays unmeasured, which the Frame names as one of the two facts setting the timing.
- A published claim about captured token deltas is left standing against zero evidence. This option must correct that sentence, which reads as a capability reduction in a published document.
- A viewer still has to decide what to do about cost and lead time. Part of the workaround-becomes-contract risk survives.
- Invites a second format revision soon, which the rollout decision then has to absorb twice.

**Unknowns / risks:**

- Whether the committed harness-version file is present and current at record-write time in every install channel. A partial launch may leave it absent or stale, so the provenance criterion is met by a null.
- Whether the unclassified share alone is the right fitness input. Open intervals, partial coverage and missing stage sign-offs could also count.
- An unfit label may read as the ticket going badly rather than the recording being incomplete. Naming matters more than usual here.

---

### Option B — Measurement core, no new data producer

**Description:** Close lead time, design quality, fitness and provenance. Cost is explicitly declared out of this revision with its reason recorded, and identity is left to decision 2. The organising rule has two halves. Close every gap closable from data the harness already touches. Close none that needs a producer the harness does not control.

| Added field on top of option A | Meaning                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------- |
| Creation source                | A tightened value set carrying an explicit unobtainable value instead of silence |
| Lead time basis                | Names the endpoints used, so a null is distinguishable from a measured zero      |
| Design quality inventory       | Mirrors the dev block's shape, but not its source                                |
| Inventory source               | Names which artifact the inventory was derived from                              |

The two lifecycles derive from different documents, which is why the record names the source. The real content of the lead-time gap is a capture contract rather than a field. The harness already performs a tracker fetch, and the revision would say creation time is captured from that fetch. The real content of the design-quality gap is a source decision, with three sub-variants:

| Sub-variant         | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| New canonical table | Add a canonical findings table to the design report           |
| Derive from WAF     | Derive the inventory from the existing WAF recommendations    |
| Explicit recorder   | Record findings through a recorder command at the review gate |

**Industry precedent:** The no-assertion value in SPDX and optional-with-justification fields in CycloneDX are the standard for a producer deliberately asserting nothing. That is distinct from an empty field. Google's Four Keys reference implementation derives change lead time from commit to deploy, not ticket creation, because ticket-creation timestamps are unreliable. That is a direct precedent that anchoring lead time on ticket creation is the harder of two choices. SARIF is the precedent for a structured findings inventory carried beside the run that produced it.

**Diagram:**

```mermaid
flowchart TB
    TR["Tracker fetch<br/>already performed"]:::src
    RPT["Design findings source<br/>to be decided"]:::src
    TIM["Interval accounting<br/>already recorded"]:::src
    VER["Committed harness version"]:::src
    TR --> LT["creation time + source<br/>+ lead time basis"]:::add
    RPT --> QD["design quality block<br/>counts + source kind<br/>+ source hash"]:::add
    TIM --> FIT["recording block<br/>ratio · fitness"]:::add
    VER --> PROV["writer harness version"]:::add
    LT --> REC[("format revision")]:::keep
    QD --> REC
    FIT --> REC
    PROV --> REC
    REC -.->|"declared out,<br/>reason recorded"| COST["cost"]:::open
    REC -.->|"decision 2"| ID["person"]:::open
    classDef src fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef add fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef keep fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef open fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- Closes the gap the Frame's timing argument rests on. Change lead time becomes computable for records written after the revision.
- Removes the asymmetry where dev records inventory findings and design records do not.
- No new runtime dependency, no operator burden downstream, and no new capability claim to defend.
- Being explicit that cost is deliberately absent corrects the published claim about captured token deltas.

**Cons:**

- The design-quality gap drags a second design in behind it. The design lifecycle has three candidate finding surfaces and no stated winner. That is arguably a separate decision smuggled into this one.
- The Frame's own blocked outcome for cost stays true. A viewer built next has no cost column.
- Tightening the creation-source field from free text to a stated value set is a narrowing change. Three existing records already populate that field.
- A design quality block counting different things than the dev one invites the cross-ticket comparison the audit warns against.

**Unknowns / risks:**

- Whether the tracker fetch reliably yields a creation timestamp across supported trackers. Tracker intake is rated partial, and this design's own ceremony could not transition its issue with the available token.
- Whether adding a canonical findings table to the design report template is in scope at all. The Frame's in-scope list names emitted fields, recorders and shipped schema, not report templates.
- Design findings may be too few per record for the inventory to be worth its permanent weight.

---

### Option C — Close all five, cost from host-reported usage through a producer contract

**Description:** Close all five gaps, with cost entering through the existing import contract. The feed is whatever the coding-agent host exposes, through a producer contract the harness defines but does not implement for any one host.

| Added cost field | Meaning                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------------------- |
| Provenance       | Names which producer emitted the sample, and at what version                                                    |
| Attribution      | States how the sample was tied to this ticket: whole session, session fragment or operator assertion            |
| Model            | Names the model, because tokens are not comparable across models or across cached and uncached input            |
| Coverage         | A widened value set: no producer configured, producer configured with sessions missing, every session accounted |

The person gap is closed only as far as replacing the unconditional name string with an actor slot. Decision 2 settles that slot's population policy. The harness owns the schema, the deduplication rule, the non-overlap rule and the coverage semantics. The recorder contract already specifies all four. The harness does not own the collector. A project with no producer keeps an empty sample set, which is a correct state rather than a failure.

**Industry precedent:** OpenTelemetry generative-AI semantic conventions standardise token usage as a metric. It carries an input and output token-type dimension and a model attribute, which is the exact shape the samples would adopt. Claude Code's own telemetry export is the concrete host-reported precedent. The FinOps Foundation's FOCUS specification separates a usage quantity from a priced amount and carries provenance on each. That is the argument for recording tokens and leaving money out.

**Diagram:**

```mermaid
flowchart LR
    subgraph HOSTS ["Any host, the project's choice"]
        H1["Host usage export"]:::prod
        H2["CI collector"]:::prod
        H3["Operator entry"]:::prod
    end
    CONTRACT["Producer contract<br/>ticket-scoped delta<br/>+ provenance + attribution<br/>+ model"]:::gov
    USAGE["usage import<br/>dedupe · non-overlap enforced"]:::keep
    REC[("format revision<br/>all five gaps addressed")]:::keep
    NONE["No producer<br/>coverage states it<br/>samples stay empty"]:::neutral
    H1 --> CONTRACT
    H2 --> CONTRACT
    H3 --> CONTRACT
    CONTRACT --> USAGE --> REC
    NONE -.->|"valid, stated state"| REC
    classDef prod fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef gov fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef keep fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef neutral fill:#FFF9E6,stroke:#D4A017,color:#5C4400
```

**Pros:**

- The only option that closes cost without making a this-repository container a cross-project dependency. It honours the Frame's out-of-scope row by making Log Hub one possible producer.
- Reuses an already-designed envelope whose hard semantics exist. Only provenance is missing.
- Provenance and attribution turn a number into evidence, which is the standing instruction in the capability audit.
- Would let the published token-usage rating be restated accurately instead of aspirationally.

**Cons:**

- May ship with zero producers, if no supported host exposes per-session usage to an unprivileged local script. That reproduces the current state with more fields.
- Pushes an operator burden downstream. That is a new kind of obligation the harness has not previously imposed.
- Token counts are not cost. Converting them to money needs price lists that age, which runs against the not-measured-ROI positioning.
- Widening the coverage value set means new records fail validation against the old shipped schema. That interacts hard with decision 3.
- Largest permanent record growth of the options without a bridge.

**Unknowns / risks:**

- Whether any supported host reports per-session token usage locally without the developer enabling an export. Whether that export is readable by a dependency-free script.
- Whether a session maps cleanly to a ticket. One session often spans several tickets and one ticket spans many sessions, while the contract requires ticket-scoped non-overlapping deltas.
- Whether sub-agent usage is included in a parent session's totals. The harness delegates heavily, and double counting is the default failure mode.
- Whether a sample could carry anything secret-bearing. A provenance string naming a local collector path is exactly what the secrets rule forbids.

---

### Option D — Close all five, cost from a Log Hub bridge

**Description:** Close all five gaps, with cost sourced from the telemetry records the local Log Hub server already captures. A bridge reads those records for the sessions attributed to a ticket. It writes ticket-scoped deltas through the existing import command. The field set is option C's, with provenance concretely populated by the bridge.

**Industry precedent:** Datadog CI Visibility and Honeycomb's build-event instrumentation both correlate per-pipeline delivery records with separately collected telemetry. They match on shared identifiers rather than re-measuring. The OpenTelemetry Collector's local sidecar pattern is the precedent for a local process owning collection. The application then records only a correlation key.

**Diagram:**

```mermaid
flowchart LR
    SESS["Coding session"]:::dev
    HOOK["Log Hub hook<br/>local scope, opt-in"]:::optin
    LB["Local Log Hub server<br/>loopback, Docker<br/>telemetry records"]:::server
    BR["Bridge<br/>session to ticket match<br/>emits ticket-scoped deltas"]:::bridge
    USAGE["usage import"]:::keep
    REC[("record<br/>committed to the repository")]:::keep
    GAP["Downstream project<br/>no Log Hub, no Docker<br/>cost permanently empty"]:::problem
    SEC["Secrets rules<br/>committed file must carry<br/>no secret or local path"]:::problem
    SESS --> HOOK --> LB --> BR --> USAGE --> REC
    GAP -.->|"two-tier format"| REC
    SEC -.->|"constrains"| BR
    classDef dev fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef optin fill:#FFF9E6,stroke:#D4A017,color:#5C4400
    classDef server fill:#1A6B3C,stroke:#14532D,color:#fff
    classDef bridge fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef keep fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
```

**Pros:**

- The only option whose cost producer demonstrably exists today in this repository. Every other cost path needs a producer still to be found or built.
- Reuses a container already designed, built, documented and security reviewed, with a published data-disclosure article.
- Session correlation is plausible. The hook already records git metadata and project context alongside the session.
- Fastest path to a populated cost column in the repository that will also host the viewer.

**Cons:**

- It makes a cross-project format field depend on a single-project container that ships through no distribution channel. Only this repository could populate cost, which produces a two-tier format. This is the sharpest governance objection in the set.
- It imposes Docker as a condition of a complete record. The container documentation states Docker is an opt-in contributor prerequisite and never a CI dependency.
- Log Hub captures full unredacted transcripts, file contents and command output. A bridge reading that store into a committed file inverts the precedent that Log Hub is local-only and commits nothing.
- The repository's own permission settings already block a session from reading the Log Hub local directories. A bridge's configuration would live there.
- Opt-in telemetry producing a committed artifact raises the same consent question as the identity decision, in a second place.
- A bridge is new code with a new dependency surface, against the dependency-free constraint. The exception is a bridge that reads an exported file rather than the server's database.

**Unknowns / risks:**

- Whether the server exposes a read interface for cost records at all, at what granularity, and whether it is stable across pinned releases.
- Whether sessions can be attributed to tickets reliably enough to satisfy the non-overlap rule.
- Whether reading from Log Hub is even permitted from inside a session, given the existing permission denials.
- Whether the cost in those records is a currency amount. That would import money into a committed file.
- A stale pinned release could silently change the record's meaning, with no provenance to show it.

---

### Option E — Stable core plus availability-declared extension blocks

**Description:** Close all five gaps as named concepts, and make the format govern declaration rather than collection. The record splits into a core and four extension blocks. The core is always present and always populated. The four blocks are cost, lead time, design quality and actor. Each is always present, and each carries an availability value with a stated reason, even when it carries no data.

| Availability value     | Meaning                                                       |
| ---------------------- | ------------------------------------------------------------- |
| present                | Data is present                                               |
| no producer configured | This project configured no producer for the block             |
| produced nothing       | A producer is configured and produced nothing for this record |
| disabled               | The project deliberately disabled the block                   |

A reason field is the machine-readable form of EC2's caveats. The payload is null unless availability says present. Today a reader cannot tell three cases apart. The harness cannot measure this. The project did not configure it. The record happened not to have any. All three currently look like null. Cost is pluggable, with the existing import command as the only producer on ship day. The unavailable state becomes a stated reason rather than an apparent defect.

**Industry precedent:** The HL7 FHIR data-absent-reason extension is the canonical precedent. A field may be absent, and a standardised reason explains whether it is unknown, not asked, not applicable or masked. SLSA provenance levels are the precedent for a stable record shape whose claims strengthen as producers improve, without reissuing the format. SARIF's invocation and property blocks show the core-plus-optional-blocks layout in a widely consumed tool-output schema.

**Diagram:**

```mermaid
flowchart TB
    CORE[("Core<br/>always present, always populated<br/>stages · intervals · checks<br/>recording fitness · harness version")]:::core
    C1["cost block<br/>availability + reason + data"]:::ext
    C2["lead time block<br/>availability + reason + data"]:::ext
    C3["design quality block<br/>availability + reason + data"]:::ext
    C4["actor block<br/>availability + reason + data<br/>policy set by decision 2"]:::ext
    P1["Producer contract<br/>ticket-scoped delta"]:::gov
    P2["Ship-day producer<br/>existing usage import only"]:::neutral
    V["Viewer reads one rule<br/>availability then data"]:::good
    CORE --> C1 --> V
    CORE --> C2 --> V
    CORE --> C3 --> V
    CORE --> C4 --> V
    P1 --> C1
    P2 --> C1
    classDef core fill:#047857,stroke:#064E3B,color:#fff
    classDef ext fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef gov fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef neutral fill:#FFF9E6,stroke:#D4A017,color:#5C4400
    classDef good fill:#2C3E50,stroke:#1A2526,color:#fff
```

**Pros:**

- Closes all five gaps in meaning without claiming to have solved collection for any of them. That is the most defensible position against the standing capability ratings.
- Serves the Frame's stated reason for settling the format first. The viewer gets one uniform rule instead of four bespoke workarounds.
- Future-proof against the rollout decision. Adding a producer later changes a value rather than the schema.
- Keeps the governance document at the right altitude.
- Gives decision 2 a clean slot. A deliberately-disabled actor block names no person, so decision 1 does not pre-empt the identity policy.

**Cons:**

- Ceremony cost on every record. Four blocks that mostly say nothing here are permanent committed weight, and a reader must learn an indirection.
- Risk of a sophisticated format that still measures nothing. Closing a gap as a declared concept does not price a ticket or measure lead time.
- The design-quality block inherits option B's unresolved source problem. Availability lets it ship undecided, which is either a virtue or a way of never deciding.
- Availability and the existing coverage fields express overlapping ideas. The revision must reconcile them or carry two vocabularies for one concept.

**Unknowns / risks:**

- Whether the availability value set can be fixed now or will keep growing. That is option C's forward-compatibility problem four times over.
- Whether deliberately disabled needs a configuration surface to be truthful, and where that configuration would live. A project-level setting is arguably outside the Frame's in-scope list.
- No producer configured could become a permanent resting state nobody revisits. The format would then quietly document a capability that never arrives.

## Open Questions

V = must be answered to validate the option set. E = deferred to Evaluate as an evaluation input. Every classification is proposed by the orchestrator and confirmed at Research sign-off.

| #     | Question                                                                                                                                      | V/E | Effect                                                                                                                                   |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| OQ-1  | Does cost mean token counts, or a currency amount?                                                                                            | V   | A currency amount in a committed record collides with the not-measured-ROI positioning. If money is required, C, D and E need rescoping. |
| OQ-2  | Must a downstream project with no Log Hub and no Docker be able to produce a complete record?                                                 | V   | A yes disqualifies D outright. A no makes the format two-tier, which Evaluate must then accept explicitly.                               |
| OQ-3  | Does any supported host expose per-session token usage to a dependency-free local script without the developer enabling an export?            | V   | A no means C ships a contract with no producer. It also pushes E's cost block permanently to no producer configured.                     |
| OQ-4  | Can a session be attributed to a single ticket well enough to satisfy the existing non-overlap rule?                                          | V   | A no disqualifies every cost-carrying option unless the rule itself is relaxed, which is a separate contract change.                     |
| OQ-5  | What is a design finding — a WAF pillar recommendation, a review-gate concern, or an address-feedback item?                                   | V   | There is no canonical design findings table today. Without a single answer the design-quality gap cannot be closed by parsing.           |
| OQ-6  | Is adding a canonical findings table to the design report template within this ticket's scope?                                                | V   | The Frame's in-scope list does not name report templates. If it is out of scope, the effect matches OQ-5.                                |
| OQ-7  | Is the committed harness-version file present and current at record-write time in every install channel?                                      | V   | EC8 appears in all five options. If the file is unreliable, EC8 is met by a null and another provenance source is needed.                |
| OQ-8  | Does closing the person gap belong to decision 1 at all, or only the question of whether the field slot changes?                              | V   | The Frame assigns identity to decision 2. If the developer wants decision 2 untouched, C, D and E need their person element removed.     |
| OQ-9  | Does widening an existing value set count as backward-readable under EC7, given new records would fail validation against the shipped schema? | E   | Changes how fields are expressed in C and E, not which gaps are closed. It must be settled jointly with decision 3.                      |
| OQ-10 | What inputs feed the fitness judgement — the unclassified share alone, or also open intervals, partial coverage and missing sign-offs?        | E   | Affects EC2's formula and denominator statement in every option.                                                                         |
| OQ-11 | Who sets the fitness threshold, and is it stored in the record or applied by the reader?                                                      | E   | Affects the stability of existing records under EC7. A reader-applied threshold is also workable.                                        |
| OQ-12 | Is there a size budget per record, given records are committed and every added field is permanent weight?                                     | E   | Determines sampling granularity in C, D and E.                                                                                           |
| OQ-13 | Is the viewer allowed to assume any field exists, or must it tolerate every record shape?                                                     | E   | Affects sequencing only. The Frame already settles the principle.                                                                        |

## Governance notes

- **Two published statements are already inaccurate against measured evidence.** Both need correcting in the same publish, whichever option wins. The design lifecycle document states the design metrics CLI captures actual runtime token deltas. Measured, no record carries any usage sample. The dev lifecycle document names a recorder script that does not exist under that name. That is also an altitude problem: a governance document naming a script filename is implementation detail.
- **The eventual product documentation sits above the implementation.** It should state what a record carries, what each field means, its formula and denominator, and its null semantics. It should not name the script that writes it, or the subcommand to run. It should not name the schema keyword expressing a constraint, or the collector a project must install.
- **Option D crosses the clearest boundary in the set.** It would require a downstream project to run Docker and adopt a container that ships through no distribution channel. Without both, the record stays incomplete.
- **Money in a committed record moves the positioning.** Any option converting tokens to money inside a record moves the harness toward the portfolio and cost dashboard position it currently and deliberately disclaims.
