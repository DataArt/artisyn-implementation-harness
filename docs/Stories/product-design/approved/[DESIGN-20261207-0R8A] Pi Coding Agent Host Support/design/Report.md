---
id: dfc600b9
type: Design Report
title: DESIGN-20261207-0R8A — Pi Coding Agent Host Support
description: Living design report for adding pi (pi.dev) as a fourth supported host of the implementation-harness package
tags: [implementation-harness, pi, host support, adapters, provider manifest, distribution]
generated: { by: process:design-context, at: 2026-12-07T10:01:55Z }
updated: { by: process:design-context, at: 2026-12-07T10:01:55Z }
---

# Design Report — DESIGN-20261207-0R8A: Pi Coding Agent Host Support

## Context

_Resolved once in Context Gathering. Every later phase reads these values instead of re-resolving them. Two-track deployments: see `patterns/context-resolution.md`._

| Field               | Value                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Track               | Product — the request names the `implementation-harness` package and a new host for it (cross-project product concern)                                                          |
| Source docs         | `docs/Harness/`                                                                                                                                                                 |
| Dest docs           | `docs/Harness/09 Distribution/`                                                                                                                                                 |
| Stories root        | `docs/Stories/product-design/`                                                                                                                                                  |
| Subfolder           | `09 Distribution` (confirmed by developer at Context Gathering sign-off)                                                                                                        |
| Architect agent     | `@product-architect`                                                                                                                                                            |
| Writer agent        | `@docs-writer`                                                                                                                                                                  |
| Implementation note | Implemented in this repo: the package source is `skills/implementation-harness/` and its tests are `apps/implementation-harness-e2e/`, so `/dev` here is the expected next step |

## State

```yaml
current_stage: done
completed_stages:
  [
    context-gathering,
    ceremony,
    frame,
    research,
    evaluate,
    solution,
    review-gate,
    address-feedback,
    publish,
    completion,
  ]
selected_artifacts: [architecture, design, stack, efforts]
next_action: 'Implementation via /dev from solution/Efforts.md'
context_fingerprint: ''
```

Update this block whenever a phase starts, completes, or is invalidated. The
`selected_artifacts` values are interface names (`architecture`, `design`, `stack`,
`efforts`) and are the source of truth for downstream review, publish, and resume.

## Evidence

| Source                                                                                                  | Read at stage     | Relevant decision or constraint                                                                                                                                                                                                                 | Reference/version  |
| ------------------------------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Developer request (chat)                                                                                | context-gathering | "Adopt implementation harness for PI". Developer has pi installed locally and asked about project-level login/config                                                                                                                            | 2026-12-07         |
| `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`                                             | context-gathering | Harness supports Claude, Codex, Copilot CLI through one canonical manifest. "Other coding tools require a separately implemented and verified adapter; this package does not claim support for them."                                           | updated 2026-12-02 |
| `skills/implementation-harness/canonical/manifest.json`                                                 | context-gathering | `providers` map per host: skills, agents, instructions, settings, mcp, invocationPrefix, agentFormat, agentRuntime, runtimeSource. Pi needs a fourth entry                                                                                      | current `main`     |
| `skills/implementation-harness/canonical/adaptors/{claude,codex,copilot}/`                              | context-gathering | Each host ships 8 runtime procedures: browser, context, credentials, delegation, interaction, planning, review, task-tracking. Pi needs its own set                                                                                             | current `main`     |
| `.claude/skills/design/runtime/delegation.md`, `task-tracking.md`                                       | context-gathering | Procedures already define fallbacks: orchestrator dispatches reviewers when nested delegation is missing; report-only tracking when no native tracker                                                                                           | current `main`     |
| `skills/implementation-harness/SKILL.md`                                                                | context-gathering | Launch resolves provider scope; invocation syntax is host-specific (`/` vs `$`); multi-provider installs are supported                                                                                                                          | current `main`     |
| `docs/Harness/09 Distribution/00 Overview.md`, `01 Install.md`                                          | context-gathering | Five channels (Install lists a sixth row, npmjs.com, as "available soon" — not a channel); plugin marketplace covers Claude/Codex/Copilot only; npm/ZIP install CLI takes `--provider claude\|codex\|copilot`; launch command table is per host | updated 2026-11-17 |
| `docs/Harness/06 Roadmap/01 Harness Roadmap.md` §2, §host smoke tests                                   | context-gathering | Open question "what does a tool-agnostic harness look like?". Each support claim needs a tested host/version and recorded live results                                                                                                          | current `main`     |
| `docs/Stories/product-design/approved/[DESIGN-20261115-CO1T] Harness Distribution and Release Channels` | context-gathering | Precedent: prior product design that set the channels and per-host install commands                                                                                                                                                             | approved           |
| pi docs `skills.md` (installed package)                                                                 | context-gathering | Pi implements the Agent Skills spec. Discovers `.pi/skills/` **and** `.agents/skills/`; invoked as `/skill:name`; `allowed-tools` parsed but ignored                                                                                            | pi 1.8.0           |
| pi docs `configuration.md`, `settings.md`                                                               | context-gathering | Project config in `.pi/` (`settings.json`, `mcp.json`, `APPEND_SYSTEM.md`, `extensions/`, `skills/`, `prompts/`), loaded only after project trust. Reads `AGENTS.md`/`CLAUDE.md` context files without trust                                    | pi 1.8.0           |
| pi docs `providers.md`, `environment-variables.md`                                                      | context-gathering | Credentials live only in `<agent-dir>/auth.json` or provider env vars (`ANTHROPIC_API_KEY` …); no project-level auth file                                                                                                                       | pi 1.8.0           |
| pi docs `extensions.md` (example list)                                                                  | context-gathering | No built-in subagents, todo, plan mode or ask-user tools. Examples exist as extensions: `subagent/`, `todo.ts`, `plan-mode/`, `question.ts`, `questionnaire.ts`                                                                                 | pi 1.8.0           |
| Doc graph search (`node docs/.og/cli.mjs search`)                                                       | context-gathering | Terms provider/Codex/runtime/host agent/AGENTS.md point to the compatibility guide, Explore competitor docs and the CO1T design                                                                                                                 | current `main`     |

## Status

| Field  | Value                                                                                                                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ticket | DESIGN-20261207-0R8A                                                                                                                                                                          |
| Branch | `docs/design-20261207-0r8a-pi-host-support`                                                                                                                                                   |
| Status | ✅ Complete                                                                                                                                                                                   |
| Phase  | 🎯 Context Gathering ✅ · 🚀 Ceremony ✅ · 📋 Frame ✅ · 🔍 Research ✅ · 🏗 Evaluate ✅ · 📦 Solution ✅ · 🔎 Review ✅ · 💬 Address Feedback ⏭️ (skipped) · 📤 Publish ✅ · 🏁 Completion ✅ |

---

## Solution Concern Scan

_Solution Step 1b, 2026-12-07. Selected interfaces: `architecture` (new provider boundary in the package's install targets and launch), `design` (per decision: manifest entry, runtime procedures, install CLI behaviour), `stack` (pi 1.8.0 host compatibility and the Agent Skills format), `efforts` (implementation slices and smoke). None omitted._

| Concern                      | Status         | Evidence / resolution                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Boundaries and ownership     | Material       | New `pi` provider in `canonical/manifest.json`, `adaptors/pi/`, install CLI; owned by `@implementation-harness` → Architecture + Design                                                                                                                                                                                                                |
| User and business behavior   | Material       | Launch and lifecycle invocation as `/skill:<name>`; fallbacks change how approvals and reviews surface in pi → Design - Pi Adapter                                                                                                                                                                                                                     |
| Data and state               | Informational  | Launch state stays in `.harness/state/`; reports stay authoritative; no new data                                                                                                                                                                                                                                                                       |
| Interfaces and compatibility | Material       | `INVOCATION_PREFIX_RE = /^\S{1,4}$/` (`scripts/lib/constants.mjs:16`) rejects `/skill:` → widen; shared `AGENTS.md` for Codex+pi → developer chose shared file with a host table                                                                                                                                                                       |
| Security and privacy         | Material       | Trust gating (`.pi/*` and `.agents/skills`), credentials only in `~/.pi/agent/auth.json`/env, `.pi/mcp.json` with `${VAR}`, partial tool-scope enforcement wording → Architecture decisions                                                                                                                                                            |
| Reliability and recovery     | Material       | Detect-then-fallback for delegation, tracking, planning, ask-user; subagent children skip project resources without saved trust → Design - Pi Adapter                                                                                                                                                                                                  |
| Performance and capacity     | Not applicable | No runtime services; skill loading only                                                                                                                                                                                                                                                                                                                |
| Operations and delivery      | Material       | install CLI `pi` provider and detection order (claude, pi, codex, copilot); `init` keeps single-provider placement by design (architect review finding 2: multi-placement would change the install contract and `package.local.json`), so only the `--provider` doc wording changes; launch table and compatibility guide → Design - Channel + Efforts |
| Cost and licensing           | Informational  | No shipped third-party code; pi is MIT                                                                                                                                                                                                                                                                                                                 |
| Compliance and policy        | Informational  | Security Scan scope unchanged (no executable artifacts)                                                                                                                                                                                                                                                                                                |
| Evolution and migration      | Material       | Existing installs unaffected; pi added via `patch apply`/launch; follow-ups recorded for shipped extensions and a native pi package → Efforts                                                                                                                                                                                                          |

**Resolved during the scan:**

- OQ-1 (Evaluate D1) — prefix length: code read; validator widens to accept `/skill:`. Rendering is plain concatenation (`scripts/lib/manifest.mjs:110`).
- OQ-2 (Evaluate D1) — instruction file: pi's `loadContextFileFromDir` loads exactly one file per folder in order `AGENTS.override.md`, `AGENTS.md`, `AGENTS.MD`, `CLAUDE.md`, `CLAUDE.MD`. **Developer decision (2026-12-07):** the pi provider owns `AGENTS.md`; in Codex+pi installs the shared `AGENTS.md` is planned once with a host invocation table.
- OQ-5 (Evaluate D1) — `pi --approve` in the live smoke is pi's documented explicit one-time trust decision for automated runs (`security.md`), not a bypass.
- OQ-6 (Evaluate D1) — `/dev`-style aliases through `.pi/prompts/`: not material; left out of scope.

---

## Stage Metrics

<!-- design-metrics:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 44m 8s · Wait to date: 2h 38m 9s (closed 2h 38m 9s + current 0s) · Unclassified: 1m 0s

| Stage                         | Started (UTC)            | Completed (UTC)          | Elapsed     | Work    | Wait      | Input tokens | Output tokens | Coverage            | Attempts | Failed checks |
| ----------------------------- | ------------------------ | ------------------------ | ----------- | ------- | --------- | ------------ | ------------- | ------------------- | -------- | ------------- |
| context-gathering (completed) | 2026-12-07T10:02:22.519Z | 2026-12-07T11:11:17.344Z | 1h 8m 55s   | 0s      | 1h 8m 55s | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| ceremony (completed)          | 2026-12-07T11:11:22.503Z | 2026-12-07T11:19:04.106Z | 7m 42s      | 20s     | 7m 22s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| frame (completed)             | 2026-12-07T11:19:09.592Z | 2026-12-07T11:40:36.059Z | 21m 26s     | 3m 8s   | 18m 18s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| research (completed)          | 2026-12-07T11:40:36.108Z | 2026-12-07T12:07:23.522Z | 26m 47s     | 8m 3s   | 18m 45s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| evaluate (completed)          | 2026-12-07T12:07:23.569Z | 2026-12-07T12:54:33.480Z | 47m 10s     | 7m 49s  | 39m 21s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| solution (completed)          | 2026-12-07T12:54:33.529Z | 2026-12-07T13:12:46.321Z | 18m 13s     | 17m 31s | 41s       | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| review-gate (completed)       | 2026-12-07T13:12:46.362Z | 2026-12-07T13:14:30.828Z | 1m 44s      | 30s     | 1m 0s     | unavailable  | unavailable   | from_tracking_start | 2        | 0             |
| address-feedback (skipped)    | unavailable              | unavailable              | unavailable | 0s      | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| publish (completed)           | 2026-12-07T13:14:53.906Z | 2026-12-07T13:24:07.793Z | 9m 14s      | 6m 16s  | 2m 58s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| completion (active)           | 2026-12-07T13:24:19.671Z | unavailable              | unavailable | 30s     | 49s       | unavailable  | unavailable   | from_tracking_start | 1        | 0             |

<!-- design-metrics:end -->

## Assumptions

_Filled in during Research OQ triage. One row per open question answered or classified._

_From Research OQ triage (2026-12-07). Classification confirmed by the developer at Research sign-off (2026-12-07)._

| #     | Open question                                                                                                | V/E | Answer / status                                                                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1-1  | D1: Does a Codex-rendered `.agents/skills` install run end to end in pi 1.8.0?                               | (V) | **Downgraded to (E), Evaluate 1b:** D1-10 makes it non-deciding; rendered canonical skills load in pi 7/7; end-to-end run left to EC5 smoke                                                 |
| D1-2  | D1: Discovery order of `.pi/skills` vs `.agents/skills`; which copy wins; can project settings hide entries? | (V) | **Resolved (spike):** `.pi/skills` wins a clash; `"skills": ["!**/.agents/skills/**"]` in `.pi/settings.json` hides Codex copies; exact `-path` does not                                    |
| D1-3  | D1: Does pi load both `AGENTS.md` and `CLAUDE.md` in one folder?                                             | (E) | Confirmed — spike                                                                                                                                                                           |
| D1-4  | D1: Do subagent child processes load project skills/MCP/extensions; is trust saved?                          | (V) | **Resolved (docs):** children load project resources only with `--approve`, saved `/trust`, or `defaultProjectTrust: always` — a documented precondition                                    |
| D1-5  | D1: Is 'partly enforced' tool scoping acceptable wording vs Engineering Guide/04?                            | (E) | Confirmed — Evaluate                                                                                                                                                                        |
| D1-6  | D1: Does subagent `agentScope` default to user, needing `both` + confirmation?                               | (E) | Confirmed — spike                                                                                                                                                                           |
| D1-7  | D1: Licence of pi example extensions; InfoSec scan of TypeScript; harvest/apply of code artifacts            | (V) | **Partly resolved:** pi examples are MIT; scan/harvest of code only matters for Option C (not recommended)                                                                                  |
| D1-8  | D1: Can `invocationPrefix` hold `/skill:` everywhere it renders?                                             | (E) | Confirmed — Evaluate (code read)                                                                                                                                                            |
| D1-9  | D1: Can `.pi/prompts/` give short `/dev` commands without clashes?                                           | (E) | Confirmed — spike                                                                                                                                                                           |
| D1-10 | D1: Does documented Codex-layout reuse count as 'support' under Engineering Guide/04?                        | (V) | **Answered (developer, 2026-12-07):** no — support needs a real pi adapter. Option A survives only as an interim 'known to work, unsupported' note                                          |
| D1-11 | D1: Is `pi --approve` in the live smoke an explicit grant or a trust bypass (EC7)?                           | (E) | Confirmed — developer                                                                                                                                                                       |
| D2-1  | D2: Is a channel an origin or a client — is an `npm:` pi install a sixth channel?                            | (V) | **Answered (developer, 2026-12-07):** origin — `pi install npm:` of the GitHub Packages tarball is a second client of the npm channel; a `git:` install from the repo is still a new origin |
| D2-2  | D2: Does `pi install git:…@tag` work on this repo's yarn-workspace root?                                     | (V) | **Resolved (spike): fails today** — root `postinstall: husky` exits 127 under `npm install --omit=dev`; Option B conditional                                                                |
| D2-3  | D2: Can `pi install npm:@dataart/…` resolve GitHub Packages with an env-var token?                           | (V) | **Resolved (spike):** viable with a user-level or `.pi/npm/.npmrc` (project-root `.npmrc` ignored) and a `read:packages` token                                                              |
| D2-4  | D2: Can one npm package carry the install CLI and the `pi` key?                                              | (E) | Confirmed — Evaluate                                                                                                                                                                        |
| D2-5  | D2: How does the D1 choice constrain D2?                                                                     | (V) | **Resolved:** D1 evaluated first                                                                                                                                                            |
| D2-6  | D2: Which copy wins on a name clash (package vs `.pi/skills` vs `.agents/skills`)?                           | (E) | Confirmed — spike with D1-2                                                                                                                                                                 |
| D2-7  | D2: Does the Release ZIP contain `package.json`?                                                             | (E) | Confirmed — Evaluate (build read)                                                                                                                                                           |
| D2-8  | D2: Does skills.sh know pi; can `gh skill` target a folder pi reads?                                         | (E) | Confirmed — Evaluate                                                                                                                                                                        |
| D2-9  | D2: Is a pi package gallery listing wanted?                                                                  | (E) | Confirmed — developer                                                                                                                                                                       |
| D2-10 | D2: Should docs forbid unpinned installs and require `-l`?                                                   | (E) | Confirmed — Evaluate                                                                                                                                                                        |
| D2-11 | D2: What do `doctor`/`update` show for a pi-managed install?                                                 | (E) | Confirmed — Evaluate                                                                                                                                                                        |

---

## WAF Assessment

_Filled in during the Evaluate phase closing step and updated by any `patterns/waf-review.md` invocation._

<!-- Append dated blocks here. Each block added by Evaluate or the waf-review pattern. -->

### WAF — Evaluate — 2026-12-07

_Recommended option, D1 Pi adapter: Option B — dedicated `pi` provider, fallback-first capability-detecting runtime._

| Pillar                 | Rating | Headline                                                                  |
| ---------------------- | ------ | ------------------------------------------------------------------------- |
| Operational Excellence | 🟢     | Same adapter pattern as Copilot; one fixture and one smoke row            |
| Security               | 🟢     | No shipped code; credentials only in `auth.json`/env; trust explicit      |
| Reliability            | 🟡     | Without a subagent extension, independent review routes to the human gate |
| Performance Efficiency | 🟢     | No overhead beyond skill loading                                          |
| Cost Optimization      | 🟢     | One adaptor set                                                           |
| Sustainability         | 🟢     | Glob exclusion avoids duplicate skill copies                              |

_Recommended option, D2 Channel for pi users: Option A — existing five channels with `--provider pi`._

| Pillar                 | Rating | Headline                                                    |
| ---------------------- | ------ | ----------------------------------------------------------- |
| Operational Excellence | 🟢     | One update story for every host                             |
| Security               | 🟢     | Attestation and pinning unchanged                           |
| Reliability            | 🟡     | Pre-existing CLI bug: `init` places only the first provider |
| Performance Efficiency | 🟢     | No clone or extra install step                              |
| Cost Optimization      | 🟢     | Smallest change set                                         |
| Sustainability         | 🟢     | One package copy per project                                |

**P1 items (resolve before implementation):**

- None. P2: multi-character `invocationPrefix`, `.pi/` detection precedence, multi-provider `init` placement, partial tool-scope wording.

Full elaboration: `design/02 Evaluate - Pi Adapter.md`, `design/02 Evaluate - Channel for Pi Users.md`

### WAF — Solution — 2026-12-07

_Target: `solution/Architecture.md` + `solution/Design - Pi Adapter.md` + `solution/Design - Channel for Pi Users.md`._

| Pillar                 | Rating | Strengths                                                                                                                                                                                  | Gaps                                                                                                                              | Recommendations                                                                    |
| ---------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Operational Excellence | 🟢     | Same provider pattern as Copilot (AD-1); deterministic e2e for manifest, rendered files and install CLI; launch report names next steps                                                    | Pi version drift in discovery and trust semantics                                                                                 | P2: record the tested pi version and re-run the smoke on pi minor releases (AD-14) |
| Security               | 🟢     | No shipped executable code (AD-7); credentials only in `auth.json`/env, `.pi/mcp.json` `${VAR}` only (AD-11); trust never bypassed, `--approve` only as explicit one-time decision (AD-10) | Role tool scopes partly enforced (MCP, bash sub-commands)                                                                         | P2: compatibility guide states partial enforcement exactly (AD-9)                  |
| Reliability            | 🟡     | Detect-then-fallback never stalls a lifecycle (AD-6); untrusted-project failure has a documented recovery (`/trust`, `/reload`)                                                            | Without a subagent extension, independent review always routes to the human gate; subagent children without saved trust fall back | P2: delegation procedure records the fallback reason (AD-10)                       |
| Performance Efficiency | 🟢     | No runtime services; skill loading only                                                                                                                                                    | —                                                                                                                                 | —                                                                                  |
| Cost Optimization      | 🟢     | One adaptor set, one fixture, one smoke row; no new channel                                                                                                                                | —                                                                                                                                 | —                                                                                  |
| Sustainability         | 🟢     | Glob exclusion avoids duplicate skill copies (AD-5); one package copy per provider                                                                                                         | —                                                                                                                                 | —                                                                                  |

**P1 items:** none.

### Architect review — Solution — 2026-12-07

`@product-architect` (read-only, pass 1 of max 2): **NOT OK**, 6 scope + 10 mechanical findings. Mechanical findings 7–16 applied (parts table, reconciliation wording, `.pi/mcp.json` shape, `pending`/`blocked` status vocabulary, split capability diagram, never auto-`--approve`, never auto-confirm the project-agent prompt, AD-4 wording, trust labels, matching channel tables). Scope findings 1–6 resolved by orchestrator proposals R1–R6, carried to the Solution sign-off as named decisions: R1 shared `AGENTS.md` planned once with `providers: [codex, pi]` and host-keyed rows; R2 single package placement kept, detection order claude, pi, codex, copilot; R3 per-skill exclusions for rendered lifecycle skills only (spike-proven), package folder never excluded; R4 no special update form needed; R5 new AD-15 patch-state rules for pi; R6 `update`/`doctor` hints per provider in the latest launch receipt.

Pass 2 (final): all 16 pass-1 findings resolved; 4 new [mechanical] gaps plus 1 optional, all auto-applied without a third pass — N1 exclusion also when this plan renders the skill into `.agents/skills`; N2 exclusion decided by pi's render-set names regardless of copy owner; N3 "latest launch" = newest `verified_at` written by `scripts/finalize-launch.mjs`, receipt path `launch/runs/<id>/materialization.json`; N4 pre-launch fallback hints for every host reading the package folder; optional — launch receipt records `dropped_tools` per agent for AD-15 harvest. No scope findings remain.

### Quality gate — Solution — 2026-12-07

| Check                                             | Result                                                                                                                                                                                                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Framed requirements mapped                     | Pass — EC1 → AD-1/2/3/12/13; EC2 → AD-6; EC3 → AD-11; EC4 → AD-4/5/13; EC5 → AD-14; EC6 → AD-6/8/10; EC7 → AD-10; Frame constraints → AD-1 (one manifest), AD-12 (five channels), AD-11 (no credentials), AD-10 (trust), AD-9 (tool scopes), AD-7 (no executable code) |
| 2. Material concerns resolved                     | Pass — every material row of the Solution Concern Scan maps to a selected artifact or developer decision                                                                                                                                                               |
| 3. No rationale, rejected options or placeholders | Pass — the only "rejected" hit is a validator test expectation; "todo" hits name pi's todo tool                                                                                                                                                                        |
| 4. Architecture is the canonical E2E record       | Pass — AD-1…AD-15 all present in `solution/Architecture.md` (re-checked after both architect passes); Design, Stack and Efforts cite only register ids and add no new decisions                                                                                        |
| 5. Mermaid rendering                              | **Limitation recorded** — the repo's `mmdc` fails (`puppeteer` missing) and the `mermaid` parser needs a browser DOM. Syntax-oriented inspection of all 6 diagrams instead; one fix applied (quoted `FLAG{"--provider given?"}` in `Design - Channel for Pi Users.md`) |
| 6. Relative links                                 | Pass — 0 broken (re-checked after revisions)                                                                                                                                                                                                                           |
| Overall                                           | Pass, with the rendering limitation above                                                                                                                                                                                                                              |

---

## Gate

- Approver: Anton Merkulov (`@antonioMerkulov`, sole CODEOWNER for `docs/`; self-approved)
- Draft MR: none — in-session approval; MR review waived (branch not pushed at approval time)
- Approved: 2026-12-07
- Decline reason: — _(filled in by Address Feedback only if declined)_

---

## Efforts

| Date       | Phase      | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-07 | Ceremony   | No tracker issue (free-form local ID); tracker step skipped. Branch checked out by developer.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-07 | Frame      | 3 known requirements, 4 proposed requirements accepted; 2 decisions confirmed (D1 Pi adapter, D2 Channel for pi users)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-12-07 | Research   | @product-architect returned 10 options (D1: A Codex-layout reuse, B dedicated provider + fallbacks, C + shipped extensions, D + user-installed extensions, E hybrid shared skills; D2: A existing channels + --provider pi, B pi git package, C pi npm package, D both, E local pi package via .pi/settings.json); developer confirmed sets complete. Research corrects Frame: `.agents/skills` is trust-gated too, and pi's subagent extension enforces built-in tool scopes (Frame's 'instruction-only' holds only for skill `allowed-tools`)                                                                                                                                                                                                  |
| 2026-12-07 | Evaluate   | Step 1b spikes on pi 1.8.0 resolved D1-2, D1-4, D2-2, D2-3; recommended D1 Option B (dedicated pi provider, fallback-first) and D2 Option A (existing channels + `--provider pi`); WAF: 5 🟢 / 1 🟡 (Reliability) each; 0 P1 items                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-12-07 | Solution   | Selected artifacts written (Architecture, Design ×2, Stack, Efforts; AD-1…AD-15); @product-architect review 2 passes, R1–R6 approved by developer; WAF review: pass, 0 P1; quality gate pass (Mermaid CLI unavailable, syntax inspection); estimates deferred to /dev planning by developer                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-12-07 | Review     | Approved in session by the developer with no feedback; no draft PR opened (MR review waived). Address Feedback skipped (no concerns). Metrics: review-gate reopened once to attach the approval check before closing (tool requires an active stage)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-12-07 | Publish    | Approved by Anton Merkulov (in session); docs updated: `docs/Harness/09 Distribution/00 Overview.md` (Hosts section, pi designed not released), `index.md`, `docs/Harness/06 Roadmap/01 Harness Roadmap.md` (§2 status, §5.12); 2 story-to-product edges indexed; @product-architect OK on pass 2. Deviation from Architecture.md's Publish list (developer J1/J2): pi install/launch rows in `01 Install.md`/`00 Overview.md` deferred to /dev Document because the commands are not released. Deferred to /dev Document: Engineering Guide 04 (repo + canonical copy), canonical 05 MCP Setup, Release Runbook §8, 09 Distribution 01 Install / 00 Overview command row / 02 Update, 02 Quick Start, Roadmap pi → supported, package + e2e LLD |
| 2026-12-07 | Completion | Outcome approved. Implementation tickets: skipped (developer choice). Story archived to `docs/Stories/product-design/approved/`; relative links checked (none broken); graph edges are id-based and unaffected. Tracker sync: not applicable — local design ID, no GitHub issue                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

---

## Implementation Tickets

_Filled in during Completion after implementation tickets are created._

| Ticket | Summary                                                                                                                    | Tracker |
| ------ | -------------------------------------------------------------------------------------------------------------------------- | ------- |
| —      | Not published: developer chose Skip at Completion (2026-12-07). The 7 work items stay in `solution/Efforts.md` for `/dev`. | —       |
