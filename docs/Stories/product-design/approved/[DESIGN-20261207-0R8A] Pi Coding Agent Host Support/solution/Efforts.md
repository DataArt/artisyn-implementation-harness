---
id: 57ba3221
type: Solution Efforts
title: 'DESIGN-20261207-0R8A — Efforts: Pi Coding Agent Host Support'
description: Work breakdown, completion evidence and delivery order for adding pi as the fourth harness host
tags: [solution efforts, work breakdown, implementation-harness, pi, host support]
generated: { by: process:design-solution, at: 2026-12-07T13:30:00Z }
updated: { by: process:design-solution, at: 2026-12-07T15:00:00Z }
---

# DESIGN-20261207-0R8A — Efforts: Pi Coding Agent Host Support

Delivery starts with the manifest entry; runtime, launch, patch rules and the install CLI build on it, and a live smoke gates the support claim.

All work items sit in the `implementation-harness` package and are owned by `@implementation-harness`. Components and decisions are in [Architecture.md](Architecture.md).

## Work breakdown

| #   | Summary                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Type  | Layer                         | Depends on |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ----------------------------- | ---------- |
| 1   | `pi` provider in `canonical/manifest.json` and `canonical/settings.json`; `PROVIDER_NAMES` and the prefix validator in `scripts/lib/constants.mjs`; `.pi/skills` in `PROVIDER_SKILL_FOLDERS` (`scripts/lib/state-root.mjs`); unit tests                                                                                                                                                                                                                                                                                                                                              | feat  | Harness package (manifest)    | —          |
| 2   | Eight `canonical/adaptors/pi/` procedures; pi row in `references/host-capabilities.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | feat  | Harness package (runtime)     | 1          |
| 3   | Launch for pi: `## Pi` in `references/launch/08-provider-launch.md`; Q6, plan and Block C updates in `02-launch-questions.md`, `01a-launch-plan.md`, `01b-launch-install.md`; pi branches in `scripts/lib/agent-format.mjs` and `scripts/lib/mcp-config.mjs`; shared `AGENTS.md` planning in `scripts/plan-provider-launch.mjs` with host-keyed rows in `canonical/root-instructions/INTERFACE.md` and `scripts/refresh-docs-writer-row.mjs`; per-skill exclusion entries; `dropped_tools` per agent in the launch receipt (`scripts/materialize-launch.mjs`); `pi-provider.spec.ts` | feat  | Harness package (launch)      | 1, 2       |
| 4   | install CLI: `pi` provider in `bin/lib/providers.mjs`, detection order claude, pi, codex, copilot; `update` and `doctor` hints per recorded provider in `bin/artisyn-implementation-harness.mjs`; `verified_at` in `verification.json` (`scripts/finalize-launch.mjs`); install CLI tests                                                                                                                                                                                                                                                                                            | feat  | Harness package (install CLI) | 1          |
| 5   | Patch harvest and apply rules for pi in `references/patch/04-patch-harvest.md`, `05-patch-apply.md`, `06-patch-state.md`; patch-state tests                                                                                                                                                                                                                                                                                                                                                                                                                                          | feat  | Harness package (patch)       | 1, 3       |
| 6   | Live smoke on a recorded pi version                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | chore | Verification                  | 3, 4, 5    |
| 7   | Version stamp and changelog (`yarn harness:version`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | chore | Release                       | 1–5        |

Item 6 is developer-run, because it needs a pi model login.

## Done when

| #   | Done when                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Decisions                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 1   | Manifest unit test passes for the `providers.pi` entry; validator unit test accepts `/skill:`, rejects a prefix over 8 characters and knows `pi`; `PROVIDER_SKILL_FOLDERS` holds `.pi/skills`.                                                                                                                                                                                                                                                                                                                                                             | AD-1, AD-2, AD-3                    |
| 2   | Procedure unit checks cover detect, native and fallback wording for all eight procedures; self-review is never labelled independent; the review fallback records the check as `pending` (or `blocked`) with evidence; delegation never adds `--approve` to a child and never answers the project-agent prompt.                                                                                                                                                                                                                                             | AD-6, AD-8, AD-10, AD-11            |
| 3   | `pi-provider.spec.ts` asserts the rendered `.pi/` paths and role agents; Codex+pi renders one `AGENTS.md` recorded with `providers: [codex, pi]`, both hosts' values and one docs-writer row per host; Claude+pi renders both root files; `.pi/settings.json` holds one exclusion entry per rendered lifecycle skill already in `.agents/skills` or rendered there by the same plan, and none for `implementation-harness`; `.pi/mcp.json` has the `mcpServers` shape with `${VAR}` references only; the launch receipt records `dropped_tools` per agent. | AD-1, AD-2, AD-4, AD-5, AD-8, AD-11 |
| 4   | install CLI unit tests pass for detection order, `--provider pi`, first-provider placement, and `update` and `doctor` hints per provider from the newest verified receipt (by `verified_at`), and one hint per reading host in the no-receipt fallback.                                                                                                                                                                                                                                                                                                    | AD-12, AD-13                        |
| 5   | Patch-state unit tests pass, one per pi rule: tool-name mapping, dropped tools listed in `dropped_tools` not harvested as deletions, exclusion entries kept out of `canonical/settings.json`, exclusion refresh on apply, shared `AGENTS.md` record.                                                                                                                                                                                                                                                                                                       | AD-4, AD-5, AD-15                   |
| 6   | Smoke record on a recorded pi version is attached to the implementation story: context loading, delegation-or-fallback, approval, checks, resumption, no collision warning on rendered lifecycle skills, one install CLI install and one `pi --skill` start.                                                                                                                                                                                                                                                                                               | AD-5, AD-6, AD-10, AD-12, AD-14     |
| 7   | `yarn harness:version` has stamped the version and the changelog lists the pi host.                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | —                                   |

## Delivery order

Item 4 runs in parallel with items 2, 3 and 5. The smoke waits for launch, patch rules and the install CLI.

```mermaid
flowchart LR
  classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
  classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
  classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
  classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D

  subgraph PKG["Harness package"]
    W1["1 Manifest and validator"]:::primary
    W2["2 Pi runtime procedures"]:::primary
    W3["3 Launch for pi"]:::primary
    W4["4 install CLI"]:::primary
    W5["5 Patch rules for pi"]:::primary
  end
  W6["6 Live smoke (developer-run)"]:::external
  W7["7 Version stamp"]:::store

  W1 --> W2 --> W3 --> W5
  W1 --> W3
  W1 --> W4
  W1 --> W5
  W3 --> W6
  W4 --> W6
  W5 --> W6
  W1 & W2 & W3 & W4 & W5 --> W7

  style PKG fill:#F5F9FD,stroke:#2C5F8A,color:#2C5F8A
```

## Effort estimate

The developer supplies the estimates.

| #         | Description                                   | Estimate |
| --------- | --------------------------------------------- | -------- |
| 1         | Manifest entry and prefix validator           |          |
| 2         | Pi runtime procedures and host capability row |          |
| 3         | Launch for pi and `pi-provider.spec.ts`       |          |
| 4         | install CLI pi provider and command hints     |          |
| 5         | Patch harvest and apply rules for pi          |          |
| 6         | Live smoke and record                         |          |
| 7         | Version stamp and changelog                   |          |
| **Total** |                                               |          |

Recorded follow-ups (not scheduled): curated pi extensions and a native pi npm package, re-evaluated together if extensions are wanted.
