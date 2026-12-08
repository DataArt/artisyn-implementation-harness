---
id: 468a789b
type: Design Research
title: 'DESIGN-20261207-0R8A — Research: Pi Adapter'
description: 'Neutral options research for D1, how the harness maps onto pi: install layout and capability-gap strategy'
tags: [implementation-harness, pi, adapter, runtime procedures, research]
generated: { by: process:design-research, at: 2026-12-07T11:20:00Z }
updated: { by: process:design-evaluate, at: 2026-12-07T12:30:00Z }
---

# DESIGN-20261207-0R8A: Pi Adapter — Research

_Produced by the Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

## Context

D1 decides how the harness maps onto pi: the install layout and how the four missing capabilities are covered.

The Frame treats both choices as one decision. Shipping extensions needs `.pi/extensions`, and that needs a dedicated layout. The missing capabilities are native subagents, task tracking, plan mode and structured ask-user. Pi 1.8.0 offers each one only as an extension example.

Constraints from `design/00 Frame.md` that bound the options:

| Constraint                                                                                       | Source                                                      |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| One canonical manifest and source. Installed files are editable project artifacts.               | `docs/Engineering Guide/04 AI Coding Tool Compatibility.md` |
| Other hosts need a separately implemented and verified adapter.                                  | `docs/Engineering Guide/04 AI Coding Tool Compatibility.md` |
| Each host claim needs a tested host/version result.                                              | `docs/Harness/06 Roadmap/01 Harness Roadmap.md`             |
| No credentials in the repo.                                                                      | `docs/Engineering Guide/01 Conventions.md`                  |
| Pi extensions are executable TypeScript. Shipping any adds supply-chain and Security Scan scope. | pi 1.8.0 `extensions.md`; `docs/Harness/08 Security Scan`   |

### Facts every option must handle

Each fact cites the file it came from.

| #   | Topic                                         | Fact                                                                                                                                                                                                                                                                                                                                                                                                                   | Source                                                                                                         |
| --- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | Discovery                                     | Pi 1.8.0 finds skills in `.pi/skills/` and in project `.agents/skills/`. For `.agents/skills/` it walks from the working directory up to the repo root. It does not read `.claude/skills` or `.github/skills` unless a `skills` path in `.pi/settings.json` points there.                                                                                                                                              | pi `skills.md`, `settings.md` § Resources                                                                      |
| 2   | Name collisions                               | When two skills share a name, pi keeps the first one it finds and warns. The docs do not say which order it scans in.                                                                                                                                                                                                                                                                                                  | pi `skills.md`                                                                                                 |
| 3   | Trust covers more than `.pi/`                 | Project `.agents/skills` is trust-gated, the same as `.pi/settings.json`, `.pi/mcp.json`, `.pi/extensions` and `.pi/skills`. Only context files (`AGENTS.md`, `CLAUDE.md`) load without trust. So EC7 applies to every option, including plain Codex-layout reuse.                                                                                                                                                     | pi `security.md`                                                                                               |
| 4   | Non-interactive modes skip project resources  | Print, JSON and RPC modes cannot show the trust prompt. With the default `defaultProjectTrust: "ask"` they skip project resources. The exceptions are `--approve` or a decision saved in `~/.pi/agent/trust.json`. This affects the live smoke runs (EC5) and any subagent child process.                                                                                                                              | pi `security.md`                                                                                               |
| 5   | Runtime procedures are per host and per skill | The planner copies `runtimeSource` procedures into each installed skill's `runtime/` folder and into `<provider>/harness-runtime/`. So one skill folder holds only one host's procedures. The Codex procedures name `update_plan`, `request_user_input` and `.codex/config.toml`. None of these exist in pi.                                                                                                           | `08-provider-launch.md` § Disposable bootstrap; `adaptors/codex/task-tracking.md`, `interaction.md`            |
| 6   | Shared output paths                           | When two providers write the same path, the planner writes it once if both renderings match. If they differ, a person must reconcile them. Precedent: Claude and Copilot share `.mcp.json`.                                                                                                                                                                                                                            | `08-provider-launch.md` § Copilot                                                                              |
| 7   | Invocation and bootstrap tables               | Pi invokes skills with `/skill:<name> <args>`. The manifest's `invocationPrefix` is `/` or `$` today. The compatibility guide calls it a "leading skill-invocation prefix". `references/host-capabilities.md` lists adaptors only for Claude, Codex and Copilot. So launch run from pi has no host-procedure set to load.                                                                                              | `manifest.json`; Engineering Guide/04; `host-capabilities.md`                                                  |
| 8   | Extensions                                    | Extensions are executable TypeScript that run with full user permissions. `subagent/`, `todo.ts`, `plan-mode/`, `question.ts` and `questionnaire.ts` are examples, not built-ins. The pi example README installs them by symlink into `~/.pi/agent/` (user level), not into the project.                                                                                                                               | pi `extensions.md` § Extension Locations, lines 3300-3373                                                      |
| 9   | Credentials and MCP                           | `.pi/mcp.json` supports `${VAR}` references. `auth: {provider}` is allowed only in the user-level `mcp.json`. Values written as `!command` run a shell command. Pi never reads `.codex/config.toml` MCP tables.                                                                                                                                                                                                        | pi `mcp.md`                                                                                                    |
| 10  | Governance and precedent                      | `05 Principles` has no host-specific principle. The binding statements are in Engineering Guide/04 and the Roadmap host smoke tests. Engineering Guide/04 requires separately verified adapters, says role text is not an enforced tool allowlist, and keeps the report authoritative. `08 Security Scan` covers "skills, agents, and MCP configuration". Shipping TypeScript adds a new artifact class to that scope. | `docs/Harness/05 Principles`; Engineering Guide/04; Roadmap lines 58, 224-226; `docs/Harness/08 Security Scan` |

Pi has no native agent concept. The facts about the example `subagent/` extension:

| Aspect        | Fact                                                                                                                                                                                   | Source                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Agent path    | `.pi/agents/*.md` is a convention of the example extension only. It is not a core pi path and not in the trust-gated list.                                                             | subagent `README.md`        |
| Agent scope   | The extension loads only user agents (`~/.pi/agent/agents`) by default. Project agents need `agentScope: "both"` or `"project"`. The user confirms them unless the session is trusted. | subagent `README.md`        |
| Frontmatter   | `name`, `description`, `tools`, `model`. With no `model`, the agent uses the dispatching session's model.                                                                              | subagent `README.md`        |
| Child process | The child runs as `pi --mode json -p --no-session --tools <list>`.                                                                                                                     | `subagent/index.ts:389-396` |
| Tool scope    | `--tools` allowlists built-in and extension tools, so the scope is enforced. MCP tools stay reachable unless an entry starts with `mcp__`.                                             | pi `cli.md:123-136`         |
| Bash scope    | `bash` cannot be limited to sub-commands. @scrum-master's `gh issue`-only scope stays instruction-only.                                                                                | pi `cli.md`                 |

## Options

### Option A — Codex-layout reuse, documented, fallbacks only (minimal)

**Description:** No new provider entry. Pi users install with `--provider codex`. Pi discovers `.agents/skills/` and `AGENTS.md`. The docs add a "pi (via Codex install)" row to the compatibility guide, plus the `/skill:implementation-harness launch` syntax and a trust note. Pi runs the Codex runtime procedures and relies on their existing "if not exposed" fallbacks:

| Capability | Fallback                                             |
| ---------- | ---------------------------------------------------- |
| Progress   | The report is the tracker.                           |
| Planning   | Planning-only fallback.                              |
| Questions  | Asked in prose.                                      |
| Review     | Recorded as incomplete and routed to the human gate. |

The smallest workable addition is a line in `host-capabilities.md`. It tells launch which adaptor set to read when the host is pi.

**Roles:** not represented. Pi does not read `.codex/agents/*.toml`. The docs-writer role is applied inline (the existing `delegation.md` exception). There is no independent reviewer, so review goes to the human gate (EC6).

**Industry precedent:**

- The Agent Skills spec (agentskills.io) defines `.agents/skills/` as the cross-client location. Pi supports it on purpose.
- The pi-skills collection (github.com/badlogic/pi-skills) is skills-only, with no extensions.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    CX["--provider codex install"] --> SK[".agents/skills + AGENTS.md"]
    PI["pi 1.8.0"] -->|"discovers after trust"| SK
    DOC["Compat guide row: pi via Codex layout"] -.-> PI
    SK --> RT["Codex runtime procedures"]
    RT -.-> R1["$ prefix, update_plan, request_user_input, .codex MCP: wrong in pi"]

    class CX,SK,RT store
    class PI primary
    class DOC secondary
    class R1 problem
```

**Pros:**

- No manifest, planner or e2e fixture changes.
- Nothing is duplicated, so it cannot collide with a Codex install (EC4).
- No executable code is shipped, so the Security Scan scope is unchanged.

**Cons:**

- Rendered docs show `$dev` instead of `/skill:dev`.
- The runtime procedures name tools pi does not have.
- MCP declared in `.codex/config.toml` never reaches pi.
- There are no roles at all. Every independent review becomes a human review, so Dev and Design need more human gates.
- It does not meet the guide's "separately implemented adapter" bar. Whether this counts as "support" is a governance question.

**Unknowns / risks:**

- Whether a pi-only project (no Codex) accepts a `.codex/` folder it will never use.
- Whether the Codex fallback wording reads correctly to a pi model.

---

### Option B — Dedicated `pi` provider, fallback-only runtime (capability-detecting)

**Description:** Add a fourth manifest provider:

| Manifest key       | Value                                                                 |
| ------------------ | --------------------------------------------------------------------- |
| skills             | `.pi/skills`                                                          |
| instructions       | `AGENTS.md` (shared with Codex), or `.pi/APPEND_SYSTEM.md` (see D1-3) |
| settings           | `.pi/settings.json`                                                   |
| mcp                | `.pi/mcp.json`                                                        |
| `invocationPrefix` | `"/skill:"`                                                           |
| agents             | `.pi/agents/<name>.md`                                                |
| `agentRuntime`     | `.pi/harness-runtime`                                                 |
| `runtimeSource`    | `adaptors/pi`                                                         |

Eight new `adaptors/pi/*.md` procedures follow the Codex and Copilot pattern. Each one checks which tools the session exposes, for example `subagent`, `todo` or `question`. It uses them if present. Otherwise it falls back to the report, a planning-only proposal, a prose question or the human review gate. The package ships no extensions and declares none.

**Roles:** rendered as `.pi/agents/*.md`. The frontmatter maps to pi tool names: Read→read, Grep→grep, Glob→find, Bash→bash, Edit→edit, Write→write. The model is left out and inherits the session's model. This follows the Codex precedent of not guessing Claude model hints. These files stay dormant unless the user's subagent extension reads that path. The alternative is to not render roles at all.

**Industry precedent:**

- The Copilot adapter in this repo: a provider entry with `agentExtension` plus eight procedures.
- The Codex procedures' "if the tool is not exposed" fallbacks.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    M["manifest: provider pi"] --> S[".pi/skills + runtime/ from adaptors/pi"]
    M --> C[".pi/settings.json, .pi/mcp.json, AGENTS.md"]
    M --> A[".pi/agents/*.md (dormant)"]
    S --> F["detect tool, else: report tracker, prose ask, planning-only, human review"]
    S -.-> X["collides with .agents/skills when Codex also installed"]

    class M primary
    class S,C,A secondary
    class F store
    class X problem
```

**Pros:**

- Correct invocation syntax, MCP file and runtime wording for pi.
- A real adapter, which meets the bar in Engineering Guide/04.
- No executable code is shipped.
- If the user adds extensions later, the procedures pick them up with no reinstall.

**Cons:**

- In a Codex+pi install, pi sees `dev`, `design` and the rest twice (`.pi/skills` and `.agents/skills`). It keeps the first one in an undocumented order, so it may run Codex procedures (EC4).
- Without extensions, delegation is gone. Every independent review goes to the human gate, as in Option A.
- `.pi/agents` may be unused files.

**Unknowns / risks:**

- Whether `pi config --local` or a `skills` exclusion in `.pi/settings.json` can hide auto-discovered `.agents/skills` entries.
- Whether the planner and shared-docs rendering assume a one-character prefix.

---

### Option C — Dedicated provider plus a curated pi extension set shipped in the package

**Description:** As in Option B, but the package also ships extensions under `canonical/`. They are adapted from pi's MIT-style examples (licence to be confirmed): subagent, todo, plan-mode and question. The install CLI writes them into `.pi/extensions/` as editable project artifacts, which harvest/apply then reconciles. The pi procedures name the shipped tools directly, so capabilities are native when the project is trusted. The procedures keep a fallback for untrusted sessions or a failed load.

**Roles:** the shipped subagent extension consumes `.pi/agents/*.md` and can default to project scope. Each role's `tools` list is enforced through the child's `--tools` allowlist. This is stronger than Codex or Copilot. MCP tools and bash sub-commands are the exceptions.

**Industry precedent:**

- Pi's own `subagent/` example ships the extension, agents and prompts as one unit.
- Pi packages bundle extensions and skills (`packages.md`).
- Precedent here: the Codex adapter already writes host config to turn a capability on (`default_mode_request_user_input = true`).
- Vendoring: Go `vendor/`, ejected create-react-app scaffolds.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    M["manifest: provider pi + extensions key"] --> S[".pi/skills, .pi/agents, config"]
    M --> E[".pi/extensions: subagent, todo, plan, question (TS)"]
    E -->|"after project trust"| N["native delegation, tracking, plan, ask-user"]
    E -.-> R["Security Scan scope, pi API drift, harvest of TS"]

    class M primary
    class S,N secondary
    class E external
    class R problem
```

**Pros:**

- The most complete EC2 coverage. Independent review stays independent (EC6), with no extra human gates.
- The same behaviour in every pi project.
- Real tool scoping.

**Cons:**

- First executable code the package ships. It needs Security Scan coverage, licence review and a supply-chain story.
- Tied to pi's extension API. Each pi version needs a re-check (EC5 matrix).
- Needs new manifest vocabulary (`extensions`) and planner support for code artifacts.
- Shipped extensions become editable project artifacts that harvest/apply must reconcile.
- Overlaps with any subagent or todo extension the user already has at user level (tool name clash).

**Unknowns / risks:**

- The licence of the pi examples.
- Whether two extensions registering `subagent` or `todo` conflict, and which wins.
- How plan-mode's own "Execute the plan" prompt interacts with the harness rule that a tool acknowledgement is not approval.

---

### Option D — Dedicated provider, user-installed extensions as declared prerequisites

**Description:** Layout and procedures as in Option B. The extensions are third-party or pi examples that the user installs. Install and launch docs list recommended capability extensions. The user installs them at user level (`~/.pi/agent/extensions` or `pi install`). Launch checks the session and records each capability as native or fallback in the report. Optionally, `.pi/settings.json` declares a pinned `packages` entry, which pi installs after trust. That crosses into D2 and supply-chain territory. The procedures depend on capability names, not on a specific extension.

**Roles:** `.pi/agents/*.md` in the format of pi's subagent example. Third-party extensions may use other paths or formats, and the docs must say which ones are verified.

**Industry precedent:**

- VS Code `.vscode/extensions.json` recommendations.
- ESLint plugins as `peerDependencies`.
- Homebrew "caveats".
- Precedent here: the Codex `browser.md` rule "follow that host's own setup instructions rather than assuming a particular extension".
- The pi package gallery (pi.dev/packages). No specific third-party package name was verified, so none is named.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef user fill:#FFF8E1,stroke:#C9A227,color:#6B5200

    M["manifest: provider pi"] --> S[".pi/skills, .pi/agents, config"]
    U["user installs extensions (~/.pi/agent)"] --> T["session tools"]
    S -->|"launch records native vs fallback"| T
    S --> F["fallback when absent"]

    class M primary
    class S secondary
    class U,T user
    class F store
```

**Pros:**

- No shipped code.
- Users who opt in get native capabilities.
- The supply-chain decision stays with the user and outside the package.

**Cons:**

- Behaviour differs per machine. This works against Repeatability in `05 Principles` and makes EC5's "tested host/version" claim harder.
- Support burden: which extension versions are verified.
- Project agents in a user-level extension still need `agentScope` and confirmation.

**Unknowns / risks:**

- Whether the extension a user picks reads `.pi/agents` and honours `tools`.
- Whether the support claim must list exact extension versions.

---

### Option E — Hybrid: shared `.agents/skills` plus `.pi/` for config, agents and optional extensions, host-neutral runtime

**Description:** A pi provider entry whose `skills` target is `.agents/skills`, shared with Codex. Settings, MCP and agents go under `.pi/`. The skill folder is shared, so the per-skill `runtime/` cannot be host-specific. One path makes the procedures host-neutral, branching on the detected host. The other path makes a Codex+pi install reconcile `runtime/`. That uses the shared-output rule, but the renderings will differ. The capability strategy is fallback-first with detection, as in Option B. `.pi/extensions` could be added later, as in C or D, because `.pi/` exists.

**Roles:** `.pi/agents/*.md`, as in Option B.

**Industry precedent:**

- The Agent Skills spec's shared `.agents/skills` location.
- The Claude+Copilot shared `.mcp.json` "planned once" rule here.
- skills.sh already lands the package in `.agents/skills/` (`09 Distribution/01 Install.md` §1).

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    SK[".agents/skills (one copy)"]
    CX["Codex"] --> SK
    PI["pi"] --> SK
    PI --> P[".pi/settings.json, .pi/mcp.json, .pi/agents"]
    SK -.-> R["runtime/ + prefix differ per host: reconcile or make host-neutral"]

    class SK store
    class CX,PI primary
    class P secondary
    class R problem
```

**Pros:**

- No duplicate skills, so no collisions (EC4).
- Pi still gets its own MCP, settings and agents.
- It answers the Roadmap §2 open question about what a "tool-agnostic harness" looks like.

**Cons:**

- It breaks the current model of one `runtimeSource` per provider and per skill copy.
- Host-neutral procedures touch the runtime set of every host. That may go past the Frame boundary of no rewriting beyond host-neutral wording.
- The `$` and `/skill:` prefixes in shared skill text still need a rule.

**Unknowns / risks:**

- Whether the planner can render one skill bundle for two providers.
- Whether a pi-only install still makes sense with skills in `.agents/`.

## EC mapping (no scoring)

| EC                   | A                                                               | B                                                          | C                                             | D                               | E                                           |
| -------------------- | --------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------- | ------------------------------- | ------------------------------------------- |
| EC1 install + launch | Works via a Codex install. `host-capabilities.md` has no pi row | `--provider pi`, own adaptor                               | Same as B                                     | Same as B                       | `--provider pi`, shared skills              |
| EC2 capabilities     | Fallback only. Codex wording is wrong for pi                    | Fallback, with detection                                   | Native once trusted, fallback otherwise       | Native or fallback, per machine | Fallback, with detection                    |
| EC3 credentials      | No pi MCP at all                                                | `.pi/mcp.json` with `${VAR}`                               | Same as B. Extensions must not read secrets   | Same as B                       | Same as B                                   |
| EC4 multi-provider   | No duplication                                                  | Collides with `.agents/skills` when Codex is also selected | Same collision as B                           | Same collision as B             | No duplication. `runtime/` conflict instead |
| EC5 smoke            | Pi smoke on a Codex install                                     | New fixture plus live smoke                                | Plus a smoke of the extensions per pi version | Matrix of extension versions    | New fixture plus a shared-render test       |
| EC6 independence     | Always human review                                             | Human review unless a subagent tool exists                 | Native, independent                           | Native when installed           | Same as B                                   |
| EC7 trust            | Still needed (`.agents/skills` is trust-gated)                  | Needed                                                     | Needed. Code runs on trust                    | Needed, plus user-level code    | Needed                                      |

## Findings that correct earlier assumptions

| Finding                                                                              | What it corrects                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.agents/skills` is trust-gated too                                                  | The Frame constraint row says only `.pi/` is trust-gated. Project `.agents/skills` is gated as well (`security.md`). EC7 is not unique to the dedicated layout.                                                                                     |
| Subagent children skip project resources without a saved trust decision              | Children run in print/JSON mode without `--approve`. Without a saved `/trust` decision they silently skip project skills, MCP and extensions. This matters for Options C and D.                                                                     |
| Pi's subagent extension enforces built-in tool scopes                                | The Frame says role tool scopes are "instruction-only, as for Codex and Copilot". That holds for skills' `allowed-tools` only. For subagent roles, `--tools` allowlists built-in and extension tools. MCP and bash sub-commands are the exceptions. |
| Per-skill `runtime/` copies mean a shared skill folder carries one host's procedures | This is the real blocker for Options A and E, not just name collisions.                                                                                                                                                                             |
| `host-capabilities.md` has no pi row                                                 | Launch run from pi has no adaptor to read under any option until that file changes. EC1 depends on it.                                                                                                                                              |
| The plan-mode example has its own progress widget and approval prompt                | Its `[DONE:n]` widget and "Execute the plan" prompt overlap the harness tracker and approval rules. The Codex procedure already forbids using `/plan` in place of the tracker. The same caution applies.                                            |
| The `todo.ts` example keeps state in session-branch details                          | Its state does not last across sessions. That is consistent with "report authoritative, native mirrors".                                                                                                                                            |
| Channel count mismatch (a D2 item, not D1)                                           | The Report and `09 Distribution/01 Install.md` describe six channels. CLAUDE.md and the Frame constraint row say five.                                                                                                                              |
| No third-party pi extension package name was verified                                | Option D names none on purpose.                                                                                                                                                                                                                     |

## Open Questions

_Proposed classification, confirmed at Research sign-off (2026-12-07)._ V = Viability: the answer can remove options. E = Evaluation input: the answer affects cost or detail only. "Spike" = a local pi 1.8.0 experiment in Evaluate Step 1b. "Developer" = a governance answer only the developer can give.

| #     | Question                                                                                                                                                                                                                                                                             | V/E | Reason                                                                            | Resolve by                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --- | --------------------------------------------------------------------------------- | ------------------------------- |
| D1-1  | Does a Codex-rendered `.agents/skills` install load and run end to end in pi 1.8.0? Check the frontmatter fields the Codex render emits, `runtime/` paths and `$` references.                                                                                                        | V   | A "no" removes Options A and E                                                    | Spike                           |
| D1-2  | In what order does pi discover `.pi/skills` and `.agents/skills`, and which copy wins a collision? Can `.pi/settings.json` (`-path` / `!pattern`) or `pi config --local` hide `.agents/skills` entries at project scope?                                                             | V   | Decides whether B, C and D can meet EC4 in Codex+pi installs                      | Spike                           |
| D1-3  | When `AGENTS.md` and `CLAUDE.md` share a folder, does pi load both or one? `configuration.md` lists them with "or". This decides whether a Claude+pi install needs `AGENTS.md` and whether `.pi/APPEND_SYSTEM.md` duplicates instructions.                                           | E   | Changes which instruction file the pi provider renders, not which options survive | Spike                           |
| D1-4  | Do subagent child processes (`-p --mode json`, no `--approve`) load project `.pi/skills`, `.pi/mcp.json` and extensions? Does pi's trust prompt save the grant by default, or is it one-time? If children skip project resources, delegated roles run without project skills or MCP. | V   | A "no" removes native delegation from C and D (they fall back to B)               | Spike                           |
| D1-5  | Is "partly enforced" tool scoping acceptable wording against Engineering Guide/04's "role instructions do not create enforced tool allowlists"? Built-in tools are enforced; MCP tools and bash sub-commands (@scrum-master) are not.                                                | E   | Wording in the compatibility guide, no option removed                             | Evaluate                        |
| D1-6  | Does the subagent `agentScope` default to `"user"` in every variant? If so, the delegation procedure must pass `agentScope: "both"`, and the project-agent confirmation prompt becomes an approval surface.                                                                          | E   | Adds a procedure step and an approval surface                                     | Spike                           |
| D1-7  | For Option C: what is the licence of the pi example extensions? Does the InfoSec scanner (`08 Security Scan`) cover TypeScript extensions? Can harvest/apply handle code artifacts?                                                                                                  | V   | Any blocking "no" removes Option C                                                | Spike (licence file) + Evaluate |
| D1-8  | Can `invocationPrefix` hold `/skill:` everywhere it is rendered: scripts, the shared-docs rule and e2e assertions?                                                                                                                                                                   | E   | Implementation cost for B–E                                                       | Evaluate (code read)            |
| D1-9  | Can `.pi/prompts/` templates (for example `/dev` → load skill `dev`) give short commands without clashing with pi built-in commands?                                                                                                                                                 | E   | Ergonomics only                                                                   | Spike                           |
| D1-10 | Does documented Codex-layout reuse with no adapter count as "support" under Engineering Guide/04's "separately implemented and verified adapter"?                                                                                                                                    | V   | If not, Option A can only be a "known to work, unsupported" note                  | Developer                       |
| D1-11 | Is `pi --approve` in the EC5 live smoke an explicit grant or a trust bypass under EC7?                                                                                                                                                                                               | E   | Wording of EC7 and the smoke procedure                                            | Developer                       |

Totals: 5 V / 6 E. Spike-resolvable V questions: D1-1, D1-2, D1-4, D1-7 (licence). Developer-only V question: D1-10.

## OQ resolutions (Evaluate Step 1b, 2026-12-07)

All spikes ran against pi 1.8.0 in an isolated scratch project with a scratch agent dir (`--agent-dir`). The developer's own pi agent dir was never touched. Skill lists came from RPC `get_commands`, so no model login was needed.

| OQ          | Tier         | Resolution                                                                                                                                                                                                                                                                                                                                                                                                                            | Evidence                                                                                                                  |
| ----------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| D1-1        | V → E        | **Downgraded.** D1-10 rules that documented Codex-layout reuse is not a support claim, so D1-1 no longer decides viability. Partial check: the canonical lifecycle skills, rendered to `SKILL.md` with `/skill:` invocation, all load in pi (7 of 7, no warnings). An end-to-end run needs a model login and stays with the EC5 live smoke.                                                                                           | Spike proj4. Canonical skills are `TEMPLATE.md` until launch renders them, so an unrendered copy loads 0 lifecycle skills |
| D1-2        | V            | **Resolved.** On a name clash, `.pi/skills` wins over `.agents/skills`; the losing copy is not listed. A project `.pi/settings.json` entry `"skills": ["!**/.agents/skills/**"]` hides every `.agents/skills` entry. An exact `-path` exclusion did not hide it. A Codex+pi install stays clean if launch writes the glob exclusion.                                                                                                  | Spike proj (duplicate skill in both folders)                                                                              |
| D1-4        | V → resolved | **Resolved (docs).** Print/JSON/RPC children load project resources only with `--approve`, a saved `/trust` decision in `~/.pi/agent/trust.json`, or `defaultProjectTrust: "always"`. Without them they silently skip project skills, MCP and extensions. Native delegation through a subagent extension needs a saved trust decision or an extension that passes `--approve`. This is a documented precondition, not a disqualifier. | pi `security.md` §Project trust without an interactive prompt                                                             |
| D1-7        | V            | **Partly resolved.** The pi package, including its example extensions, is MIT-licensed. InfoSec scan coverage of TypeScript and harvest/apply of code artifacts stay open. They matter only if shipped extensions are chosen.                                                                                                                                                                                                         | `package.json` `license: MIT`                                                                                             |
| Trust check | —            | Without `--approve` (default trust `ask`, non-interactive), pi loaded **no** project skills from `.pi/skills` or `.agents/skills`. This confirms `.agents/skills` is trust-gated.                                                                                                                                                                                                                                                     | Spike proj                                                                                                                |
| D1-10       | V            | Answered by the developer: support needs a real pi adapter.                                                                                                                                                                                                                                                                                                                                                                           | Research sign-off                                                                                                         |

## Sources

Repo files read by `@product-architect`:

- This story's `design/00 Frame.md` and `design/Report.md`.
- `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`.
- `skills/implementation-harness/`: `canonical/manifest.json`, `references/host-capabilities.md`, `references/launch/08-provider-launch.md`, all eight `canonical/adaptors/codex/` procedures, and `canonical/adaptors/claude/delegation.md` and `task-tracking.md`.
- `docs/Harness/`: `05 Principles/00 Overview.md`, `08 Security Scan/00 Overview.md`, `09 Distribution/01 Install.md` (grep), `06 Roadmap/01 Harness Roadmap.md` (lines 58, 224-226) and `01 Explore/03 Artisyn Capability Audit.md` (line 151).
- Format precedent: DESIGN-20261115-CO1T `01 Research - Package Identity.md`.

Pi 1.8.0 files from the locally installed `@earendil-works/pi-coding-agent` package:

- `docs/`: `skills.md`, `configuration.md`, `settings.md`, `security.md`, `extensions.md` (lines 120-190, 3290-3390), `packages.md`, `mcp.md`, `cli.md` (grep).
- `examples/extensions/subagent/README.md` and `index.ts:380-410`.
- `examples/extensions/plan-mode/README.md`.
