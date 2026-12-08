---
id: f1bf1130
type: Implementation Plan
title: DESIGN-20261207-0R8A — Plan: Pi Coding Agent Host Support
description: How the implementation-harness package gains pi as its fourth host, step by step, with acceptance criteria
tags: [implementation-harness, pi, host support, implementation plan]
generated: { by: process:dev-plan, at: 2026-12-07T13:51:47Z }
updated: { by: process:dev-plan, at: 2026-12-07T14:30:00Z }
---

# DESIGN-20261207-0R8A: Pi Coding Agent Host Support — Plan

| Field   | Value                                       |
| ------- | ------------------------------------------- |
| Ticket  | DESIGN-20261207-0R8A                        |
| Intent  | [0-intent.md](0-intent.md)                  |
| Branch  | `docs/design-20261207-0r8a-pi-host-support` |
| Created | 2026-12-07                                  |

## Solution

Pi becomes a fourth entry in the provider model the package already has. Nothing in that model changes shape.
The spec is the approved design: [Architecture.md](../solution/Architecture.md) (AD-1 to AD-15) and [Efforts.md](../solution/Efforts.md).
The work stays inside `skills/implementation-harness/`, with tests in `apps/implementation-harness-e2e/` (_Implementation Harness E2E_ container). The version stamp feeds the _Harness Release Pipeline_; the five channels are unchanged.
It reuses the existing `providers` manifest, the adaptor folder layout, the shared-output ownership record (`providers: [...]`) that `.mcp.json` already uses, and the Copilot provider tests as the model for the pi tests.
Efforts items 1 to 5 are Implement steps. Item 6, the live smoke, is Step 8, ahead of the patch rules (Step 9), unlike the Efforts delivery order: I write a manual runbook, and the developer sets up pi, logs in, launches it and runs a lifecycle skill by hand (developer direction at plan review). Item 7, the version stamp, runs in Completion after every `feat(harness)` commit exists, because `version-harness.mjs` computes the version from those commits (RF-5).

```mermaid
flowchart LR
    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
    classDef existing fill:#2C3E50,stroke:#1A252F,color:#fff

    MAN["manifest.json + settings.json<br/>providers.pi"]:::changed
    CON["constants.mjs<br/>PROVIDER_NAMES, prefix 1-8"]:::changed
    AF["agent-format.mjs<br/>pi agent + tool map"]:::changed
    MC["mcp-config.mjs<br/>pi settings + mcp"]:::changed
    PA["provider-adapter.renderItem<br/>passes skill_exclusions"]:::changed
    PL["plan-provider-launch.mjs<br/>shared AGENTS.md, exclusions, dropped_tools"]:::changed
    MAT["materialize-launch.mjs<br/>receipt dropped_tools"]:::changed
    FIN["finalize-launch.mjs<br/>verified_at"]:::changed
    RW["refresh-docs-writer-row.mjs<br/>host-keyed rows"]:::changed
    ADP["adaptors/pi/* (8)"]:::changed
    CLI["install CLI<br/>pi provider, detection, hints"]:::changed
    REF["launch + patch references"]:::existing

    MAN --> CON --> PL
    AF --> PA
    MC --> PA --> PL --> MAT --> FIN --> CLI
    ADP --> PL
    RW -.patch apply.-> REF
    REF --> PL
```

Planning decisions:

- **Host-keyed docs-writer rows.** In a shared `AGENTS.md`, the first cell names the host: `@docs-writer (Codex)` and `@docs-writer (pi)`. For pi, `refreshDocsWriterRow(markdown, 'pi')` adds `bash` to the `(pi)` row. When a file has no keyed rows, which happens with pi alone, it updates the plain `@docs-writer` row instead. Claude and Copilot behaviour stays as it is.
- **Exclusions travel in the plan.** `.pi/settings.json` depends on the project (`.agents/skills` contents) and on which other providers are selected. So the planner freezes `skill_exclusions` on the pi settings entry, and `renderItem` passes them to `renderConfig`. `provider-adapter.mjs` keeps its path and export surface.
- **Dropped tools travel in the plan.** The planner records `dropped_tools` on each pi agent entry, using a `piAgentTools()` helper from `agent-format.mjs`. `materialize-launch.mjs` copies the list into the receipt file entry.
- **One shared `AGENTS.md`.** `planInstructions()` groups instruction targets by path, as `planConfigOutputs()` already does. A Codex+pi selection yields one derived output with `providers: ["codex", "pi"]` and a rule naming both hosts' values. `INTERFACE.md`'s "Another provider's paths" ban gets an exception for this shared case.
- **The canonical guide docs stay in Document.** `canonical/docs/Engineering Guide/04 AI Coding Tool Compatibility.md` and `05 MCP Setup.md` (pi credentials) are updated there, together with the repo docs (intent answer 2). Package references and `README.md`/`00-overview.md` host lists change in Implement.
- **Old verification receipts.** A `verification.json` without `verified_at` predates this change. `update` and `doctor` still use its run's `providers`, ordered by file mtime after every run with `verified_at`. A run of any age counts as a receipt, so an existing Codex user keeps one hint (RF-2).
- **Test placement.** New pi cases live in `pi-provider.spec.ts`, not spread over `provider-config.spec.ts`, `provider-launch.spec.ts` and patch-state tests as the design's Verification table lists. Coverage is the same; one file mirrors `copilot-provider.spec.ts`. The `verified_at` case goes in `provider-launch.spec.ts`, which already runs `finalize-launch.mjs` (RF-9, RF-10).
- **Exclusion refresh in patch apply is a written rule.** `05-patch-apply.md` tells apply to recompute the entries with the AD-5 rule. It is checked by a content test, not by running the planner (RF-13, accepted).

## Acceptance Criteria

- [ ] `AC-1` — `loadManifest()` accepts `providers.pi` with the AD-2 paths, `invocationPrefix: "/skill:"`, `runtimeSource: "adaptors/pi"`. `providerText('{{provider:invoke:dev}}', 'pi')` returns `/skill:dev` (`pi-provider.spec.ts`).
- [ ] `AC-2` — The prefix validator accepts `/`, `$` and `/skill:`. It rejects a 9-character prefix and a prefix containing a space. `pi` is in `PROVIDER_NAMES`, and `PROVIDER_SKILL_FOLDERS` holds `.pi/skills` (`pi-provider.spec.ts`, `state-root.spec.ts`).
- [ ] `AC-3` — `renderAgent(text, 'pi', name)` writes frontmatter `name`, `description` and `tools` with mapped lower-case names, and no `model`. `piAgentTools('Read, Glob, mcp__atlassian__*')` returns tools `read, find` and dropped `mcp__atlassian__*`. The pi delegation page and rendered pi agents pass the worker-brief rules (`pi-provider.spec.ts`, `worker-briefs.spec.ts`).
- [ ] `AC-4` — `renderConfig('mcp', 'pi', …)` writes a top-level `mcpServers` object. stdio servers carry `command`, `args` and `env` with `${VAR}` values; HTTP servers carry `url` and `headers.Authorization: "Bearer ${VAR}"`. No `auth`, `oauth` or `!command` values appear (`pi-provider.spec.ts`).
- [ ] `AC-5` — A pi plan renders `.pi/skills/<skill>/SKILL.md`, `.pi/skills/<skill>/runtime/*.md` from `adaptors/pi`, `.pi/agents/<name>.md`, `.pi/harness-runtime/{delegation,credentials}.md`, `.pi/settings.json` and `.pi/mcp.json` (`pi-provider.spec.ts`).
- [ ] `AC-6` — A Codex+pi plan has exactly one `AGENTS.md` derived output with `providers: ["codex", "pi"]`, and its rule names both invocation forms, skills paths, agents paths and one docs-writer row per host. A Claude+pi plan has both `CLAUDE.md` and `AGENTS.md`. `buildPlan` raises no duplicate-target error (`pi-provider.spec.ts`).
- [ ] `AC-7` — `.pi/settings.json` holds `!**/.agents/skills/<name>/**` for each selected skill already in `.agents/skills` or rendered there by Codex in the same plan. It holds none for unselected skills and none for `implementation-harness`. The same `skill_exclusions` appear in the comparison render and in each reserved-derivation `renderings` element, and materialize rejects a malformed entry (`pi-provider.spec.ts`).
- [ ] `AC-8` — After `materialize-launch.mjs --write`, the receipt's entry for each pi agent records `dropped_tools`, an empty list when nothing was dropped (`pi-provider.spec.ts`).
- [ ] `AC-9` — `refreshDocsWriterRow` with `pi` adds `bash` only to the `@docs-writer (pi)` row of a shared table. It leaves `@docs-writer (Codex)` untouched and is idempotent. In a pi-only file it updates the plain row (`pi-provider.spec.ts`).
- [ ] `AC-10` — `canonical/adaptors/pi/` holds the eight runtime files named in `manifest.runtimeFiles`. Each states a detect, a native and a fallback path. `review.md` records `pending` or `blocked` and never calls self-review independent. `delegation.md` passes `agentScope: "both"` when supported, checks child trust and records the fallback reason, forbids adding `--approve`, forbids answering the project-agent prompt, and says the developer's answer to that prompt never counts as lifecycle approval. `host-capabilities.md` names `canonical/adaptors/pi/` (`pi-provider.spec.ts` content checks).
- [ ] `AC-11` — The launch references name pi: the Q6 list in `02-launch-questions.md`, `01a-launch-plan.md`, Block C in `01b-launch-install.md`, and a `## Pi` section in `08-provider-launch.md` covering rendered files, dropped tools listed in the launch report (the stated exception to "unsupported fields fail"), the exclusion rule, the shared `AGENTS.md` rule and the trust, then `/reload`, next steps (`pi-provider.spec.ts` content checks).
- [ ] `AC-12` — The install CLI detects in order claude, pi, codex, copilot (`.pi/` plus `.agents/` selects pi first) and `--provider` flags win. `init --provider pi` places the package in `.pi/skills/implementation-harness/` and prints `/skill:implementation-harness launch`. `init --provider codex --provider pi` places the package only in `.agents/skills/` and records a single `path` in `package.local.json`. The no-provider error names `.pi/` and `--provider claude|codex|copilot|pi` (`cli/commands.spec.ts`).
- [ ] `AC-13` — `update` and `doctor` print one hint per provider recorded in the newest verified launch receipt, chosen by `verified_at`. With no receipt, they print one hint per host reading the package folder: `$implementation-harness …` and `/skill:implementation-harness …` for `.agents/skills/`. A receipt without `verified_at` still counts (RF-2), and the marketplace launch line keeps the `artisyn:implementation-harness` form. `finalize-launch.mjs --write` writes `verified_at` as a UTC ISO timestamp (`cli/commands.spec.ts`, `provider-launch.spec.ts`).
- [ ] `AC-14` — The patch references state the five AD-15 rules: pi tool-name mapping back to canonical names, `dropped_tools` not harvested as deletions, exclusion entries never harvested into `canonical/settings.json`, exclusion refresh on apply, and the shared `AGENTS.md` record with host-keyed docs-writer refresh. There is one content check per rule (`pi-provider.spec.ts`).
- [ ] `AC-15` — No regression for existing hosts. `yarn nx run implementation-harness-e2e:unit`, `:typecheck` and `:lint` pass. Existing Claude, Codex and Copilot behaviour is unchanged; only text assertions that list hosts are updated for pi.
- [ ] `AC-16` — After the `feat(harness)` commits and the Document commits, `yarn harness:version` stamps the package version (committed as `chore(harness-release): <version>` in Completion). The changelog lists pi host support, and `node scripts/release/version-harness.mjs --check` passes.
- [ ] `AC-17` — The developer runs the live smoke by hand from `impl/3-pi-smoke.md` on a recorded pi version. It covers pi setup and login, one install CLI install, one `pi --skill` start, trust, launch and a lifecycle skill run (`/skill:evolve`). The run must show context loading, delegation or its fallback, an approval gate, checks, resumption and no collision warning on rendered lifecycle skills. Each result is filled in the runbook and summarised in `2-report.md`.
- [ ] `AC-18` — Out of scope holds: no pi extension files, no new channel, no release workflow change, and no credential or `auth` value in any rendered pi file (`git diff --stat` review plus the AC-4 assertion).

## Steps

### Step 1 — Tests: pi provider, install CLI and reference contracts

**Changes:**

- `apps/implementation-harness-e2e/src/tests/unit/pi-provider.spec.ts` — new; cases for AC-1 to AC-11 and AC-14. It uses the Copilot spec's fixtures (`copilot-provider.spec.ts`). Type: unit; framework: Vitest.
- `apps/implementation-harness-e2e/src/tests/unit/cli/commands.spec.ts` — new cases for AC-12 and AC-13 (detection order, `--provider pi`, no-provider error, per-provider hints from the newest verified receipt, no-receipt fallback).
- `apps/implementation-harness-e2e/src/tests/unit/state-root.spec.ts` — case: a package in `.pi/skills/implementation-harness` is located (AC-2).
- `apps/implementation-harness-e2e/src/tests/unit/provider-launch.spec.ts` — case: `verification.json` carries `verified_at` (AC-13).
- `apps/implementation-harness-e2e/src/tests/unit/worker-briefs.spec.ts` — `pi` added to `ADAPTORS` and `OUTPUTS` (`.pi/agents`, `md`, `.pi/harness-runtime`) (AC-3).

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`
> Expected: the suite runs. The new cases fail for the expected reasons (`Invalid provider paths` for pi, missing adaptor files including the pi worker-brief case, missing `verified_at`, unknown provider `pi`). All existing cases still pass.

### Step 2 — Manifest: pi provider entry and validator

**Changes:**

- `skills/implementation-harness/canonical/manifest.json` — `providers.pi` per the design (AD-1 to AD-3).
- `skills/implementation-harness/canonical/settings.json` — `"pi": {}`.
- `skills/implementation-harness/scripts/lib/constants.mjs` — `PROVIDER_NAMES` gains `pi`; `INVOCATION_PREFIX_RE = /^\S{1,8}$/`; comments updated.
- `skills/implementation-harness/scripts/lib/state-root.mjs` — `PROVIDER_SKILL_FOLDERS` gains `.pi/skills`.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`
> Expected: AC-1, AC-2 and the `state-root` case pass. Render and plan cases for pi still fail (the renderers have no pi branch yet). Existing cases pass.

### Step 3 — Renderers: pi agent, settings and MCP output

Depends on Step 2.

**Changes:**

- `skills/implementation-harness/scripts/lib/agent-format.mjs` — `PI_TOOLS` map and exported `piAgentTools(tools)`; `renderPiAgent` (name, description, tools; never `model`); `renderAgent` dispatches `pi`.
- `skills/implementation-harness/scripts/lib/mcp-config.mjs` — accepts `pi`. Settings are `settings.pi` plus a `skills` list from an optional `{ skillExclusions }` argument. The MCP output is `mcpServers` with `command`/`args`/`env` or `url`/`headers`, `${VAR}` only.
- `skills/implementation-harness/scripts/provider-adapter.mjs` — `renderItem` passes `item.skill_exclusions` through to `renderConfig`. Path and exports are unchanged.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`
> Expected: AC-3 and AC-4 pass; Copilot, Claude and Codex render cases are unchanged and green.

### Step 4 — Launch planner and receipt: shared AGENTS.md, exclusions, dropped tools, docs-writer rows

Depends on Steps 2 and 3.

**Changes:**

- `skills/implementation-harness/scripts/plan-provider-launch.mjs` — `planInstructions` groups by target. A shared target gets `providers` and a rule listing each host's invocation form, skills path, agents path and a keyed docs-writer row. The pi settings entry carries `skill_exclusions`, computed from the selected skills, existing `.agents/skills/<name>` folders and a Codex selection, never `implementation-harness`. Pi agent entries carry `dropped_tools`. `planProviderConfig` passes `skill_exclusions` into the `desired` render, and each reserved-derivation `renderings` element records them, so the comparison, the materialize re-render and Block C all agree (RF-3).
- `skills/implementation-harness/scripts/materialize-launch.mjs` — copies `dropped_tools` into the receipt file entry and validates it as an array of strings. Validates `skill_exclusions` as strings matching `!**/.agents/skills/<safe-name>/**`.
- `skills/implementation-harness/scripts/refresh-docs-writer-row.mjs` — `pi: 'bash'` plus the host-keyed row matching (planning decision 1). The CLI loop edits a shared `AGENTS.md` once per host row.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`
> Expected: AC-5 (paths other than the runtime files), AC-6, AC-7, AC-8 and AC-9 pass. `provider-config.spec.ts`, `provider-launch.spec.ts` and `materialize-launch.spec.ts` stay green.
> Live check: run `node skills/implementation-harness/scripts/plan-provider-launch.mjs --root <tmp project with .agents/skills/dev> --selection <codex+pi selection>` on a temp project. Expected: one `AGENTS.md` derived output with `"providers": ["codex", "pi"]` and a `.pi/settings.json` entry with `skill_exclusions: ["!**/.agents/skills/dev/**"]`.

### Step 5 — Runtime: pi procedures and host capability row

Depends on Step 2.

**Changes:**

- `skills/implementation-harness/canonical/adaptors/pi/{browser,context,credentials,delegation,interaction,planning,review,task-tracking}.md` — eight procedures per the Design's runtime table (detect, native, fallback; AD-6, AD-8, AD-10, AD-11). Written in short plain sentences, matching the Copilot adaptor's length and voice.
- `skills/implementation-harness/references/host-capabilities.md` — pi row: read `canonical/adaptors/pi/` when the host is pi.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`, then `node skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs skills/implementation-harness/canonical/adaptors/pi/*.md`
> Expected: AC-5 (runtime files) and AC-10 pass. The plain-English check reports no errors.

### Step 6 — Launch references: pi in plan, questions, install and provider launch

Depends on Steps 4 and 5.

**Changes:**

- `skills/implementation-harness/references/launch/02-launch-questions.md` — pi in the Q6 provider list.
- `skills/implementation-harness/references/launch/01a-launch-plan.md` — pi in the plan.
- `skills/implementation-harness/references/launch/01b-launch-install.md` — pi files under Block C, including the reserved derivation for an existing `.pi/settings.json`.
- `skills/implementation-harness/references/launch/08-provider-launch.md` — new `## Pi` section (rendered files, dropped tools listed in the launch report as the exception to "unsupported fields fail", exclusion rule, shared `AGENTS.md`, trust then `/reload`).
- `skills/implementation-harness/canonical/root-instructions/INTERFACE.md` — pi's root file is `AGENTS.md`; shared-file per-host values; keyed docs-writer rows; the pi row lists `bash`.
- `skills/implementation-harness/references/00-overview.md`, `skills/implementation-harness/README.md` — pi in the host lists.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache` and `node skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs <changed .md files>`
> Expected: AC-11 passes; existing launch-report and documentation specs stay green; no plain-English errors.

### Step 7 — install CLI: pi provider, detection order and per-provider hints

Depends on Step 2. Runs independently of Steps 3 to 6.

**Changes:**

- `skills/implementation-harness/bin/lib/providers.mjs` — `pi: { dir: '.pi', skills: '.pi/skills', prefix: '/skill:' }`. Key order claude, pi, codex, copilot. `readersOf(skillsFolder)` returns the hosts that read a folder (`.agents/skills` → codex and pi).
- `skills/implementation-harness/bin/artisyn-implementation-harness.mjs` — help text and no-provider error list pi. `update` and `doctor` resolve hint providers from the newest verified launch run (`.harness/state/launch/runs/*/verification.json` by `verified_at`, then its `materialization.json` `providers`), falling back to `readersOf`. They print one hint per provider. A run without `verified_at` is ordered by file mtime after timestamped runs (RF-2). The marketplace launch line keeps its `artisyn:implementation-harness` rewrite.
- `skills/implementation-harness/scripts/finalize-launch.mjs` — `verified_at: new Date().toISOString()` in `verification.json`.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit-cli --skip-nx-cache` then `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`
> Expected: AC-12 and AC-13 pass; existing init, update and doctor cases stay green.
> Live check: `node skills/implementation-harness/bin/artisyn-implementation-harness.mjs init --provider pi` in a temp git project. Expected: `.pi/skills/implementation-harness/` exists, and the output ends with `/skill:implementation-harness launch`.

### Step 8 — Live smoke: manual runbook for pi (developer-run)

Depends on Steps 2 to 7. Runs before the patch rules (developer direction at plan review). Manual: it needs the developer's pi model login, so I write the instructions and the developer runs them.

**Changes:**

- `impl/3-pi-smoke.md` — new runbook with exact commands and a result table to fill in. It never contains credentials. Sections:
  1. **Set up pi:** check `pi --version` and record it (1.8.0 is installed locally). Log in with `pi auth login <provider>` or a provider environment variable; nothing is written to the project.
  2. **Install:** in a fresh temp git project, `node <repo>/skills/implementation-harness/bin/artisyn-implementation-harness.mjs init --provider pi`. Expect `.pi/skills/implementation-harness/` and the printed `/skill:implementation-harness launch`.
  3. **Trust and launch:** start `pi` in the project, trust it (prompt or `/trust`, then `/reload`), and run `/skill:implementation-harness launch` selecting pi and the `evolve` skill. Expect `.pi/skills/evolve/`, `.pi/agents/*.md`, `.pi/settings.json`, `.pi/mcp.json`, `.pi/harness-runtime/` and `AGENTS.md`.
  4. **Run a lifecycle:** `/skill:evolve reflect` on a small request. Observe context loading, delegation or its recorded fallback, one approval gate answered by the developer, and a check run.
  5. **Resume:** quit pi, start it again and resume the same evolve session. Expect it to continue from the report, not restart.
  6. **Collision and `pi --skill`:** confirm no duplicate-skill warning for rendered lifecycle skills. In a second temp project, start with `pi --skill <path-to-package> "/skill:implementation-harness launch"` and confirm launch starts.

**Verification:**

> Manual (developer): each runbook row filled with pass or fail, the pi version and a one-line observation.
> I then check the filled runbook and record an acceptance check (`--source developer`) for AC-17. A failed row is fixed in the relevant step before Test, or recorded as tech debt if you choose that.

### Step 9 — Patch references: pi harvest and apply rules

Depends on Steps 4 and 6, and runs after the live smoke (Step 8), so the pi harvest and apply rules reflect what the smoke showed about real pi outputs.

**Changes:**

- `skills/implementation-harness/references/patch/06-patch-state.md` — `## Pi provider outputs`, holding the five AD-15 rules, next to the Copilot section.
- `skills/implementation-harness/references/patch/04-patch-harvest.md` — tool-name reverse mapping, `dropped_tools` and exclusion entries are not harvested.
- `skills/implementation-harness/references/patch/05-patch-apply.md` — exclusion refresh on apply. The docs-writer row refresh is keyed by host and covers pi (`--provider pi`).

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache` and the plain-English check on the three files
> Expected: AC-14 passes; `plain-english-patch.spec.ts` and `patch.grader.spec.ts` stay green.

### Version stamp — not an Implement step

`yarn harness:version` computes the version from the `feat(harness)` commits, so it runs after the Implement and Document commits exist. That happens in Completion, before the PR text. Its commit, `chore(harness-release): <version>`, is part of Completion's combined ask. `version-harness.mjs --check` then confirms AC-16 (RF-5).
