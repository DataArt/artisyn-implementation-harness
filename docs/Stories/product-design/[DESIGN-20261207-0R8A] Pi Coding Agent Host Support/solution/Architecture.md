---
id: dad7d61c
type: Solution Architecture
title: 'DESIGN-20261207-0R8A — Architecture: Pi Coding Agent Host Support'
description: Integrated solution record for adding pi as the fourth host of the implementation-harness package, with install targets, flows and decisions AD-1 to AD-15
tags:
  [
    implementation-harness,
    pi,
    host support,
    provider,
    launch,
    install CLI,
    patch,
    solution architecture,
  ]
generated: { by: process:design-solution, at: 2026-12-07T13:30:00Z }
updated: { by: process:design-solution, at: 2026-12-07T15:00:00Z }
---

# DESIGN-20261207-0R8A — Architecture: Pi Coding Agent Host Support

Pi (pi.dev, `@earendil-works/pi-coding-agent`) becomes the fourth host of the `implementation-harness` package, as a dedicated provider with its own runtime procedures.
Pi users install through the existing five channels.
The supported pi version is the one the live smoke records. Design spikes used pi 1.8.0.

## Install targets

Launch renders pi files from the same canonical sources as the other three hosts. New elements are green.
The view is at container level inside one consumer project.
Pi reads every `.pi/*` resource only after project trust. It loads `AGENTS.md` without trust, because context files need none.

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef newel fill:#2E8B57,stroke:#1B5E3A,color:#fff

    subgraph Canonical["implementation-harness package: canonical sources"]
        MAN["canonical/manifest.json<br/>+ providers.pi"]
        TPL[skill templates + role agents]
        ACL[adaptors/claude]
        ACX[adaptors/codex]
        ACP[adaptors/copilot]
        API["adaptors/pi (new)"]
    end

    LAUNCH["launch<br/>renders per selected provider"]

    subgraph Project["consumer project outputs"]
        OCL[".claude/… + CLAUDE.md"]
        OCX[".agents/skills + .codex/…"]
        OCP[".github/…"]
        PSK[".pi/skills"]
        PAG[".pi/agents"]
        PSE[".pi/settings.json"]
        PMC[".pi/mcp.json"]
        PRT[".pi/harness-runtime"]
        AGM["AGENTS.md (shared with Codex)"]
    end

    PI["pi host"]

    MAN --> LAUNCH
    TPL --> LAUNCH
    ACL --> LAUNCH
    ACX --> LAUNCH
    ACP --> LAUNCH
    API --> LAUNCH
    LAUNCH --> OCL
    LAUNCH --> OCX
    LAUNCH --> OCP
    LAUNCH --> PSK
    LAUNCH --> PAG
    LAUNCH --> PSE
    LAUNCH --> PMC
    LAUNCH --> PRT
    LAUNCH --> AGM
    PI -- "after project trust" --> PSK
    PI -- "after project trust" --> PAG
    PI -- "after project trust" --> PSE
    PI -- "after project trust" --> PMC
    PI -- "after project trust" --> PRT
    PI -- "no trust needed" --> AGM

    class MAN,TPL primary
    class ACL,ACX,ACP secondary
    class LAUNCH primary
    class OCL,OCX,OCP store
    class API,PSK,PAG,PSE,PMC,PRT,AGM newel
    class PI external
    style Canonical fill:#F7F9FC,stroke:#4A90D9,color:#2C5F8A
    style Project fill:#F7FCF5,stroke:#5A8A5A,color:#2D4A2D
```

Every changed part is owned by `@implementation-harness`. Source lives in `skills/implementation-harness/`; tests live in `apps/implementation-harness-e2e/`.

| Part                        | Path                                                                                      | Change                                                                                                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical manifest          | `canonical/manifest.json`                                                                 | New `providers.pi` entry                                                                                                                                                  |
| Canonical settings          | `canonical/settings.json`                                                                 | New `pi` key                                                                                                                                                              |
| Provider constants          | `scripts/lib/constants.mjs`                                                               | `PROVIDER_NAMES` gains `pi`; `INVOCATION_PREFIX_RE` accepts a multi-character prefix such as `/skill:`. `scripts/lib/manifest.mjs` only imports both.                     |
| Skill folders               | `scripts/lib/state-root.mjs`                                                              | `PROVIDER_SKILL_FOLDERS` gains `.pi/skills`                                                                                                                               |
| Agent renderer              | `scripts/lib/agent-format.mjs`                                                            | Pi branch in `renderAgent` (AD-8)                                                                                                                                         |
| MCP renderer                | `scripts/lib/mcp-config.mjs`                                                              | Pi branch in `renderConfig` (AD-11)                                                                                                                                       |
| Launch receipt              | `scripts/materialize-launch.mjs`                                                          | Records the dropped tools per agent as `dropped_tools` in `materialization.json` (AD-8, AD-15)                                                                            |
| Launch verification         | `scripts/finalize-launch.mjs`                                                             | Writes a `verified_at` UTC timestamp to `verification.json`, which picks the latest verified launch run (AD-13)                                                           |
| Launch planner              | `scripts/plan-provider-launch.mjs`                                                        | `planInstructions()` plans one shared `AGENTS.md` for Codex and pi (AD-4); adds the `.pi/settings.json` skill exclusion entries (AD-5)                                    |
| Docs-writer row refresh     | `scripts/refresh-docs-writer-row.mjs`                                                     | Refreshes the docs-writer row keyed by host (AD-4)                                                                                                                        |
| Root instructions interface | `canonical/root-instructions/INTERFACE.md`                                                | Host-specific values per host and one docs-writer row per host in the Agents table (AD-4)                                                                                 |
| Runtime procedures          | `canonical/adaptors/pi/` (new)                                                            | Eight procedures: browser, context, credentials, delegation, interaction, planning, review, task-tracking                                                                 |
| Host capabilities           | `references/host-capabilities.md`                                                         | Pi row: read `canonical/adaptors/pi/` when the host is pi                                                                                                                 |
| Launch references           | `references/launch/01a-launch-plan.md`, `02-launch-questions.md`, `01b-launch-install.md` | Pi in the plan, pi in the Q6 provider list, pi files under Block C                                                                                                        |
| Provider launch             | `references/launch/08-provider-launch.md`                                                 | New `## Pi` section: rendered pi files, skill exclusion rule, shared `AGENTS.md` rule                                                                                     |
| Patch references            | `references/patch/04-patch-harvest.md`, `05-patch-apply.md`, `06-patch-state.md`          | Pi harvest and apply rules (AD-15); host-keyed docs-writer row refresh in `05-patch-apply.md` (AD-4)                                                                      |
| install CLI                 | `bin/lib/providers.mjs`, `bin/artisyn-implementation-harness.mjs`                         | `pi` provider (`dir: .pi`, `skills: .pi/skills`, prefix `/skill:`); detection order claude, pi, codex, copilot; `update` and `doctor` hints per recorded provider (AD-13) |
| Tests                       | `apps/implementation-harness-e2e/src/tests/unit/`                                         | New `pi-provider.spec.ts` (mirrors `copilot-provider.spec.ts`); updates to `provider-config.spec.ts`, `provider-launch.spec.ts`, patch-state tests and install CLI tests  |

## Install and launch from pi

A developer installs through one channel, trusts the project in pi, then runs launch.
The red block is the untrusted-project failure and its recovery.

```mermaid
sequenceDiagram
    box rgb(232,244,253) Developer side
        actor Dev as Developer
        participant Ch as Channel
    end
    box rgb(240,247,238) Consumer project
        participant Pi as pi host
        participant L as launch skill
        participant Out as .pi/* + AGENTS.md
    end

    Dev->>Ch: install CLI --provider pi, skills.sh, or gh skill / ZIP
    Ch-->>Dev: package placed (.pi/skills, .agents/skills or .github/skills)
    Dev->>Pi: start pi in the project
    Pi-->>Dev: project trust prompt
    alt project not trusted
        rect rgb(255,240,240)
            Pi-->>Dev: no project skills loaded
            Dev->>Pi: /trust, then /reload
        end
    end
    Dev->>Pi: /skill:implementation-harness launch
    Note over Dev,Pi: package outside a folder pi scans:<br/>pi --skill #lt;path-to-package#gt; "/skill:implementation-harness launch"
    Pi->>L: run launch
    L->>L: read references/host-capabilities.md, then adaptors/pi
    L->>Out: render skills, agents, settings, mcp, runtime, AGENTS.md
    opt rendered lifecycle skill in .agents/skills, already or from this plan
        rect rgb(240,247,238)
            L->>Out: planner adds "!**/.agents/skills/#lt;name#gt;/**" to .pi/settings.json skills
        end
    end
    L-->>Dev: launch report, next steps: trust the project, /reload
```

| Channel                                                         | Where the package lands                                     | How launch starts in pi                                                                   |
| --------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| install CLI from npm, `--provider pi`                           | `.pi/skills/implementation-harness/`                        | `/skill:implementation-harness launch`                                                    |
| install CLI from the Release ZIP, `--channel zip --provider pi` | `.pi/skills/implementation-harness/`                        | `/skill:implementation-harness launch`                                                    |
| Release ZIP unzipped by hand into `.pi/skills/`                 | `.pi/skills/implementation-harness/` (pi finds it directly) | `/skill:implementation-harness launch`                                                    |
| Release ZIP unzipped elsewhere                                  | That folder                                                 | `pi --skill <path-to-package> "/skill:implementation-harness launch"`                     |
| skills.sh                                                       | `.agents/skills/implementation-harness/` (pi reads it)      | `/skill:implementation-harness launch`                                                    |
| `gh skill`                                                      | `.github/skills/implementation-harness/`                    | `pi --skill .github/skills/implementation-harness "/skill:implementation-harness launch"` |
| plugin marketplace                                              | Not available for pi                                        | —                                                                                         |

Pi users update by refreshing through their channel, then running `/skill:implementation-harness patch apply`.
The `pi --skill <path>` start applies only to folders pi never scans: `.github/skills/` and a ZIP unzipped outside the project's skill folders.

## Capability detection at runtime

Each pi procedure checks which tools the session exposes, then uses the native tool or the documented fallback. Delegation and review are the examples below.

```mermaid
flowchart TD
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    subgraph Delegation["delegation path"]
        D["pi delegation procedure"]
        DQ1{"subagent tool exposed?"}
        DC["child process with role<br/>from .pi/agents/&lt;role&gt;.md<br/>agentScope: both"]
        DQ2{"child sees project resources?<br/>saved /trust"}
        DR["role runs in the child"]
        DF["fallback reason recorded"]
        DI["docs-writer role applied inline (recorded)<br/>or orchestrator does the work (recorded)"]
    end

    subgraph Review["review path"]
        V["pi review procedure"]
        VQ{"subagent tool exposed<br/>and child trusted?"}
        VR["independent review recorded"]
        VP["review check recorded pending<br/>or blocked, with evidence"]
        H["human gate"]
    end

    D --> DQ1
    DQ1 -- yes --> DC --> DQ2
    DQ2 -- yes --> DR
    DQ2 -- no --> DF --> DI
    DQ1 -- no --> DI
    V --> VQ
    VQ -- yes --> VR
    VQ -- no --> VP --> H

    class D,V primary
    class DQ1,DQ2,VQ secondary
    class DC external
    class DR,VR store
    class DF,DI,VP problem
    class H external
    style Delegation fill:#F7F9FC,stroke:#4A90D9,color:#2C5F8A
    style Review fill:#F7FCF5,stroke:#5A8A5A,color:#2D4A2D
```

| Procedure     | Detects                         | Native use                                          | Fallback                                                                                           |
| ------------- | ------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| task-tracking | todo-style tool                 | Mirrors stage units; the report stays authoritative | The report is the tracker                                                                          |
| interaction   | question or questionnaire tool  | Structured choices                                  | One combined question in prose, then wait                                                          |
| planning      | plan-mode command or tool       | Read-only proposal only                             | Documented planning-only fallback; plan persisted in the report                                    |
| delegation    | subagent tool                   | Role from `.pi/agents/<role>.md`                    | `@docs-writer` role applied inline and recorded; other roles done by the orchestrator and recorded |
| review        | subagent tool and trusted child | Independent reviewer                                | Review check recorded `pending` (or `blocked`) with evidence, routed to the human gate             |

## Decisions

| #     | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Consequence                                                                                                                                                                                                                                                                                                          | Verification                                                                                                                                                                                                                 |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AD-1  | Pi is a dedicated fourth provider in the canonical manifest, with its own runtime procedures in `canonical/adaptors/pi/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Launch renders pi files from the same canonical sources as the other three hosts. Harvest and apply reconcile them under the pi rules in AD-15.                                                                                                                                                                      | Unit test of the manifest entry and rendered file set (`pi-provider.spec.ts`).                                                                                                                                               |
| AD-2  | Pi install layout: skills `.pi/skills/<name>/SKILL.md`; agents `.pi/agents/<name>.md`; instructions `AGENTS.md`; settings `.pi/settings.json`; MCP `.pi/mcp.json`; runtime `.pi/harness-runtime/` with `runtimeSource: adaptors/pi`; `agentFormat: markdown`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | All project-level pi resources sit under `.pi/`, except `AGENTS.md`.                                                                                                                                                                                                                                                 | Rendered-path assertions in e2e.                                                                                                                                                                                             |
| AD-3  | The pi invocation prefix is `/skill:`, for example `/skill:implementation-harness launch` and `/skill:dev GH-42`. The manifest validator accepts prefixes of 1 to 8 non-space characters.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Shared docs render `/skill:<name>` for pi.                                                                                                                                                                                                                                                                           | Validator unit test; rendered-doc assertion.                                                                                                                                                                                 |
| AD-4  | Pi's instructions file is `AGENTS.md`, shared with Codex. When Codex and pi are both selected, `planInstructions()` in `scripts/plan-provider-launch.mjs` plans `AGENTS.md` as one shared output recorded with `providers: [codex, pi]`, like shared config outputs. With pi alone, `AGENTS.md` belongs to pi only. The shared file states each host-specific value per host: invocation form (Codex `$<name>`, pi `/skill:<name>`), skills path (`.agents/skills`, `.pi/skills`), agents path (`.codex/agents`, `.pi/agents`) and one docs-writer row per host in the Agents table (`canonical/root-instructions/INTERFACE.md`). `scripts/refresh-docs-writer-row.mjs` and `references/patch/05-patch-apply.md` refresh the docs-writer row keyed by host. Claude keeps `CLAUDE.md`. Pi loads one context file per folder, `AGENTS.md` before `CLAUDE.md`.                                                                                                                                                                                         | `assertNoDuplicateTargets()` does not fire for a Codex+pi install. A shared file is edited once per host row, never twice on one row.                                                                                                                                                                                | e2e: a Codex+pi render produces one `AGENTS.md` with both hosts' values and one docs-writer row per host; a Claude+pi render produces both files; refresh unit test edits each host row once.                                |
| AD-5  | Whenever pi is selected, the launch planner adds one `.pi/settings.json` `skills` entry `!**/.agents/skills/<name>/**` for each rendered lifecycle skill that already exists in `.agents/skills/`, or that this same plan renders there (Codex selected). The names in pi's render set decide the exclusion, whoever owns the `.agents/skills` copy; a same-name copy would lose to `.pi/skills` anyway. It never excludes names outside pi's render set, and never excludes `implementation-harness`. An existing `.pi/settings.json` that differs from the rendered one is a reserved derivation, reconciled under `references/launch/01b-launch-install.md` Block C. `patch apply` re-evaluates the entries: it adds entries for new rendered skills and removes entries for skills no longer rendered.                                                                                                                                                                                                                                          | Pi stops loading duplicate lifecycle skills from `.agents/skills`. Other `.agents/skills` skills stay visible. The package stays findable wherever a channel placed it, so `/skill:implementation-harness launch` and `patch apply` always resolve. When two package copies exist, `.pi/skills` wins the name clash. | Spike-proven on pi 1.8.0 (per-skill exclusions hide only the named folders; `.pi/skills` wins a clash); e2e asserts the entries; live smoke checks for no collision warning on rendered lifecycle skills.                    |
| AD-6  | Capability strategy is fallback-first with detection. Each pi procedure checks the tools the session exposes: subagent tool for delegation and review, todo tool for tracking, question tool for interaction, plan-mode command for planning. A present tool is used. An absent tool triggers the fallback in the table above.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Lifecycles never stall in pi. Native capability use varies only with the session's tools. Self-review is never labelled independent.                                                                                                                                                                                 | Procedure unit checks (wording and coverage); live smoke covers context loading, delegation-or-fallback, approval, checks and resumption.                                                                                    |
| AD-7  | The package ships no pi extensions. The compatibility guide names the capabilities the procedures detect. It states that extensions are optional, user-installed and unverified by the harness.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | No executable artifact class is added. Security Scan scope is unchanged.                                                                                                                                                                                                                                             | Doc review at Publish.                                                                                                                                                                                                       |
| AD-8  | Role agents render to `.pi/agents/<name>.md` with frontmatter `name`, `description` and `tools`, and no `model`. Tool names map Read→read, Grep→grep, Glob→find, Bash→bash, Edit→edit, Write→write. Unknown tools are dropped and listed in the launch report. `scripts/materialize-launch.mjs` records them per agent as `dropped_tools` in the launch receipt (`materialization.json`). The pi `delegation.md` passes `agentScope: "both"` when the subagent tool supports it. The orchestrator never answers or auto-confirms the subagent extension's project-agent confirmation prompt. The developer's answer to that prompt never counts as approval for a lifecycle gate.                                                                                                                                                                                                                                                                                                                                                                   | Roles become active once a subagent extension that reads `.pi/agents` is present.                                                                                                                                                                                                                                    | Rendered-agent assertions; the launch receipt records `dropped_tools` per agent; procedure unit check for the prompt rule; smoke with and without a subagent tool.                                                           |
| AD-9  | Tool scope in pi: a subagent extension enforces built-in tool lists for delegated roles. MCP tools and bash sub-commands (for example `gh issue` only) stay instruction-only. Pi ignores skill `allowed-tools`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | The compatibility guide states this partial enforcement exactly.                                                                                                                                                                                                                                                     | Doc review at Publish.                                                                                                                                                                                                       |
| AD-10 | Every harness resource pi loads from `.pi/*` and `.agents/skills` needs project trust. `AGENTS.md` loads without trust. Docs tell users to trust the project through the interactive prompt or `/trust`. Subagent child processes load project resources only with a saved `/trust` decision or `--approve`. The delegation procedure never adds `--approve` to a child process. `--approve` is only the developer's or the live smoke's explicit decision. The procedure checks child trust and records the fallback reason when roles cannot see project skills.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Nothing the harness ships bypasses trust.                                                                                                                                                                                                                                                                            | Doc review; procedure unit check; smoke procedure.                                                                                                                                                                           |
| AD-11 | Pi model credentials live only in `~/.pi/agent/auth.json` or provider environment variables. `.pi/mcp.json` has a top-level `mcpServers` object, the same shape as `.mcp.json`. stdio servers carry `command`, `args` and `env` with `${VAR}` values. HTTP servers carry `url` and `headers`, with bearer tokens as `"Authorization": "Bearer ${VAR}"`. The harness never writes `auth`, `oauth` secrets or `!command` values.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | No secrets in the project.                                                                                                                                                                                                                                                                                           | The `mcp-config.mjs` pi branch test and a rendered-file assertion check this shape; existing secret scan.                                                                                                                    |
| AD-12 | Pi users install through the existing five channels. The install CLI (npm, Release ZIP) gains `--provider pi` and `.pi/` detection. skills.sh needs no change. A package in a folder pi never scans starts with `pi --skill <path-to-package> "/skill:implementation-harness launch"`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Channel count, attestation, release lane and install contract are unchanged.                                                                                                                                                                                                                                         | install CLI unit tests; live smoke of one install CLI install and one `pi --skill` start.                                                                                                                                    |
| AD-13 | The install CLI gains the `pi` provider and `.pi/` detection. Detection order is claude, pi, codex, copilot: `.pi/` is checked before `.agents/`, because `.agents/` is the shared Agent Skills folder, not a Codex-only marker. Flags win over detection. `init` places the package for the first selected provider only. Launch renders every selected provider from that one package. `update` and `doctor` print the next-step command for every provider in the latest verified launch run's receipt, in that provider's syntax. The receipt is `providers` in `.harness/state/launch/runs/<id>/materialization.json`, written by `scripts/materialize-launch.mjs`. The latest verified launch run is the run whose `verification.json` has the newest `verified_at` UTC timestamp, written by `scripts/finalize-launch.mjs`. With no launch receipt yet, they print a hint for every host that reads the package's folder: for `.agents/skills/` that is both Codex (`$implementation-harness …`) and pi (`/skill:implementation-harness …`). | The install contract and the single `path` in `package.local.json` are unchanged. A pi user whose package sits in `.agents/skills/` sees `/skill:implementation-harness patch apply`.                                                                                                                                | install CLI unit tests for detection order, first-provider placement and per-provider hints from the newest verified receipt, and one hint per reading host in the no-receipt fallback (Codex and pi for `.agents/skills/`). |
| AD-14 | Pi becomes a supported host only after a live smoke run on a recorded pi version, plus deterministic e2e for the manifest entry and rendered files. The smoke covers context loading, delegation-or-fallback, approval, checks and resumption. The compatibility guide records the tested pi version.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | EC5 is met. The claim is re-checked on each pi minor release.                                                                                                                                                                                                                                                        | Smoke record attached to the implementation story.                                                                                                                                                                           |
| AD-15 | Harvest and apply follow pi-specific rules, like the Copilot rules in `references/patch/06-patch-state.md`. Harvest maps pi tool names in `.pi/agents/*.md` back through the tool map (read→Read, edit→Edit, write→Write, find→Glob, grep→Grep, bash→Bash) and never promotes pi names into canonical agents. Harvest reads `dropped_tools` from the launch receipt (`materialization.json`), so tools that launch dropped (AD-8) are not harvested as deletions. Harness-owned `skills` exclusion entries in `.pi/settings.json` are never harvested into `canonical/settings.json`. The shared `AGENTS.md` record carries `providers: [codex, pi]`. The rules live in `references/patch/04-patch-harvest.md`, `05-patch-apply.md` and `06-patch-state.md`.                                                                                                                                                                                                                                                                                        | Pi outputs round-trip through harvest and apply without leaking pi names, dropped-tool deletions or exclusion entries into canonical sources.                                                                                                                                                                        | Patch-state unit tests, one per rule; the harvest test ignores the tools listed in `dropped_tools`.                                                                                                                          |

## Fit with the provider model

Pi plugs into the existing provider model without changing its shape.

| Existing element                                                                   | Change for pi                                                                             |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Provider table in `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`      | Gains a pi column                                                                         |
| Launch and patch flows (`launch`, `patch harvest`, `patch prepare`, `patch apply`) | Same steps; pi is one more selected provider, with the pi harvest and apply rules (AD-15) |
| `.harness/state/`                                                                  | Layout unchanged; the shared `AGENTS.md` record carries `providers: [codex, pi]`          |
| Five channels and the Harness Release Pipeline                                     | Unchanged                                                                                 |

## Quality obligations

The WAF review found no P1 items. Implementation carries four P2 obligations:

| P2 obligation                                                        | Decision |
| -------------------------------------------------------------------- | -------- |
| Prefix validator accepts `/skill:`                                   | AD-3     |
| Detection precedence and first-provider placement in the install CLI | AD-13    |
| Partial tool-scope wording in the compatibility guide                | AD-9     |
| Tested pi version pinned in the compatibility guide                  | AD-14    |

## Docs to update at Publish

| Doc                                                         | Change                                                                                                                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docs/Engineering Guide/04 AI Coding Tool Compatibility.md` | Pi column, detected capabilities, extension statement, tool-scope statement, tested pi version                                                                                                               |
| `docs/Harness/09 Distribution/00 Overview.md`               | Pi command rows                                                                                                                                                                                              |
| `docs/Harness/09 Distribution/01 Install.md`                | Launch table, install CLI `--provider pi` option, detection order claude, pi, codex, copilot, `--provider` text stating that the first given provider decides placement, `pi --skill` start note, trust note |
| `docs/Harness/06 Roadmap/01 Harness Roadmap.md`             | Pi in the §2 host list and smoke tests                                                                                                                                                                       |
| Canonical docs shipped in the package that list hosts       | Pi added                                                                                                                                                                                                     |

## Considered Options

Two decisions were evaluated.
Adapter options: Codex-layout reuse, dedicated provider with fallbacks, dedicated provider with shipped extensions, user-installed extensions, hybrid shared-skills layout. The dedicated provider with fallbacks was selected.
For the channel: existing channels with `--provider pi`, a native pi git package, a native pi npm package, both, and a local pi package. The existing channels were selected.
Full analysis is in `design/02 Evaluate - Pi Adapter.md` and `design/02 Evaluate - Channel for Pi Users.md`.
