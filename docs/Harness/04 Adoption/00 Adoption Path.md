---
id: ac73bb4d
type: Product Concept
title: Adoption Path
description: Map the end-to-end adoption path from first client conversation to continuous improvement, including how a project installs and launches the harness
tags:
  [
    adoption path,
    pre-sales,
    discovery,
    development,
    operate,
    improve,
    implementation-harness launch,
  ]
generated: { by: process:okf-migration, at: 2026-08-18T00:00:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Adoption Path

_From first client conversation to a continuously improving delivery platform._

```mermaid
flowchart LR
    SA["🧑‍💼 Pre-Sales\nEstimation · HLD sketch\nClient alignment"]:::phase
    D["🔍 Discovery\nBootstrap · HLD draft\nContext shaping"]:::phase
    DEV["⚙️ Development\n/design · /dev\nLive delivery"]:::phase
    OPS["📊 Operate\n/where-we-are · /war\nVisibility & audit"]:::phase
    IMPROVE["♻️ Improve\n/evolve reflect → /evolve adopt\nPatterns compound"]:::phase

    SA --> D --> DEV --> OPS --> IMPROVE
    IMPROVE -->|"next project\nstarts here"| SA

    classDef phase fill:#4A90E2,stroke:#2E5C8A,color:#fff
```

::: details Text version

1. Pre-Sales: estimation, HLD sketch, client alignment.
2. Discovery: bootstrap, HLD draft, context shaping.
3. Development: `/design` and `/dev`, live delivery.
4. Operate: `/where-we-are` and `/war`, visibility and audit.
5. Improve: `/evolve reflect` → `/evolve adopt`, patterns compound.
6. The next project starts again at Pre-Sales.

:::

---

## The Phases

| Phase                                          | When                           | What happens                                                                | Key output                                                                                                |
| ---------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **[Pre-Sales](01%20Pre-Sales.md)**             | Before contract · RFP response | Estimation · initial HLD sketch · client alignment                          | Scoped estimate · initial architecture · discovery ready                                                  |
| **[Discovery](02%20Discovery%20Phase.md)**     | Project kick-off               | Bootstrap + HLD draft + context shaping                                     | Repo with architecture, constraints, and backlog seeded                                                   |
| **[Development](03%20Development%20Phase.md)** | Active delivery                | `/design` and `/dev` cycles on real tickets                                 | Code + LLD + story archive per ticket                                                                     |
| **Operate**                                    | Ongoing                        | `/where-we-are` · `/war` audits · CloudWatch via MCP                        | Gap reports · WAF findings · delivery debt visible                                                        |
| **Improve**                                    | After any friction point       | `/evolve reflect` → `/evolve triage` → `/evolve validate` → `/evolve adopt` | Patterns adopted into the project's harness · shareable across projects via `patch harvest`/`patch apply` |

---

## Who Uses It

| Role                   | Entry point              | Primary benefit                                                                |
| ---------------------- | ------------------------ | ------------------------------------------------------------------------------ |
| **Solution Architect** | Discovery phase          | Client-ready HLD from conversations · scoped estimation · seamless dev handoff |
| **Tech Lead**          | Bootstrap + first `/dev` | Consistent agent behaviour from day one · no onboarding overhead per session   |
| **Developer**          | Per-ticket `/dev` cycle  | Scoped agent · approved plan gate · LLD written for you                        |
| **Project Manager**    | `/where-we-are`          | Delivery debt visible on demand · no retrospective needed to surface drift     |

---

## Getting Started

1. **Install the `implementation-harness` package** through one channel — plugin marketplace, npm install CLI, skills.sh, `gh skill` or Release ZIP ([Distribution → Install](<../09 Distribution/01 Install.md>))
2. **Open a session** and run `/implementation-harness launch` (`/artisyn:implementation-harness launch` for plugin installs)
3. **Answer the launch Q&A** — the harness generates skills, agents, CLAUDE.md, Engineering Guide, and HLD scaffold
4. **Run the first `/dev` cycle** on a real ticket — the workflow is live from session one

See **[01 SA Presales](01%20Pre-Sales.md)** for the pre-sales playbook, **[02 Discovery Phase](02%20Discovery%20Phase.md)** for the full discovery flow, and **[03 Development Phase](03%20Development%20Phase.md)** for day-to-day delivery.
