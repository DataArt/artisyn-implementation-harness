---
id: 16606e23
type: Product Concept
title: Documents Flow
description: Show how documentation moves from ticket-scoped working files to its permanent home
tags: [documents flow, Stories, permanent docs, graduation pipeline, index.md navigation, archive]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:59Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Documents Flow

_How documentation is born, refined, and graduates to its permanent home._

---

## The pipeline

```mermaid
flowchart LR
    T(["🎫 Ticket"]):::ticket

    subgraph STORIES ["  📁 Stories/&lt;TICKET&gt;/ — working directory (ticket context only)  "]
        direction TB
        DESIGN["🎨 design/\n00 Frame · 01 Research\n02 Evaluate · Report.md"]:::design
        SOL["💡 solution/\nArchitecture · Design\nStack · Efforts"]:::solution
        IMPL["📋 impl/\nintent.md · 1-plan.md · 2-report.md"]:::impl
        DESIGN --> SOL
    end

    subgraph PERMANENT ["  🏛️ Permanent docs/ — project context (accumulates over time)  "]
        direction TB
        PCTX["🧠 docs/Harness/\nproduct-level docs"]:::pctx
        HLD["🗺️ Target Architecture (HLD)\naspirational design intent"]:::hld
        LLD["🔧 System Architecture (LLD)\ncurrent implementation detail"]:::lld
        EG["📖 Engineering Guide\noperational procedures"]:::eg
        README["📄 apps/*/README.md\nlocal dev quickstart"]:::readme
    end

    T --> STORIES
    SOL -->|"/design publish (Product)"| PCTX
    SOL -->|"/design publish (Project)"| HLD
    IMPL -->|"/dev document\narch deviations"| HLD
    IMPL -->|"/dev document\ncomponent detail"| LLD
    IMPL -->|"/dev document\noperational steps"| EG
    IMPL -->|"/dev document\nenv vars · targets"| README

    classDef ticket   fill:#2C3E50,stroke:#1A252F,color:#fff
    classDef impl     fill:#1A6B3C,stroke:#14532d,color:#fff
    classDef design   fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef solution fill:#D97706,stroke:#B45309,color:#fff
    classDef pctx     fill:#7C3AED,stroke:#5B21B6,color:#fff
    classDef hld      fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef lld      fill:#0E7490,stroke:#0c4a6e,color:#fff
    classDef eg       fill:#065F46,stroke:#064e3b,color:#fff
    classDef readme   fill:#4B5563,stroke:#374151,color:#fff
```

::: details Text version

- A Ticket opens `Stories/` + the ticket folder, the working directory for ticket context only. It holds:
  - `design/`: 00 Frame, 01 Research, 02 Evaluate, `Report.md`. It leads to `solution/`.
  - `solution/`: Architecture, Design, Stack, Efforts.
  - `impl/`: `intent.md`, `1-plan.md`, `2-report.md`.
- Permanent `docs/` holds the project context, which accumulates over time.
- `solution/` publishes into the permanent docs:
  - `/design publish` (Product) → `docs/Harness/`, the product-level docs.
  - `/design publish` (Project) → Target Architecture (HLD), the aspirational design intent.
- `impl/` publishes through `/dev document`:
  - Architecture deviations → Target Architecture (HLD).
  - Component detail → System Architecture (LLD), the current implementation detail.
  - Operational steps → Engineering Guide.
  - Env vars and targets → `apps/*/README.md`, the local dev quickstart.

:::

> _Context sources: Research and Evaluate phases read existing docs as context before producing options — Product designs read `docs/Harness/`, Project designs read `Target Architecture (HLD)/`. The track is resolved once in Frame (`patterns/context-resolution.md`) and recorded in `Report.md`'s `## Context` section. This read direction is not shown above to keep the pipeline readable._

---

## Graduation rules

> Applies from harness 4.2.0, which introduces OG schema v1.

| Lifecycle phase                   | Produces                                                        | Lives in                                                                                        | Mutability                                                       |
| --------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `/dev context`                    | `intent.md`                                                     | `Stories/<TICKET>/impl/`                                                                        | Confirmed proto-spec — open questions may be appended            |
| `/dev plan`                       | `1-plan.md`                                                     | `Stories/<TICKET>/impl/`                                                                        | Immutable after approval                                         |
| `/dev context`                    | `2-report.md` (skeleton)                                        | `Stories/<TICKET>/impl/`                                                                        | Living through the ticket                                        |
| `/dev implement`                  | Code commits                                                    | Codebase                                                                                        | —                                                                |
| `/dev document`                   | LLD updates                                                     | `System Architecture (LLD)/`                                                                    | Living                                                           |
| `/dev document`                   | Engineering Guide entries                                       | `Engineering Guide/`                                                                            | Living                                                           |
| `/dev document`                   | App README updates                                              | `apps/*/README.md`                                                                              | Living; recorded in `2-report.md`; not an operational graph node |
| `/dev document` (deviation path)  | Container or NFR updates within the active version              | `Target Architecture (HLD)/<active>/Containers/` or `<active>/Non-Functional Concerns/<Group>/` | Living                                                           |
| `/design evaluate`                | Recommendation + WAF assessment                                 | `Stories/<TICKET>/design/02 Evaluate.md` + `Report.md`                                          | Immutable in Story                                               |
| `/design solution`                | Certainty artifacts                                             | `Stories/<TICKET>/solution/`                                                                    | Immutable after Publish gate                                     |
| `/design publish` (Product track) | Product architecture content                                    | `docs/Harness/<resolved subfolder>`                                                             | Living — accumulates over the product lifetime                   |
| `/design publish` (Project track) | Updates reviewed by `{resolved architect agent}` (max 2 passes) | `docs/Target Architecture (HLD)/<resolved subfolder>`                                           | Living post-merge                                                |
| `/dev document` (archive)         | Full Story folder                                               | `Stories/archive/`                                                                              | Archived. Body frozen; only OG `migrate` may edit frontmatter    |
| `/where-we-are` · `/war-*`        | Architecture audit snapshots                                    | `LLD/where-we-are/` or `HLD/WAR/<version>/`                                                     | Append-only — see Architecture Lifecycle invariants              |

---

## Lifecycle of a doc

> Applies from harness 4.2.0, which introduces OG schema v1.

**Creation** — delivery docs are born in `Stories/<TICKET>/` as working drafts. No doc goes directly to HLD, LLD, or the Engineering Guide without passing through a ticket.

**Graduation** — content graduates at two points: during `/dev document` (implementation outcomes) and during `/design publish` (design outcomes). Only settled outcomes graduate — rationale, comparisons, and open questions stay in the Story. Where an implementation change lands (HLD vs LLD) is determined by the HLD/LLD placement matrix in `dev/references/06-document.md`: HLD hit → update the relevant HLD doc and record detail in the LLD; HLD miss → create a minimal new HLD entry and capture full detail in the LLD. Design graduation is track-routed, resolved once in Frame and recorded in `Report.md`'s `## Context` section: Product lands in `docs/Harness/`; Project lands in `Target Architecture (HLD)/`.

**Update** — permanent docs (HLD, LLD, Engineering Guide) are updated by subsequent tickets, not by reopening the original Story.

**Supersession** — HLD is versioned. Creating a new version is a human and business decision — the lifecycle never creates one automatically. When the team decides to cut a new version, the old version folder is kept as history and the README router is updated to point to the new active version. In-progress deviations always land in the current active version.

**Archival** — Stories are archived after doc consistency review, evidence-backed terminal resolutions in the single Review Findings ledger, and passing required acceptance/checks. Routine LLD lag is a doc-update task; deviation auditing compares implementation to HLD only. Approved and archived stories are read-only references. One exception: OG `migrate` may edit their frontmatter; their body never changes.

**Navigation** — writers keep the folder `index.md` bullets current, where the folder has one, when they add, rename, move or remove a doc. Every `index.md` except `docs/index.md` holds no prose and no frontmatter; a bundle root `index.md` carries only `okf_version`. `@docs-writer` creates a missing bundle root `index.md` when it writes the first doc into that bundle. See [Knowledge Base Format](<../07 Operational Graph/05 Knowledge Base Format.md>).

---

## Plain English acceptance

`docs-writer` checks changed Markdown before handing it back for review.
The writer reports remaining diagnostics or explains why the checker could not run.
The project procedure is in [Documents Flow in the Engineering Guide](<../../Engineering Guide/Lifecycles/05 Documents Flow.md#plain-english-acceptance>).

---

## What does NOT graduate

| Content type                       | Stays in                                        |
| ---------------------------------- | ----------------------------------------------- |
| Rationale, trade-offs              | `Stories/<TICKET>/design/02 Evaluate.md`        |
| Rejected alternatives              | `Stories/<TICKET>/design/02 Evaluate.md`        |
| Open questions                     | `Stories/<TICKET>/design/02 Evaluate.md`        |
| WAF assessment                     | `Stories/<TICKET>/design/Report.md` WAF section |
| Implementation notes (2-report.md) | `Stories/<TICKET>/impl/2-report.md`             |
| Exploration drafts                 | `Stories/<TICKET>/design/`                      |

## Harness improvement artifacts

Evolve reflections and candidate reports live in provider-local reflections/ and
evolve/ directories. Candidate evidence remains there; /evolve adopt integrates
validated skills, agents and conventions into their recorded destinations. See
[the Evolve lifecycle](03%20Evolve%20Lifecycle.md).
