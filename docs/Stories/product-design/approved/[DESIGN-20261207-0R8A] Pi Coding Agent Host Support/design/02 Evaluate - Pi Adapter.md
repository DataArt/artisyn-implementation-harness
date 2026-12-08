---
id: f5e0805c
type: Design Evaluation
title: 'DESIGN-20261207-0R8A — Evaluate: Pi Adapter'
description: Requirements × options matrix, tradeoffs, recommendation and WAF assessment for D1, the pi adapter
tags: [implementation-harness, pi, adapter, evaluate, waf]
generated: { by: process:design-evaluate, at: 2026-12-07T12:30:00Z }
updated: { by: process:design-evaluate, at: 2026-12-07T12:30:00Z }
---

# DESIGN-20261207-0R8A: Pi Adapter — Evaluate

_Evaluate output for D1. Recommendation: Option B, a dedicated `pi` provider with a fallback-first, capability-detecting runtime._

Inputs: [`01 Research - Pi Adapter.md`](<01 Research - Pi Adapter.md>) and its Evaluate Step 1b OQ resolutions. Developer answers: D1-10 (support needs a real adapter) and D2-1 (a channel is an origin).

| Option | Summary                                                                    |
| ------ | -------------------------------------------------------------------------- |
| A      | Codex-layout reuse, documented, fallbacks only                             |
| B      | Dedicated `pi` provider, fallback-only runtime with capability detection   |
| C      | B plus curated pi extensions shipped in the package                        |
| D      | B plus user-installed extensions as declared prerequisites                 |
| E      | Hybrid: shared `.agents/skills`, config under `.pi/`, host-neutral runtime |

## Requirements × Options Matrix

Rows are the evaluation criteria from `00 Frame.md`. Columns are the options from the research doc.
✅ satisfies · ⚠️ partially (see note) · ❌ does not satisfy

| Requirement                                                       | A                                                                                                                   | B                                                                                                            | C                                                                | D                                                                   | E                                                                         |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| EC1 install + launch from pi                                      | ⚠️ works via `--provider codex`, but `$` prefix and no pi row in `host-capabilities.md`; D1-10: not a support claim | ✅ `--provider pi`, own adaptor, `/skill:` prefix                                                            | ✅                                                               | ✅                                                                  | ✅                                                                        |
| EC2 lifecycles run, each capability native or documented fallback | ⚠️ Codex procedures name `update_plan`, `request_user_input`, `.codex/config.toml`, which are wrong in pi           | ✅ procedures detect `subagent`/`todo`/`question` tools, else report / prose / planning-only / human review  | ✅ native once trusted, fallback otherwise                       | ✅ native per machine, fallback otherwise                           | ⚠️ needs host-neutral procedures for every host                           |
| EC3 credentials out of the project                                | ⚠️ MCP in `.codex/config.toml` never reaches pi                                                                     | ✅ `.pi/mcp.json` with `${VAR}`                                                                              | ⚠️ as B, plus shipped code must be reviewed for secret handling  | ✅                                                                  | ✅                                                                        |
| EC4 multi-provider safe                                           | ✅ no duplication                                                                                                   | ✅ spike: `.pi/skills` wins; launch writes `"skills": ["!**/.agents/skills/**"]` when Codex is also selected | ✅ as B                                                          | ✅ as B                                                             | ⚠️ no duplicate skills, but one per-skill `runtime/` must serve two hosts |
| EC5 live smoke on a recorded pi version + deterministic e2e       | ⚠️ smoke runs on a Codex render                                                                                     | ✅ new manifest fixture + one live smoke                                                                     | ⚠️ plus extension smoke per pi version (API drift)               | ❌ matrix of third-party extension versions; hard to back one claim | ⚠️ plus shared-render tests                                               |
| EC6 independent review stays independent                          | ⚠️ always human gate, no roles at all                                                                               | ✅ subagent tool if present (roles in `.pi/agents/*.md`), else recorded incomplete → human gate              | ✅ native and independent; built-in tool scopes enforced         | ⚠️ native only where installed                                      | ✅ as B                                                                   |
| EC7 trust explicit, never bypassed                                | ✅ needs trust (`.agents/skills` gated)                                                                             | ✅                                                                                                           | ⚠️ executable code runs on trust                                 | ⚠️ user-level code outside project review                           | ✅                                                                        |
| One canonical manifest, one `runtimeSource` per provider          | ✅ unchanged                                                                                                        | ✅ fourth provider, same pattern as Copilot                                                                  | ⚠️ new `extensions` vocabulary + code artifacts in harvest/apply | ✅                                                                  | ❌ breaks per-provider runtime model                                      |
| No new executable artifact class (Security Scan scope)            | ✅                                                                                                                  | ✅                                                                                                           | ❌ first shipped TypeScript; needs scan coverage (D1-7 open)     | ✅ package ships none                                               | ✅                                                                        |
| Repeatability principle (same behaviour per project)              | ⚠️                                                                                                                  | ✅ deterministic files; capability use varies only by session tools                                          | ✅                                                               | ❌ per machine                                                      | ✅                                                                        |
| Frame boundary: no lifecycle rewrites beyond wording              | ✅                                                                                                                  | ✅                                                                                                           | ✅                                                               | ✅                                                                  | ❌ touches every host's procedures                                        |

## Tradeoffs

| Dimension              | A                                     | B                                                                                             | C                                                                          | D                                               | E                                |
| ---------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------- |
| Operational Excellence | ⚠️ wrong syntax in rendered docs      | ✅ same adapter pattern as Codex/Copilot                                                      | ⚠️ extension upkeep per pi release                                         | ⚠️ support questions per machine                | ⚠️ shared runtime reconciliation |
| Security               | ✅ no code                            | ✅ no code; trust explicit                                                                    | ❌ ships executable TS; supply chain + scan scope                          | ⚠️ user code outside review                     | ✅                               |
| Reliability            | ⚠️ procedures reference missing tools | ✅ detect-then-fallback never stalls                                                          | ⚠️ extension load failure → fallback; tool-name clash with user extensions | ⚠️ behaviour depends on what the user installed | ⚠️ one runtime for two hosts     |
| Performance Efficiency | ✅                                    | ✅                                                                                            | ✅                                                                         | ✅                                              | ✅                               |
| Cost Optimization      | ✅ near zero                          | ✅ one adaptor set + fixtures                                                                 | ❌ highest build and upkeep cost                                           | ⚠️ support cost                                 | ❌ rework across all hosts       |
| Sustainability         | ✅                                    | ✅                                                                                            | ⚠️                                                                         | ✅                                              | ⚠️                               |
| Integration Complexity | ✅ low                                | ⚠️ medium: manifest entry, 8 procedures, multi-character prefix (D1-8), launch exclusion rule | ❌ high                                                                    | ⚠️ medium                                       | ❌ high                          |
| Vendor Lock-in         | ✅                                    | ✅ pi only via Agent Skills + plain config                                                    | ❌ tied to pi extension API                                                | ⚠️ tied to chosen extensions                    | ✅                               |

## Recommendation

**Recommended option: Option B — dedicated `pi` provider with a fallback-first, capability-detecting runtime.**

Role agents render to `.pi/agents/*.md` in the format of pi's subagent example. Tool lists map to pi tool names, and no model is set. They activate when a subagent extension is present. The compatibility guide names the extension capabilities the procedures detect, as optional and unverified. This keeps the useful part of Option D without shipping code.

Why:

- B meets every known and proposed EC with ✅ (EC1–EC7). It is the only option that does so without new executable code or a break in the one-`runtimeSource`-per-provider model.
- B follows the Copilot precedent exactly: one manifest entry plus eight procedures. It meets D1-10's bar for a real adapter.
- The spike closes the EC4 risk. `.pi/skills` wins clashes, and launch writes the glob exclusion when Codex is also selected.
- EC6 holds by design. Independent review uses a subagent tool when the session has one. Otherwise it is recorded incomplete and routed to the human gate.

Accepted tradeoffs: without a subagent extension, delegation and independent review fall to fallbacks. Pi then has more human gates than Claude. Codex and Copilot already follow the same contract.

Disqualifying factors:

| Option | Why not                                                                                                                                                                                     |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A      | D1-10: documented Codex reuse is not a support claim. Codex procedures name tools pi lacks, and pi gets no MCP. A stays only as an interim "known to work, unsupported" note until B ships. |
| C      | First executable code in the package (Security Scan scope, D1-7 open). Pi extension-API drift per release. Harvest/apply of code. Revisit as a follow-up once B is live.                    |
| D      | Per-machine behaviour breaks Repeatability and makes EC5 unbackable. Its useful part, naming optional extensions, is folded into B's docs.                                                  |
| E      | Breaks the per-provider runtime model and crosses the Frame boundary on lifecycle rewrites.                                                                                                 |

Falsifiable assumptions:

| #   | Assumption                                                             | Check                                           |
| --- | ---------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Pi keeps `.pi/skills` precedence and glob exclusion semantics          | Re-check per pi version in EC5                  |
| 2   | The planner can carry a multi-character `invocationPrefix` (`/skill:`) | If not, B needs a small rendering change (D1-8) |
| 3   | Pi's skill loader keeps accepting the rendered frontmatter             | 7 of 7 loaded in the spike                      |

**Open questions to resolve before implementation:**

| #    | Question                                                                                                                                                              | Owner                             | Impact if unresolved                                              |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------------------------------------------------------------- |
| OQ-1 | Can `invocationPrefix` hold `/skill:` in every renderer (scripts, shared-docs rule, e2e assertions)? (D1-8)                                                           | `@implementation-harness`         | Blocks implementation of rendered invocations                     |
| OQ-2 | Which instruction file does the pi provider render: shared `AGENTS.md` or `.pi/APPEND_SYSTEM.md`? Does pi load both `AGENTS.md` and `CLAUDE.md` in one folder? (D1-3) | `@implementation-harness` (spike) | Risk of duplicated instructions in Claude+pi or Codex+pi installs |
| OQ-3 | How does the pi `delegation.md` tell the model to pass `agentScope: "both"` and handle the project-agent confirmation prompt? (D1-6)                                  | `@implementation-harness`         | Delegation to project roles silently uses user agents only        |
| OQ-4 | Wording for partly enforced role tool scopes in pi (built-in tools enforced, MCP and bash sub-commands not) against Engineering Guide/04. (D1-5)                      | `@docs-writer`                    | Misstated security claim in the compatibility guide               |
| OQ-5 | Is `pi --approve` in the live smoke an explicit grant under EC7? (D1-11)                                                                                              | Developer                         | Smoke procedure wording                                           |
| OQ-6 | Short `/dev`-style aliases via `.pi/prompts/`: wanted, and clash-free? (D1-9)                                                                                         | Developer                         | Ergonomics only                                                   |

## WAF Assessment

Option B has no P1 gap. Reliability is the one pillar rated 🟡.

| Pillar                 | Rating | Strengths                                                                                                | Gaps                                                                                                                                                  | Recommendations                                                                               |
| ---------------------- | ------ | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Operational Excellence | 🟢     | Same adapter pattern; deterministic e2e fixture; launch records capability state per session             | Pi version drift in discovery/trust semantics                                                                                                         | P2: pin the tested pi version in the support row and re-run the smoke on pi minor releases    |
| Security               | 🟢     | No shipped code; credentials only in `auth.json`/env; `.pi/mcp.json` uses `${VAR}`; trust stays explicit | Role tool scopes only partly enforced (MCP, bash sub-commands)                                                                                        | P2: state partial enforcement plainly (OQ-4)                                                  |
| Reliability            | 🟡     | Detect-then-fallback never stalls a lifecycle                                                            | Without a subagent extension, independent review always routes to the human gate; subagent children skip project resources without saved trust (D1-4) | P2: delegation procedure checks for saved trust / `--approve` and records the fallback reason |
| Performance Efficiency | 🟢     | No runtime overhead beyond skill loading                                                                 | —                                                                                                                                                     | —                                                                                             |
| Cost Optimization      | 🟢     | One adaptor set, one fixture, one smoke row                                                              | —                                                                                                                                                     | —                                                                                             |
| Sustainability         | 🟢     | Reuses canonical sources; no duplicate skill copies thanks to the exclusion rule                         | —                                                                                                                                                     | —                                                                                             |

P1 items: none.
