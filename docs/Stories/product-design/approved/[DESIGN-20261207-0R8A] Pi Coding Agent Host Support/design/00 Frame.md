---
id: f6336816
type: Design Frame
title: DESIGN-20261207-0R8A — Pi Coding Agent Host Support
description: Frames the problem, success criteria and boundaries for adding pi as a supported host of the implementation-harness package
tags: [implementation-harness, pi, host support, adapters, distribution]
generated: { by: process:design-frame, at: 2026-12-07T10:20:00Z }
updated: { by: process:design-frame, at: 2026-12-07T10:45:00Z }
---

# DESIGN-20261207-0R8A — Pi Coding Agent Host Support

## Problem

Pi has no supported install, no launch command and no runtime procedures in the `implementation-harness` package.

The package supports three hosts: Claude Code, Codex and Copilot CLI.
Each host has a provider entry in `canonical/manifest.json`.
Each host also has eight runtime procedures in `canonical/adaptors/<host>/`.
The eight are browser, context, credentials, delegation, interaction, planning, review and task-tracking.

Pi (pi.dev, `@earendil-works/pi-coding-agent`) is a minimal open-source terminal coding agent.
The team now uses it. Version 1.8.0 was verified locally.
The compatibility guide says other tools "require a separately implemented and verified adapter; this package does not claim support for them".

Some overlap exists by accident.
Pi discovers `.agents/skills/`, which is the Codex skills folder.
Pi also reads `AGENTS.md` and `CLAUDE.md`.
This overlap is untested and unclaimed.

Pi lacks four capabilities the lifecycles rely on:

| Capability          | Lifecycle use                         | Pi 1.8.0 offer                  |
| ------------------- | ------------------------------------- | ------------------------------- |
| Native subagents    | Delegation and independent review     | Extension example `subagent/`   |
| Task tracking       | Native mirror of workflow progress    | Extension example `todo.ts`     |
| Plan mode           | Proposal and persisted-plan sign-offs | Extension example `plan-mode/`  |
| Structured ask-user | Developer questions and approvals     | Extension example `question.ts` |

Why now: the developer adopted pi as a harness host.
The roadmap requires every host claim to have tested host/version results.

**Current state:**

```mermaid
graph TD
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    subgraph Package["implementation-harness package"]
        PKG[canonical/manifest.json]
        CL[provider claude]
        CX[provider codex]
        CP[provider copilot]
    end

    PKG --> CL
    PKG --> CX
    PKG --> CP

    PI[pi host 1.8.0]
    OVL[".agents/skills + AGENTS.md overlap"]
    MISS["missing: subagents, task tracking, plan mode, ask-user"]

    CX --> OVL
    PI -. unclaimed .-> OVL
    PI --> MISS

    class PKG primary
    class CL,CX,CP secondary
    class PI external
    class OVL store
    class MISS problem
    style Package fill:#F7F9FC,stroke:#4A90D9,color:#2C5F8A
```

## Success

### Known ECs

- EC1: A project can install the harness for pi and run its launch command from pi.
- EC2: The Dev, Design and Evolve lifecycles run end to end in pi. Each runtime capability is native or has a documented fallback. The capabilities are delegation, task tracking, planning, interaction, context, review, browser and credentials.
- EC3: Credentials stay out of the project. Pi auth lives in `~/.pi/agent/auth.json` or provider env vars. Project config (`.pi/settings.json`, `.pi/mcp.json`) holds no literal secrets.

### Proposed ECs

- [proposed] EC4: Multi-provider installs keep working. Adding pi next to Claude, Codex or Copilot does not duplicate or break skills. Pi also discovers `.agents/skills/`. On a name collision, pi keeps the first skill it finds and warns.
- [proposed] EC5: A live smoke run on a recorded pi version backs the support claim. The run covers context loading, delegation, approval, checks and resumption, per the roadmap host smoke-test rule. Deterministic e2e covers the new manifest entry and the rendered files.
- [proposed] EC6: Independent review stays independent. When pi has no subagent capability, the procedure records review as incomplete. It then routes to the human gate. Self-review is never labelled independent review.
- [proposed] EC7: Project trust is explicit. The install and launch docs tell the user that pi loads `.pi/` resources only after project trust. Nothing the harness ships needs trust to be bypassed.

## Decisions

Confirmed by the developer at Frame Step 2 (2026-12-07).

| #   | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Why it's independent                                                                                                                                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Pi adapter.** How the harness maps onto pi. It covers two linked choices. Install layout: where pi's files land. Option A: a dedicated `pi` provider entry (`.pi/skills`, `.pi/APPEND_SYSTEM.md`, `.pi/settings.json`, `.pi/mcp.json`, an agents folder). Option B: reuse the Codex layout pi already discovers (`.agents/skills`, `AGENTS.md`). Option C: a hybrid of both. Capability gap strategy: how the four missing capabilities are covered (subagents, task tracking, plan mode and ask-user). Option A: fallback-only runtime procedures (progress tracked in the report, review dispatched by the orchestrator or done by a human, questions asked in prose). Option B: ship pi extensions with the package. Option C: require third-party extensions the user installs. | It is one decision because shipping extensions needs `.pi/extensions`, and that needs the dedicated layout. So the two choices cannot be approved apart. It is independent of row 2 because it is about runtime behaviour and installed files, not how a release reaches the project. |
| 2   | **Channel for pi users.** How pi users get the package. Option A: the existing channels with `--provider pi` (npm or ZIP install CLI, skills.sh, `gh skill`). Option B: a native pi package (`pi install git:github.com/DataArt/artisyn-implementation-harness@vX` or `npm:`). Option C: both. A native pi package would be a sixth channel. That changes the "five channels" definition in the Terminology registry, the Harness Release Pipeline and the CLAUDE.md container table.                                                                                                                                                                                                                                                                                                 | It touches the Harness Release Pipeline and the channel docs. It has its own tradeoffs: version pinning, trust and the release lane. It stands whatever adapter choices are made.                                                                                                     |

## Boundaries

**In scope:**

- Pi provider mapping in the canonical manifest.
- Pi runtime procedures (`adaptors/pi`).
- Install CLI option `--provider pi`.
- Launch and invocation syntax for pi (`/skill:implementation-harness launch`).
- How harness role agents are represented for pi.
- The channel pi users install from.
- Docs updates: `docs/Harness/09 Distribution/` and the AI Coding Tool Compatibility guide.
- E2E coverage.

**Out of scope:**

- Changing pi itself or upstreaming to pi.
- Model or provider choice inside pi.
- Support for other new hosts (Cursor, Gemini, Kiro).
- Rewriting lifecycle skills beyond host-neutral wording fixes.
- Shared team credentials management.

## Constraints

| Constraint                                                                                                                                 | Source                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| One canonical manifest and source. Installed files are editable project artifacts. Harvest/apply reconciles them. No continuous generator. | `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`                                             |
| Release goes only through the Harness Release Pipeline to five channels. Each PR stamps the version with `yarn harness:version`.           | `docs/Harness/09 Distribution/`                                                                         |
| No credentials in the repo. Region is never hardcoded.                                                                                     | `docs/Engineering Guide/01 Conventions.md`                                                              |
| Pi loads `.pi/` and `.agents/skills` only after project trust.                                                                             | pi 1.8.0 `configuration.md`                                                                             |
| Pi ignores `allowed-tools` in skill frontmatter. Role tool scopes are instruction-only, as for Codex and Copilot.                          | pi 1.8.0 `skills.md`                                                                                    |
| Pi extensions are executable TypeScript. Shipping any adds supply-chain and security-scan scope.                                           | pi 1.8.0 `extensions.md`; `docs/Harness/08 Security Scan`                                               |
| Precedent: approved design DESIGN-20261115-CO1T set the channels and per-host install commands.                                            | `docs/Stories/product-design/approved/[DESIGN-20261115-CO1T] Harness Distribution and Release Channels` |

## Links

- Ticket: DESIGN-20261207-0R8A (local ID, no tracker issue)
- Related tickets: DESIGN-20261115-CO1T
- Reference docs:
  - `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`
  - `docs/Harness/09 Distribution/00 Overview.md`
  - `docs/Harness/09 Distribution/01 Install.md`
  - `docs/Harness/06 Roadmap/01 Harness Roadmap.md`
  - `skills/implementation-harness/canonical/manifest.json`
  - pi 1.8.0 docs: `skills.md`, `configuration.md`, `packages.md`, `extensions.md`
