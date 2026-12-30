---
id: eab1759b
type: Product Concept
title: Implementation Harness — Lifecycle Overview
description: Summarize the four harness lifecycles, how they interact, and when to use each
tags: [lifecycle overview, dev, design, evolve, architecture]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:22Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Implementation Harness — Lifecycle Overview

_The four lifecycles, how they interact, and when to use each one._

---

## The four lifecycles

| Lifecycle        | Orchestrator            | Phases                                                                            |
| ---------------- | ----------------------- | --------------------------------------------------------------------------------- |
| **Dev**          | `/dev`                  | Plan → Implement → Test → Document                                                |
| **Design**       | `/design`               | Frame → Research → Evaluate → Solution → Review Gate → Address Feedback → Publish |
| **Skill**        | — (no orchestrator)     | Reflect → Triage → Draft → Validate → Adopt                                       |
| **Architecture** | — (standalone commands) | `/where-we-are` · `/war design` · `/war implementation`                           |

Each orchestrator runs its phases in order. Dev continues routine authorized work and pauses only for material decisions or required human actions; other lifecycles retain their own review gates. Individual phase commands (`/dev plan`, `/design frame`, etc.) run the requested stage or support resuming mid-flow.

---

## When to use which lifecycle

| Situation                                     | Use                                            |
| --------------------------------------------- | ---------------------------------------------- |
| Any ticket — feature, bug fix, chore          | Dev lifecycle always                           |
| Ticket is large, novel, or crosses containers | Design lifecycle first, then Dev               |
| Something surprised you during a ticket       | Evolve lifecycle (Reflect)                     |
| Observed harness friction                     | Evolve lifecycle (Triage)                      |
| End of sprint / before planning               | Architecture lifecycle (`/where-we-are`)       |
| After major HLD changes                       | Architecture lifecycle (`/war design`)         |
| Before a major release                        | Architecture lifecycle (`/war implementation`) |

**Design is optional.** Small, well-understood changes within a single container that introduce no new integrations or architecture decisions — skip Design, go straight to Dev.

A large plain-chat request, with no lifecycle run active, gets one question before any code. Large means it changes an approved HLD decision or NFR, spans containers, adds infrastructure or a third-party service, or changes many permanent docs. The assistant stops and asks once: design lifecycle, dev lifecycle with a ticket, or continue in chat. The developer picks.

---

## Cross-lifecycle invariants

- Follow each lifecycle's approval contract. Dev reuses existing authorization across routine phase transitions; unresolved material decisions still require human input.
- No code is written until the plan is approved and the architecture audit passes.
- Documentation is mandatory — tickets are not complete until `/dev document` has run.
- Architecture deviations approved at plan time are tracked through to the Document phase.
- Reflections are not optional ceremony — they are how conventions accumulate.

→ See `Engineering Guide/03 Engineer Role.md` for how engineers and AI divide responsibility within these lifecycles.

---

## Lifecycle interactions

```mermaid
flowchart TB
    TICKET(["🎫 Ticket"]):::ticket

    subgraph DESIGN ["  🎨 Design lifecycle (optional)  "]
        direction LR
        D1["Frame\nproblem + ECs"]:::design --> D2["Research\noptions via {resolved architect agent}"]:::design --> D3["Evaluate\nmatrix + recommend"]:::design --> D4["Solution\ncertainty artifacts"]:::design --> D5["Publish\nMR → docs → tickets"]:::design
    end

    subgraph DEV ["  🔨 Dev lifecycle  "]
        direction LR
        V1["Plan\n+ arch audit"]:::dev --> V2["Implement\nstep-by-step"]:::dev --> V3["Test\n+ PR review"]:::dev --> V4["Document\n+ deviations"]:::dev
    end

    subgraph SKILL ["  💡 Evolve lifecycle  "]
        direction TB
        S1["Reflect"]:::skill --> S2["Triage"]:::skill --> S3["Promote"]:::skill
    end

    WAR["🏛️ WAR Audit\n/war design · /war implementation\nIs the architecture sound?"]:::war
    WWA["📊 Where We Are\n/where-we-are\nDesigned vs implemented vs documented"]:::wwa

    TICKET -->|"large / novel"| DESIGN
    DESIGN -->|"Publish creates\nimpl tickets"| DEV
    TICKET -->|"routine"| DEV
    DESIGN -->|"feeds"| WAR
    DEV -->|"feeds"| WWA
    DEV -->|"surprises"| S1
    S3 -->|"updated skills"| DEV
    TICKET2(["🎫 New tickets"]):::ticket
    WAR -.->|"gap tickets"| TICKET2
    WWA -.->|"gap tickets"| TICKET2

    classDef ticket  fill:#2C3E50,stroke:#1A252F,color:#fff
    classDef design  fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef dev     fill:#1A6B3C,stroke:#14532d,color:#fff
    classDef skill   fill:#D97706,stroke:#B45309,color:#fff
    classDef war     fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef wwa     fill:#0E7490,stroke:#0c4a6e,color:#fff
```

::: details Text version

- A Ticket takes one of two routes:
  - Large or novel: the Design lifecycle (optional) runs Frame (problem and ECs) → Research (options through the resolved architect agent) → Evaluate (matrix and recommendation) → Solution (certainty artifacts) → Publish (MR, docs, tickets). Publish creates implementation tickets for the Dev lifecycle.
  - Routine: straight to the Dev lifecycle.
- The Dev lifecycle runs Plan (with architecture audit) → Implement (step by step) → Test (with PR review) → Document (with deviations).
- Surprises from Dev go to the Evolve lifecycle: Reflect → Triage → Promote. Promote returns updated skills to Dev.
- The Design lifecycle feeds the WAR Audit (`/war design` · `/war implementation`): is the architecture sound?
- The Dev lifecycle feeds Where We Are (`/where-we-are`): designed vs implemented vs documented.
- The WAR Audit and Where We Are both raise gap tickets as new tickets (dashed lines).

:::

---

→ `01 Dev Lifecycle.md` — Plan → Implement → Test → Document  
→ `02 Design Lifecycle.md` — Frame → Research → Evaluate → Solution → Review Gate → Address Feedback → Publish  
→ `03 Evolve Lifecycle.md` — Reflect → Triage → Draft → Validate → Adopt
→ `04 Architecture Lifecycle.md` — `/where-we-are` · `/war design` · `/war implementation`  
→ `05 Documents Flow.md` — how docs are born, graduate, and reach their permanent home
