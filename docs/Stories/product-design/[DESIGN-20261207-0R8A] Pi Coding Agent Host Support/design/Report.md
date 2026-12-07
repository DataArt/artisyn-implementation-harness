---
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
current_stage: research
completed_stages: [context-gathering, ceremony, frame]
selected_artifacts: []
next_action: 'Research D1 Pi adapter, then D2 Channel for pi users'
context_fingerprint: ''
```

Update this block whenever a phase starts, completes, or is invalidated. The
`selected_artifacts` values are interface names (`architecture`, `design`, `stack`,
`efforts`) and are the source of truth for downstream review, publish, and resume.

## Evidence

| Source                                                                                                  | Read at stage     | Relevant decision or constraint                                                                                                                                                                              | Reference/version  |
| ------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| Developer request (chat)                                                                                | context-gathering | "Adopt implementation harness for PI". Developer has pi installed locally and asked about project-level login/config                                                                                         | 2026-12-07         |
| `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`                                             | context-gathering | Harness supports Claude, Codex, Copilot CLI through one canonical manifest. "Other coding tools require a separately implemented and verified adapter; this package does not claim support for them."        | updated 2026-12-02 |
| `skills/implementation-harness/canonical/manifest.json`                                                 | context-gathering | `providers` map per host: skills, agents, instructions, settings, mcp, invocationPrefix, agentFormat, agentRuntime, runtimeSource. Pi needs a fourth entry                                                   | current `main`     |
| `skills/implementation-harness/canonical/adaptors/{claude,codex,copilot}/`                              | context-gathering | Each host ships 8 runtime procedures: browser, context, credentials, delegation, interaction, planning, review, task-tracking. Pi needs its own set                                                          | current `main`     |
| `.claude/skills/design/runtime/delegation.md`, `task-tracking.md`                                       | context-gathering | Procedures already define fallbacks: orchestrator dispatches reviewers when nested delegation is missing; report-only tracking when no native tracker                                                        | current `main`     |
| `skills/implementation-harness/SKILL.md`                                                                | context-gathering | Launch resolves provider scope; invocation syntax is host-specific (`/` vs `$`); multi-provider installs are supported                                                                                       | current `main`     |
| `docs/Harness/09 Distribution/00 Overview.md`, `01 Install.md`                                          | context-gathering | Six channels; plugin marketplace covers Claude/Codex/Copilot only; npm/ZIP install CLI takes `--provider claude\|codex\|copilot`; launch command table is per host                                           | updated 2026-11-17 |
| `docs/Harness/06 Roadmap/01 Harness Roadmap.md` §2, §host smoke tests                                   | context-gathering | Open question "what does a tool-agnostic harness look like?". Each support claim needs a tested host/version and recorded live results                                                                       | current `main`     |
| `docs/Stories/product-design/approved/[DESIGN-20261115-CO1T] Harness Distribution and Release Channels` | context-gathering | Precedent: prior product design that set the channels and per-host install commands                                                                                                                          | approved           |
| pi docs `skills.md` (installed package)                                                                 | context-gathering | Pi implements the Agent Skills spec. Discovers `.pi/skills/` **and** `.agents/skills/`; invoked as `/skill:name`; `allowed-tools` parsed but ignored                                                         | pi 1.8.0           |
| pi docs `configuration.md`, `settings.md`                                                               | context-gathering | Project config in `.pi/` (`settings.json`, `mcp.json`, `APPEND_SYSTEM.md`, `extensions/`, `skills/`, `prompts/`), loaded only after project trust. Reads `AGENTS.md`/`CLAUDE.md` context files without trust | pi 1.8.0           |
| pi docs `providers.md`, `environment-variables.md`                                                      | context-gathering | Credentials live only in `<agent-dir>/auth.json` or provider env vars (`ANTHROPIC_API_KEY` …); no project-level auth file                                                                                    | pi 1.8.0           |
| pi docs `extensions.md` (example list)                                                                  | context-gathering | No built-in subagents, todo, plan mode or ask-user tools. Examples exist as extensions: `subagent/`, `todo.ts`, `plan-mode/`, `question.ts`, `questionnaire.ts`                                              | pi 1.8.0           |
| Doc graph search (`node docs/.og/cli.mjs search`)                                                       | context-gathering | Terms provider/Codex/runtime/host agent/AGENTS.md point to the compatibility guide, Explore competitor docs and the CO1T design                                                                              | current `main`     |

## Status

| Field  | Value                                                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ticket | DESIGN-20261207-0R8A                                                                                                                                                                |
| Branch | `docs/design-20261207-0r8a-pi-host-support`                                                                                                                                         |
| Status | 🔄 In Progress                                                                                                                                                                      |
| Phase  | 🎯 Context Gathering ✅ · 🚀 Ceremony ✅ · 📋 Frame ✅ · 🔍 Research 🔄 · 🏗 Evaluate ⏳ · 📦 Solution ⏳ · 🔎 Review ⏳ · 💬 Address Feedback ⏳ · 📤 Publish ⏳ · 🏁 Completion ⏳ |

---

## Stage Metrics

<!-- design-metrics:start -->

Source: [stat.json](stat.json). **Elapsed** = wall-clock time from the stage's first start to its completion (includes any wait). **Work** = summed observed work intervals (active effort) within that span. **Wait** = summed observed wait intervals (blocked on developer input, approval, or an external dependency) within that span. Work + Wait can read less than Elapsed when time went unclassified, or more after a retry reopened the stage. Durations are shown as `Xh Ym Zs`, rounded to the nearest second; open intervals are excluded from Elapsed/Work/Wait. Token subtotals have unavailable coverage; ticket usage is not allocated to individual units.

Observed work: 3m 11s · Wait to date: 1h 34m 34s (closed 1h 34m 34s + current 0s) · Unclassified: 11s

| Stage                         | Started (UTC)            | Completed (UTC)          | Elapsed     | Work   | Wait      | Input tokens | Output tokens | Coverage            | Attempts | Failed checks |
| ----------------------------- | ------------------------ | ------------------------ | ----------- | ------ | --------- | ------------ | ------------- | ------------------- | -------- | ------------- |
| context-gathering (completed) | 2026-12-07T10:02:22.519Z | 2026-12-07T11:11:17.344Z | 1h 8m 55s   | 0s     | 1h 8m 55s | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| ceremony (completed)          | 2026-12-07T11:11:22.503Z | 2026-12-07T11:19:04.106Z | 7m 42s      | 20s    | 7m 22s    | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| frame (active)                | 2026-12-07T11:19:09.592Z | unavailable              | unavailable | 2m 51s | 18m 18s   | unavailable  | unavailable   | from_tracking_start | 1        | 0             |
| research (pending)            | unavailable              | unavailable              | unavailable | 0s     | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| evaluate (pending)            | unavailable              | unavailable              | unavailable | 0s     | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| solution (pending)            | unavailable              | unavailable              | unavailable | 0s     | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| review-gate (pending)         | unavailable              | unavailable              | unavailable | 0s     | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| address-feedback (pending)    | unavailable              | unavailable              | unavailable | 0s     | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| publish (pending)             | unavailable              | unavailable              | unavailable | 0s     | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |
| completion (pending)          | unavailable              | unavailable              | unavailable | 0s     | 0s        | unavailable  | unavailable   | from_tracking_start | 0        | 0             |

<!-- design-metrics:end -->

## Assumptions

_Filled in during Research OQ triage. One row per open question answered or classified._

| #   | Open question | V/E | Answer / status |
| --- | ------------- | --- | --------------- |

---

## WAF Assessment

_Filled in during the Evaluate phase closing step and updated by any `patterns/waf-review.md` invocation._

<!-- Append dated blocks here. Each block added by Evaluate or the waf-review pattern. -->

---

## Gate

- Approver: —
- Draft MR: —
- Approved: — _(a date once approved, or `declined`)_
- Decline reason: — _(filled in by Address Feedback only if declined)_

---

## Efforts

| Date       | Phase    | Notes                                                                                                                  |
| ---------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| 2026-12-07 | Ceremony | No tracker issue (free-form local ID); tracker step skipped. Branch checked out by developer.                          |
| 2026-12-07 | Frame    | 3 known requirements, 4 proposed requirements accepted; 2 decisions confirmed (D1 Pi adapter, D2 Channel for pi users) |

---

## Implementation Tickets

_Filled in during Completion after implementation tickets are created._

| Ticket | Summary | Tracker |
| ------ | ------- | ------- |
