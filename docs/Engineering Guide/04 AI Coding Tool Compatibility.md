---
id: 48960fc2
type: Guide
title: AI Coding Tool Compatibility
description: How harness skills, agents, and settings map to each supported AI coding tool's native files, and which install channel serves each host
tags:
  [
    Claude,
    Codex,
    Copilot,
    pi,
    implementation-harness,
    skills,
    agents,
    tool compatibility,
    install channels,
  ]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:22Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:24:22Z }
---

# AI Coding Tool Compatibility

The `implementation-harness` package installs a project-specific harness for Claude, Codex,
Copilot CLI, pi, or any combination. Its canonical manifest maps the same source skills and role
definitions to native files. Installed files are editable project artifacts; harvest/apply
reconciles later changes. There is no intermediate project `.harness/skills` source or
continuous generator.

| Artifact     | Claude                           | Codex                            | Copilot CLI                      | pi                                |
| ------------ | -------------------------------- | -------------------------------- | -------------------------------- | --------------------------------- |
| Provider dir | `.claude/`                       | `.agents/`                       | `.github/`                       | `.pi/`                            |
| Instructions | CLAUDE.md                        | AGENTS.md                        | .github/copilot-instructions.md  | AGENTS.md (shared with Codex)     |
| Skills       | `.claude/skills/<name>/SKILL.md` | `.agents/skills/<name>/SKILL.md` | `.github/skills/<name>/SKILL.md` | `.pi/skills/<name>/SKILL.md`      |
| Agents       | `.claude/agents/<name>.md`       | `.codex/agents/<name>.toml`      | `.github/agents/<name>.agent.md` | `.pi/agents/<name>.md`            |
| Settings     | .claude/settings.json            | .codex/config.toml               | .github/copilot/settings.json    | .pi/settings.json                 |
| MCP          | .mcp.json                        | MCP tables in .codex/config.toml | .mcp.json                        | .pi/mcp.json                      |
| Runtime      | `.claude/harness-runtime/`       | `.codex/harness-runtime/`        | `.github/harness-runtime/`       | `.pi/harness-runtime/`            |
| Invocation   | `/implementation-harness …`      | `$implementation-harness …`      | `/implementation-harness …`      | `/skill:implementation-harness …` |

Each host installs through its own channel — plugin marketplace for Claude Code, Codex and
Copilot CLI, or a direct install (npm CLI, ZIP, skills.sh, `gh skill`) into the provider's
skills folder. Pi has no plugin marketplace; it uses a direct install.
See `docs/Harness/09 Distribution/01 Install.md` for the per-channel commands.
Every row except Provider dir comes from the canonical manifest
(`skills/implementation-harness/canonical/manifest.json`, `providers`). Provider dir is the
install CLI's detection folder (`skills/implementation-harness/bin/lib/providers.mjs`). The manifest
paths and the Copilot reading of the marketplace manifest follow the official host
documentation.

Shared documentation is written once for every selected provider. Where a doc shows a
command, it uses the host's skill-invocation prefix: `/` in Claude and Copilot, `$` in Codex,
`/skill:` in pi. Where it needs the root instruction file, it names the one this install
produced. Skill
companions (patterns, references, runtime procedures) are always referenced by their
path _inside_ the installed skill bundle, so the table above is the only place a
provider-specific root path appears.

Multi-provider installs derive shared project facts once and render provider-specific paths
and invocation syntax. Native agent models and permissions are not interchangeable.
Role instructions do not create enforced tool allowlists. Existing provider configuration
is reconciled rather than overwritten, and local credentials remain local. Claude and
Copilot share one MCP file: reconcile changes once and verify both installed consumers.
Copilot tool lists and instruction-inheritance flags depend on host capabilities;
verify the actual delegated context and tool scope rather than relying on file syntax.

## Workflow contract and runtime procedures

Skills carry selected runtime procedures for planning, tracking, interaction, delegation,
context recovery, browser inspection, and credential setup. The procedures inspect actual
session capabilities; installing a skill does not enable every native feature.

- Tasks: workflow reports own durable progress; native tracking mirrors them when available.
- Planning: explicit proposal and persisted-plan sign-offs survive either native Plan mode
  or the documented planning-only fallback. Respect host write restrictions.
- Delegation: preserve role scope and independent review. Each brief names the directories to search
  and the files to read first. It passes on what earlier workers found. Each worker returns the
  files it mapped and the traps it hit. If nested delegation is unavailable, the orchestrator
  dispatches the reviewer. With no delegation tool at all (pi without a subagent extension),
  the review check is recorded `pending` for the human gate. Self-review is never labelled
  independent review.
- Context: persist a checkpoint and re-read artifacts on resume. Compaction is optional.
- Browser: check navigation, console, network and DOM capabilities separately. Record missing
  verification rather than claiming a screenshot proves an unavailable check.

Installation state lives in the project at `.harness/state/launch/` — one state root for all providers, never inside the package.
Story/design reports remain the cross-provider workflow state. Package updates never touch
`.harness/state/`. Other coding tools require a separately
implemented and verified adapter; this package does not claim support for them.

## Pi

Pi support is tested on pi 1.8.0. The live smoke ran on 2026-12-07 and covered context
loading, delegation or fallback, approval, checks and resumption. The claim is re-checked on
each pi minor release.

```mermaid
flowchart LR
    classDef host fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef gate fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef file fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef ctx fill:#4A90D9,stroke:#2C5F8A,color:#fff

    PI["pi host"]:::host
    T{"project trusted?<br/>/trust, then /reload"}:::gate
    AGM["AGENTS.md"]:::ctx

    subgraph TRUSTED["Loaded only after project trust"]
        PSK[".pi/skills"]:::file
        ASK[".agents/skills"]:::file
        PAG[".pi/agents"]:::file
        PSE[".pi/settings.json"]:::file
        PMC[".pi/mcp.json"]:::file
        PRT[".pi/harness-runtime"]:::file
    end

    PI -- "no trust needed" --> AGM
    PI --> T
    T -- yes --> TRUSTED
    style TRUSTED fill:#F7FCF5,stroke:#5A8A5A,color:#2D4A2D
```

::: details Text version

- The pi host loads `AGENTS.md` with no trust needed.
- The pi host then checks whether the project is trusted. To trust it, run `/trust`, then `/reload`.
- When the project is trusted, the pi host loads the group "Loaded only after project trust": `.pi/skills`, `.agents/skills`, `.pi/agents`, `.pi/settings.json`, `.pi/mcp.json` and `.pi/harness-runtime`.

:::

| Topic             | Rule                                                                                                                                                                                                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trust             | Pi loads everything under `.pi/` and `.agents/skills` only in a trusted project. Trust it through the prompt or `/trust`, then run `/reload`. `AGENTS.md` loads without trust.                                                                                       |
| Shared AGENTS.md  | With Codex also installed, `AGENTS.md` is shared. Each host keeps its own invocation form, skills path and agents path, and its own docs-writer row: `@docs-writer (Codex)` and `@docs-writer (pi)`. A later launch of one host keeps the file shared.               |
| Duplicate skills  | Pi also reads `.agents/skills`. For a skill name in both folders, pi warns and uses the `.pi/skills` copy. Launch never edits the `skills` list. To silence the warning, add `!**/.agents/skills/<name>/**` to the project's `.pi/settings.json` or use `pi config`. |
| Agent tools       | Tools map Read→`read`, Edit→`edit`, Write→`write`, Glob→`find`, Grep→`grep`, Bash→`bash`. Launch drops any other tool and lists it in the launch report and as `dropped_tools` in the receipt. An agent that declares tools but none map makes launch fail.          |
| Tool scope        | Enforcement is partial. A subagent extension enforces built-in tool lists for delegated roles. MCP tools and bash sub-commands, such as `gh issue` only, stay instruction-only. Pi ignores skill `allowed-tools`.                                                    |
| Extensions        | The harness ships no pi extensions. Extensions are optional, user-installed and not verified by the harness.                                                                                                                                                         |
| Credentials       | Model credentials live only in `~/.pi/agent/auth.json` (`pi auth login <provider>`) or in provider environment variables. `.pi/mcp.json` holds `${VAR}` references only.                                                                                             |
| Package not found | For a package in a folder pi never scans (`.github/skills/`, a ZIP outside the skill folders), start with `pi --skill <path-to-package> "/skill:implementation-harness launch"`.                                                                                     |

Pi has no built-in subagent, todo, question or plan-mode tool. Each pi procedure in
`canonical/adaptors/pi/` checks which tools the session exposes and falls back when one is
missing.

| Capability  | Detected tool                  | Without it                                                                                     |
| ----------- | ------------------------------ | ---------------------------------------------------------------------------------------------- |
| Delegation  | Subagent tool                  | The docs-writer role is applied inline; other roles run in the orchestrator; both are recorded |
| Review      | Subagent tool, trusted child   | The review check is recorded `pending` with evidence and goes to the human gate                |
| Tracking    | Todo-style tool                | The report is the tracker                                                                      |
| Interaction | Question or questionnaire tool | One combined question in prose, then wait                                                      |
| Planning    | Plan-mode command or tool      | The planning-only fallback; the plan is kept in the report                                     |

Self-review is never labelled independent. The orchestrator never answers a subagent
extension's project-agent prompt, and never adds `--approve` to a child process.
