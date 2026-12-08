---
id: 53f75a3f
type: Solution Design
title: 'DESIGN-20261207-0R8A — Design: Pi Adapter'
description: Manifest entry, validator change, runtime procedure contract, role-agent and MCP rendering, launch behaviour and patch rules for the pi provider
tags: [implementation-harness, pi, adapter, manifest, launch, patch, runtime procedures]
generated: { by: process:design-solution, at: 2026-12-07T13:30:00Z }
updated: { by: process:design-solution, at: 2026-12-07T15:00:00Z }
---

# DESIGN-20261207-0R8A — Design: Pi Adapter

This design covers how the `implementation-harness` package renders and runs for pi.
[Architecture.md](Architecture.md) is the authority for the decisions cited here (AD-n).
Owner of every part: `@implementation-harness`. Source: `skills/implementation-harness/`. Tests: `apps/implementation-harness-e2e/`.

## Launch for pi

```mermaid
flowchart TD
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    START["/skill:implementation-harness launch"]
    HC[read host-capabilities.md: pi row]
    AD[read canonical/adaptors/pi/]
    R1[render .pi/skills, .pi/agents, .pi/mcp.json, .pi/harness-runtime]
    MAP{agent tool known to pi?}
    DROP[drop tool, list it in launch report]
    CX{Codex also selected?}
    SHARED["planner: one shared AGENTS.md<br/>providers: [codex, pi], values per host"]
    SOLO[planner: AGENTS.md for pi only]
    DUP{"rendered lifecycle skill already in .agents/skills,<br/>or rendered there by this plan (Codex selected)?"}
    EXCL["planner adds !**/.agents/skills/&lt;name&gt;/**<br/>to .pi/settings.json skills"]
    REP[launch report: trust the project, then /reload]

    START --> HC --> AD --> R1 --> MAP
    MAP -- yes --> CX
    MAP -- no --> DROP --> CX
    CX -- yes --> SHARED --> DUP
    CX -- no --> SOLO --> DUP
    DUP -- yes --> EXCL --> REP
    DUP -- no --> REP

    class START,REP primary
    class HC,AD,R1,SHARED,SOLO,EXCL secondary
    class MAP,CX,DUP external
    class DROP problem
```

## Manifest entry

`canonical/manifest.json` gains `providers.pi` (AD-1, AD-2, AD-3):

```json
"pi": {
  "skills": ".pi/skills",
  "agents": ".pi/agents",
  "instructions": "AGENTS.md",
  "settings": ".pi/settings.json",
  "mcp": ".pi/mcp.json",
  "invocationPrefix": "/skill:",
  "agentFormat": "markdown",
  "agentRuntime": ".pi/harness-runtime",
  "runtimeSource": "adaptors/pi"
}
```

Rendered invocations for pi read `/skill:<name>`, for example `/skill:implementation-harness launch` and `/skill:dev GH-42`.

## Validator change

| File                         | Change                                                                                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/lib/constants.mjs`  | `PROVIDER_NAMES` includes `pi`. `INVOCATION_PREFIX_RE` becomes `/^\S{1,8}$/`. A prefix holds 1 to 8 non-space characters, so `/skill:` passes. |
| `scripts/lib/manifest.mjs`   | No change. It imports `PROVIDER_NAMES` and `INVOCATION_PREFIX_RE` from `constants.mjs`.                                                        |
| `canonical/settings.json`    | New `pi` key.                                                                                                                                  |
| `scripts/lib/state-root.mjs` | `PROVIDER_SKILL_FOLDERS` gains `.pi/skills`.                                                                                                   |

Existing prefixes (`/`, `$`) still pass.

## Runtime procedures

`canonical/adaptors/pi/` holds eight procedures. `references/host-capabilities.md` gains a pi row that points to this folder when the host is pi.
Each procedure checks the tools the session actually exposes. Present means native use. Absent means the fallback (AD-6).

| Procedure          | Detect                                              | Native behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Fallback                                                                                                                                                                               |
| ------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `task-tracking.md` | A todo-style tool is exposed                        | Mirror the stage units in the tool. The report stays authoritative.                                                                                                                                                                                                                                                                                                                                                                                                                                     | The report is the tracker. Update its rows before and after each stage.                                                                                                                |
| `interaction.md`   | A question or questionnaire tool is exposed         | Offer structured choices.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Ask in prose as one combined question, then wait.                                                                                                                                      |
| `planning.md`      | A plan-mode command or tool is exposed              | Use it for the read-only proposal only. "Execute the plan" is never treated as approval.                                                                                                                                                                                                                                                                                                                                                                                                                | Use the documented planning-only fallback. Persist the plan in the report.                                                                                                             |
| `delegation.md`    | A subagent tool is exposed                          | Spawn the role from `.pi/agents/<role>.md` with `agentScope: "both"` when the tool supports it. The brief names directories, files and earlier findings. Check child trust: a saved `/trust` decision, or `--approve` that the developer or the live smoke gave. Never add `--approve` to a child process (AD-10). Never answer or auto-confirm the subagent extension's project-agent confirmation prompt. The developer's answer to that prompt never counts as approval for a lifecycle gate (AD-8). | Apply the `@docs-writer` role inline and record it. For other roles the orchestrator does the work and records it. When a child cannot see project skills, record the fallback reason. |
| `review.md`        | A subagent tool is exposed and the child is trusted | Run the independent reviewer.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Record the review check as `pending` (or `blocked`) with evidence and route to the human gate. Self-review is never labelled independent.                                              |
| `context.md`       | Always applies                                      | Persist a checkpoint in the report. Re-read artifacts on resume. Pi `/compact` is optional.                                                                                                                                                                                                                                                                                                                                                                                                             | Not needed.                                                                                                                                                                            |
| `browser.md`       | Browser tools are exposed (MCP)                     | Use them. Check navigation, console, network and DOM separately.                                                                                                                                                                                                                                                                                                                                                                                                                                        | Record browser verification as missing.                                                                                                                                                |
| `credentials.md`   | Always applies                                      | Point to `~/.pi/agent/auth.json`, `pi auth login <provider>` and provider environment variables. `.pi/mcp.json` uses `${VAR}` references only (AD-11).                                                                                                                                                                                                                                                                                                                                                  | Not needed. Secrets are never written to project files.                                                                                                                                |

Review check status uses the closed set `passed`, `pending`, `blocked` from `references/launch/08-provider-launch.md`.
The harness ships no pi extensions (AD-7). Procedures use whatever tool pi exposes under the detected name.

## Role agents

Each canonical role agent renders to `.pi/agents/<name>.md` through a pi branch in `renderAgent` (`scripts/lib/agent-format.mjs`) (AD-8). Frontmatter carries `name`, `description` and `tools`. It never carries `model`.

Example for `@docs-writer`:

```markdown
---
name: docs-writer
description: <role description from canonical agent>
tools: read, edit, write, find, grep, bash
---

<role body>
```

| Canonical tool | Pi tool |
| -------------- | ------- |
| Read           | `read`  |
| Edit           | `edit`  |
| Write          | `write` |
| Glob           | `find`  |
| Grep           | `grep`  |
| Bash           | `bash`  |

Launch drops any tool not in this map and lists it in the launch report. The launch receipt (`materialization.json`) records them per agent as `dropped_tools`. `scripts/materialize-launch.mjs` writes that receipt.

Tool-scope enforcement in pi is partial (AD-9). A subagent extension enforces the built-in tool list for a delegated role. MCP tools and bash sub-commands (for example `gh issue` only) stay instruction-only. Pi ignores skill `allowed-tools`.

## MCP config

`.pi/mcp.json` has a top-level `mcpServers` object, the same shape as `.mcp.json` (AD-11). A pi branch in `renderConfig` (`scripts/lib/mcp-config.mjs`) writes it.

| Server kind | Keys                     | Secret form                        |
| ----------- | ------------------------ | ---------------------------------- |
| stdio       | `command`, `args`, `env` | `env` values are `${VAR}`          |
| HTTP        | `url`, `headers`         | `"Authorization": "Bearer ${VAR}"` |

The harness never writes `auth`, `oauth` secrets or `!command` values.

## Launch behaviour

`references/launch/08-provider-launch.md` gains a `## Pi` section with these rules. Three launch references also change. `01a-launch-plan.md` adds pi to the plan. `02-launch-questions.md` adds pi to the Q6 provider list. `01b-launch-install.md` covers the pi files under Block C.

1. Render skills, agents, settings, MCP and runtime to the paths in the manifest entry.
2. Plan `AGENTS.md` as pi's instructions file, shared with Codex (AD-4).
   - Codex and pi together: `planInstructions()` in `scripts/plan-provider-launch.mjs` plans one shared output recorded with `providers: [codex, pi]`. The file states each host-specific value per host: invocation form, skills path, agents path and one docs-writer row per host (`canonical/root-instructions/INTERFACE.md`).
   - Pi alone: `AGENTS.md` belongs to pi only.
   - Claude and pi together: launch renders both `CLAUDE.md` and `AGENTS.md`. Pi loads `AGENTS.md` before `CLAUDE.md`, one context file per folder.
3. Whenever pi is selected, the planner adds one `.pi/settings.json` `skills` entry `!**/.agents/skills/<name>/**` per rendered lifecycle skill in `.agents/skills/` (AD-5). That covers a skill already there, or one this same plan renders there (Codex selected). The names in pi's render set decide the exclusion, whoever owns the `.agents/skills` copy; a same-name copy would lose to `.pi/skills` anyway. It never excludes names outside pi's render set, and never excludes `implementation-harness`. An existing `.pi/settings.json` that differs from the rendered one is a reserved derivation, reconciled under `references/launch/01b-launch-install.md` Block C.
4. Print next steps: trust the project (interactive prompt or `/trust`), then `/reload` (AD-10).

## Patch harvest and apply

Harvest and apply follow pi-specific rules (AD-15), set in `references/patch/04-patch-harvest.md`, `05-patch-apply.md` and `06-patch-state.md`.

| Rule               | Behaviour                                                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tool names         | Harvest maps pi tool names in `.pi/agents/*.md` back through the tool map and never promotes pi names into canonical agents.                                 |
| Dropped tools      | Harvest reads `dropped_tools` from the launch receipt (`materialization.json`), so tools that launch dropped (AD-8) are not harvested as deletions.          |
| Exclusion entries  | Harness-owned `skills` exclusion entries in `.pi/settings.json` are never harvested into `canonical/settings.json`.                                          |
| Exclusion refresh  | `patch apply` adds entries for new rendered skills and removes entries for skills no longer rendered (AD-5).                                                 |
| Shared `AGENTS.md` | The record carries `providers: [codex, pi]`. `scripts/refresh-docs-writer-row.mjs` and `05-patch-apply.md` refresh the docs-writer row keyed by host (AD-4). |

## Failure modes

| Condition                                                  | Observable result                                             | Handling                                                                                                                                                                           |
| ---------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project not trusted                                        | Pi loads no project resources from `.pi/` or `.agents/skills` | Docs and the launch report tell the user to run `/trust`, then `/reload`.                                                                                                          |
| Subagent child without saved trust or `--approve`          | The child cannot see project skills                           | `delegation.md` records the fallback reason and applies the fallback. `review.md` records the review check as `pending` (or `blocked`) with evidence and routes to the human gate. |
| Extension tool name differs from the expected one          | Detection finds the tool under another name                   | Procedures use the tool pi exposes under the detected name.                                                                                                                        |
| No subagent tool                                           | Delegation and review cannot spawn roles                      | Fallbacks in the runtime procedure table apply.                                                                                                                                    |
| Canonical agent names a tool missing from the map          | The tool is absent from the rendered `tools` line             | Listed in the launch report.                                                                                                                                                       |
| Existing `.pi/settings.json` differs from the rendered one | Launch finds a reserved derivation                            | Reconciled under `01b-launch-install.md` Block C.                                                                                                                                  |
| Package copies in both `.pi/skills` and `.agents/skills`   | Pi sees the name twice                                        | `.pi/skills` wins the name clash (AD-5).                                                                                                                                           |

## Verification

| Check                                                                | Covers                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pi-provider.spec.ts` (mirrors `copilot-provider.spec.ts`)           | Manifest entry, rendered file set and paths, rendered agent frontmatter and tool names, `.pi/mcp.json` shape                                                                                                                                                                                   |
| Validator unit test                                                  | `/skill:` accepted; prefixes over 8 characters or with spaces rejected; `pi` is a known provider                                                                                                                                                                                               |
| `provider-config.spec.ts`, `provider-launch.spec.ts` updates         | Pi row in host capabilities, `## Pi` launch rules, one shared `AGENTS.md` with both hosts' values and one docs-writer row per host, Claude+pi renders both instruction files, one exclusion entry per rendered lifecycle skill found in `.agents/skills` and none for `implementation-harness` |
| `refresh-docs-writer-row.mjs` unit test                              | Each host's docs-writer row in a shared `AGENTS.md` is edited once                                                                                                                                                                                                                             |
| Launch receipt assertion                                             | `materialization.json` records `dropped_tools` per agent                                                                                                                                                                                                                                       |
| Patch-state unit tests                                               | One test per AD-15 rule; the harvest test ignores the tools listed in `dropped_tools`                                                                                                                                                                                                          |
| Rendered-file assertion and existing secret scan                     | `.pi/mcp.json` holds `${VAR}` references only; no `auth`, `oauth` secrets or `!command` values                                                                                                                                                                                                 |
| Procedure unit checks                                                | Detect, native and fallback wording; no `--approve` added to a child; the project-agent prompt rule                                                                                                                                                                                            |
| Live smoke on a recorded pi version, run with `pi --approve` (AD-14) | Context loading, delegation or fallback, approval, checks, resumption; no collision warning on rendered lifecycle skills                                                                                                                                                                       |

## Downstream docs

Updated at Publish: `docs/Engineering Guide/04 AI Coding Tool Compatibility.md` (pi column, detected capabilities, partial tool-scope wording, tested pi version).
