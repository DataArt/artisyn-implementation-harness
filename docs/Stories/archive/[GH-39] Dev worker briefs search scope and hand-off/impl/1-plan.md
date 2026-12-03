---
id: 95ffb8c6
type: Implementation Plan
title: 'GH-39: Dev worker briefs name search scope and hand off findings — Plan'
description: How GH-39 adds search scope and hand-off rules to worker briefs and component agents
tags: [dev, harness, delegation]
generated: { by: process:dev-plan, at: 2026-12-02T01:05:00Z }
updated: { by: process:dev-plan, at: 2026-12-02T01:05:00Z }
---

# GH-39: Dev worker briefs name search scope and hand off findings — Plan

| Field   | Value                      |
| ------- | -------------------------- |
| Ticket  | GH-39                      |
| Intent  | [0-intent.md](0-intent.md) |
| Branch  | `feat/dev-worker-briefs`   |
| Created | 2026-12-02                 |

## Solution

Put the brief rules in the one place every orchestrator already reads before it
delegates: the canonical delegation page of each provider adaptor (Claude and Codex
share one text; Copilot has its own). Each brief must name the directories the
worker may search, the files it reads first, and what earlier workers in the run
found. Each worker returns the files it mapped and the traps it hit, so the next
brief can pass them on. For component agents, add a `Search` line to the `Layer
scope` section of both component templates (`layer` and `infra`). The line always
holds the default rule (search only under the owned path, never from the repository
root). A new placeholder carries extra warnings copied from the component's own
instruction files, and is removed when there are none. Launch already lists nested
AI-context files, so Block B only has to copy their warnings. Existing installs need
no new mechanism: `patch apply` already re-renders every output mapped to a template
with the project's own values and merges local edits. The plan adds one rule so apply
fills the new placeholder from project files without asking. The work touches the
`implementation-harness` package (product track) and the **Implementation Harness
E2E** container (tests). This repo's own installed copies are synced as a dogfood
apply, and a `patch prepare` bundle ships the change.

```mermaid
flowchart LR
    DEL["canonical adaptors\n claude · codex · copilot\n delegation.md"]:::changed
    TPL["canonical agents\n layer · infra\n TEMPLATE + INTENT"]:::changed
    LAUNCH["launch Block B\n copies component\n search warnings"]:::changed
    APPLY["patch apply\n fills placeholder\n for existing agents"]:::changed
    BUNDLE["patch bundle\n (prepare)"]:::changed
    ORCH["orchestrator\n writes worker brief"]:::existing
    AGENT["generated component\n agent definition"]:::existing
    TPL --> LAUNCH --> AGENT
    TPL --> APPLY --> AGENT
    DEL --> BUNDLE
    DEL -->|installed as runtime/delegation.md| ORCH
    TPL --> BUNDLE
    BUNDLE --> APPLY
    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
    classDef existing fill:#2C3E50,stroke:#1A252F,color:#fff
```

Decisions taken while planning:

- No change to `dev/references/04-implement.md`: it already says to apply
  `runtime/delegation.md` when briefing a specialist.
- The default search rule is literal template text, not a placeholder, so no agent
  can end up without it (intent answer 3).
- Agent templates and adaptor pages carry no version metadata, so nothing gets a
  version bump. The release pipeline sets the package version from the commits.
- This repo's installed copies are edited directly alongside canonical, as in
  recent harness commits. `.harness/state/index.json` changes only through
  `patch prepare` in Step 6, which advances canonical checkpoints only. The
  `deployed_sha256` baselines of the synced copies stay behind until the next
  self-`patch apply`, which sees identical output and re-verifies (RF-4).
- The delegation copies are byte copies of canonical, so syncing them mirrors an
  apply. `web.md` and `web.toml` are project-personalized; Step 5 adds only the
  `Search` line and keeps their wording, as a three-way merge would. This is the one
  exception to the intent's "never edited by hand" constraint (RF-5).
- `@web`'s `Search` line names `apps/web-docs/` only, matching its `Layer scope`. A
  brief that sends `@web` into `docs/` names that path, as the new rule requires.

## Acceptance Criteria

- [ ] `AC-1` — Each of the three canonical `adaptors/*/delegation.md` pages requires every worker brief to name the directories the worker may search and the files it reads first (`worker-briefs.spec.ts`)
- [ ] `AC-2` — Each of the three canonical delegation pages requires each brief to pass on earlier workers' findings (files mapped, traps hit), and asks each worker to return those findings (`worker-briefs.spec.ts`)
- [ ] `AC-3` — The `layer` and `infra` templates render, for Claude, Codex and Copilot, a `Search` line holding the owned path and "never from the repository root" (`worker-briefs.spec.ts`, through the real plan → materialize pipeline)
- [ ] `AC-4` — When launch knows component search warnings, they appear verbatim in that agent's rendered definition and in no other agent's (`worker-briefs.spec.ts`)
- [ ] `AC-5` — Both agents' `INTENT.md` define the new placeholder (source: the component's instruction files), the "remove when none" conditional, and a verify-checklist item; launch Block B (`01b-launch-install.md`) tells launch to copy the warnings (grep)
- [ ] `AC-6` — `05-patch-apply.md` says existing agents rendered from `layer` or `infra` get the `Search` line, with warnings derived from the component's files and local edits preserved (grep)
- [ ] `AC-7` — All 14 installed `delegation.md` copies in this repo (6 under `.claude/skills/`, 6 under `.agents/skills/`, plus `.claude/harness-runtime/` and `.codex/harness-runtime/`) are byte-identical to their canonical adaptor page (`cmp` loop)
- [ ] `AC-8` — This repo's `.claude/agents/web.md` and `.codex/agents/web.toml` carry the `Search` line for `apps/web-docs/`, and the TOML still parses (`python3 tomllib`)
- [ ] `AC-9` — A new patch bundle under `skills/implementation-harness/patch/` holds the changed canonical files, passes prepare's hash reconstruction, and has a `REGISTRY.md` row
- [ ] `AC-10` — `yarn nx run implementation-harness-e2e:unit` passes with the new spec included, and nothing else regresses
- [ ] `AC-11` — Boundaries hold: no change to stage worker selection, worker tools, or search timeouts; no site container (`apps/web-*`) source changes

## Steps

### Step 1 — Tests: delegation page rules and rendered agent search lines

**Changes:**

- `apps/implementation-harness-e2e/src/tests/unit/worker-briefs.spec.ts` — new unit spec (Vitest, same style as `provider-launch.spec.ts`):
  - for each of `claude`, `codex`, `copilot`: the canonical `delegation.md` names search directories, first reads, a hand-off of earlier findings, and asks workers to return mapped files and traps (`AC-1`, `AC-2`)
  - copies the package to a temp root, builds a plan with a `layer` agent `processor` (knowns `LAYER_PATH`, `LAYER_SEARCH_WARNINGS`), a `layer` agent `web` (no warnings) and the `infra` agent (`INFRA_APP_PATH`), materializes for all three providers, then checks each rendered agent's `Search` line (owned path and the repository-root rule; `web` may still show the unresolved `{{LAYER_SEARCH_WARNINGS}}` token, since the pipeline keeps unknown tokens for adaptation), the warning text appearing only in `processor`, and the installed `harness-runtime/delegation.md` rules (`AC-3`, `AC-4`)

**Verification:**

> Run: `cd apps/implementation-harness-e2e && yarn vitest run --config vitest.unit.config.ts src/tests/unit/worker-briefs.spec.ts`
> Expected: the suite runs; the new cases fail because the delegation pages and templates do not yet contain the rules or the `Search` line. No other failures.

### Step 2 — Harness adaptors: worker brief rules in the delegation pages

Depends on Step 1.

**Changes:**

- `skills/implementation-harness/canonical/adaptors/claude/delegation.md` and `codex/delegation.md` — one new short paragraph, identical in both: each brief names the directories the worker may search (never the repository root unless the brief says so) and the files it reads first; it passes on what earlier workers in this run found (files mapped, traps hit); each worker returns those in its report
- `skills/implementation-harness/canonical/adaptors/copilot/delegation.md` — the same rules in Copilot's own wording, next to its existing "Give each worker explicit inputs…" line

**Verification:**

> Run: the Step 1 spec
> Expected: the `AC-1` and `AC-2` cases pass; the agent cases are still red.
> Run: `node skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs -- skills/implementation-harness/canonical/adaptors/*/delegation.md`
> Expected: no errors.

### Step 3 — Harness agents: `Search` line in the `layer` and `infra` templates

Depends on Step 1.

**Changes:**

- `skills/implementation-harness/canonical/agents/layer/TEMPLATE.md` — `Layer scope` gains `- Search: only under \`{{LAYER_PATH}}/\` and the paths your brief names. Never grep or glob from the repository root. {{LAYER_SEARCH_WARNINGS}}`
- `skills/implementation-harness/canonical/agents/layer/INTENT.md` — substitution row for `{{LAYER_SEARCH_WARNINGS}}` (source: search-scope warnings in the component's instruction files, from the launch inventory, copied verbatim), a conditional (none → remove the placeholder, keep the default rule), a verify-checklist item
- `skills/implementation-harness/canonical/agents/infra/TEMPLATE.md` and `INTENT.md` — the same with `{{INFRA_APP_PATH}}` and `{{INFRA_SEARCH_WARNINGS}}`

**Verification:**

> Run: the Step 1 spec
> Expected: all cases pass.
> Run: `node skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs -- skills/implementation-harness/canonical/agents/{layer,infra}/{TEMPLATE,INTENT}.md`
> Expected: no errors.
> Run: `yarn nx run implementation-harness-e2e:unit`
> Expected: the full unit suite passes (existing `provider-launch` and `copilot-provider` specs render these templates too).

### Step 4 — Harness procedures: launch and patch apply carry the warnings

Depends on Step 3.

**Changes:**

- `skills/implementation-harness/references/launch/01a-launch-plan.md` — the existing inventory sentence on nested AI-context files also notes each component's search warnings
- `skills/implementation-harness/references/launch/01b-launch-install.md` — Block B: fill `LAYER_SEARCH_WARNINGS` / `INFRA_SEARCH_WARNINGS` from those notes; the default rule is always present
- `skills/implementation-harness/references/patch/05-patch-apply.md` — one rule in Step 2: agents already rendered from `layer` or `infra` get the `Search` line; derive the warnings from the component's instruction files without asking when the evidence is clear; preserve local edits as for any mapped output

**Verification:**

> Run: `grep -n "SEARCH_WARNINGS" skills/implementation-harness/references/launch/01b-launch-install.md skills/implementation-harness/references/patch/05-patch-apply.md skills/implementation-harness/canonical/agents/*/INTENT.md`
> Expected: hits in all four files (`AC-5`, `AC-6`).
> Run: the plain-English check on the three changed references
> Expected: no errors.

### Step 5 — Dogfood: sync this repo's installed copies

Depends on Steps 2 and 3.

**Changes:**

- `.claude/harness-runtime/delegation.md`, `.claude/skills/{dev,design,evolve,war,where-we-are,x-ray}/runtime/delegation.md` — copy of the canonical Claude page
- `.codex/harness-runtime/delegation.md`, `.agents/skills/{dev,design,evolve,war,where-we-are,x-ray}/runtime/delegation.md` — copy of the canonical Codex page
- `.claude/agents/web.md`, `.codex/agents/web.toml` — add the `Search` line for `apps/web-docs/` (no component instruction file there, so the default rule only), keeping all project wording

**Verification:**

> Run: a `cmp` loop over the 14 installed copies against their canonical page
> Expected: all identical (`AC-7`).
> Run: `grep -n "Search:" .claude/agents/web.md` and a `python3 -c 'import tomllib…'` parse of `.codex/agents/web.toml` checking `developer_instructions` contains `Search:`
> Expected: both found; TOML parses (`AC-8`).

### Step 6 — Ship: prepare the patch bundle

Depends on Steps 2 to 4.

**Changes:**

- Run `/implementation-harness patch prepare` (`references/patch/07-patch-prepare.md`): new bundle `skills/implementation-harness/patch/<UTC>-gh39-worker-briefs-<uuid>/` with `manifest.json` and diffs for the changed canonical files, a `patch/REGISTRY.md` row, updated `.harness/state/index.json` checkpoints and an operation record

**Verification:**

> Run: prepare's own Step 3 check (each diff reconstructs to its `after_sha256`), then `yarn nx run implementation-harness-e2e:unit`
> Expected: no unresolved paths; the bundle lists the 3 adaptor pages, 4 agent files and 3 references; the suite passes (`AC-9`, `AC-10`).
