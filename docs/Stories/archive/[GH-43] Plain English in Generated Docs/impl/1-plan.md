---
id: 825f247c
type: Implementation Plan
title: GH-43 Plain English in Generated Docs Implementation Plan
description: Add and verify Plain English guidance and Markdown lint.
tags: [harness, documentation]
generated: { by: process:dev-plan, at: 2026-12-01T20:03:59Z }
updated: { by: process:dev-plan, at: 2026-12-01T20:19:03Z }
---

# GH-43: Plain English in Generated Docs — Plan

| Field   | Value                                                                        |
| ------- | ---------------------------------------------------------------------------- |
| Ticket  | [GH-43](https://github.com/DataArt/artisyn-implementation-harness/issues/43) |
| Intent  | [0-intent.md](0-intent.md)                                                   |
| Branch  | `feat/codex-harness-improvements`                                            |
| Created | 2026-12-01                                                                   |

## Solution

Ship one dependency-free Node lint with the Dev skill, which every installation includes. Run it on docs-writer output and staged Markdown. Use the Implementation Harness E2E project's deterministic tests for lint coverage. Use the existing Harness Release Pipeline and patch flow to deliver the guidance and checker.

```mermaid
flowchart LR
    W["docs-writer acceptance"]:::existing --> L["Plain English lint"]:::changed
    H["Pre-commit via lint-staged"]:::existing --> L
    L --> D["Lint warnings"]:::changed
    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
    classDef existing fill:#2C3E50,stroke:#1A252F,color:#fff
```

- The 20-word writing guideline and the lint's over-25-word threshold stay distinct. Two or more semicolons in one sentence count as a chain.
- The writer and lint-staged pass explicit paths. The checker scans each selected file in full to recognize sentences and excluded blocks.

## Acceptance Criteria

- [ ] `AC-1` — Both principles copies contain the same Plain English rules, rewrite patterns, before-and-after example and acceptance row.
- [ ] `AC-2` — Unit tests prove phrase, sentence-length, em-dash and semicolon detection, warning exit status, Markdown exclusions and approved-term handling.
- [ ] `AC-3` — Docs-writer acceptance checks the written Markdown. This repository's pre-commit hook checks staged Markdown through lint-staged. Verify that staged paths with spaces work and unstaged edits stay out of the check.
- [ ] `AC-4` — The local package contains the guidance, checker and patch bundle. Applying the bundle to an existing fixture makes the guidance and checker available through the installed docs-writer workflow.

## Dependencies

- The canonical rewrite and Claude/Codex comparison are deferred until Dev-flow E2E coverage is established. See TD-1 and TD-2 in the [implementation report](2-report.md#tech-debt).
- CI integration is deferred in TD-3.
- Publication is a post-merge check. After release environment approval, verify that the published assets contain the guidance, checker and bundle. Record the release evidence before marking GH-43 Done.

## Steps

### Step 1 — Tests: lint behavior and explicit paths

**Changes:**

- Add `apps/implementation-harness-e2e/src/tests/unit/release/plain-english-lint.spec.ts`. Reuse the Vitest release helpers to run the checker in temporary fixtures.
- Cover the four diagnostic rules, wrapped sentences, the 25/26-word boundary, warning output and successful exit status, fenced and indented code, GFM tables, Mermaid, YAML frontmatter, and approved terminology. Exercise explicit Markdown paths, including paths with spaces. Cover a malformed invocation separately from an ordinary warning.

**Verification:**

> Run `yarn nx run implementation-harness-e2e:unit`. Confirm the new cases run and fail because the checker is missing. Expect unrelated cases to pass.

### Step 2 — Writing guidance: update both principles copies

**Changes:**

- Add the Plain English section to `docs/Engineering Guide/Documentation/01 Principles.md` and the matching file under `skills/implementation-harness/canonical/docs/`. Add the checklist row in both copies.
- Use the issue's pattern categories. Mark concrete phrases the checker can match. Use examples for context-dependent patterns that need human review, such as unnecessary bold-label bullets.

**Verification:**

> Compare the Plain English section and checklist row in both files. Confirm the rules, pattern categories and example against GH-43. Run `node scripts/check-docs.mjs`.

### Step 3 — Checker: implement the Markdown lint

**Changes:**

- Add `skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs`. Accept explicit Markdown file paths. Print the file, line and rule for each warning. Return success for ordinary lint findings.
- Keep the phrase list in sync with the marked patterns in the principles table. Read approved names from the terminology registry.

**Verification:**

> Run `yarn nx run implementation-harness-e2e:unit`. Expect the cases from Step 1 to pass. Run `node skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs --help` and verify the usage shows how to pass Markdown paths.

### Step 4 — Writer acceptance: wire the installed agent

**Changes:**

- In `canonical/agents/docs-writer/TEMPLATE.md` and its `INTENT.md`, require the writer to lint each changed Markdown path before returning. Use the provider's installed Dev skill path and the project's terminology registry. Add shell execution to the role's tool scope for the check. Report warnings and any unavailable checker execution in the acceptance evidence.

**Verification:**

> Use the existing provider materializer and deterministic E2E tests for Claude, Codex and Copilot. Inspect the rendered checker path and run the rendered command against a scratch document with a known warning. Verify the warning is surfaced and the file is unchanged.

### Step 5 — Local pre-commit: check staged Markdown

**Changes:**

- In the repository's `package.json`, give Markdown its own `lint-staged` rule. Run Prettier before the checker in the same task array and pass the paths selected by lint-staged. Keep JSON and YAML formatting in a separate rule. Set `--verbose` on the package script used by the existing Husky hook so successful lint warnings are visible.
- Document the local hook and warning behavior in the Engineering Guide during Document.

**Verification:**

> Run the actual pre-commit hook in a disposable checkout with a staged warning and an unstaged edit. Confirm it diagnoses the staged text and exits successfully. Confirm that the unstaged edit is restored.

### Step 6 — Distribution: prove patch delivery and prepare release

**Changes:**

- Follow the existing `implementation-harness patch prepare` flow for canonical changes. Validate the bundle, then use `patch apply` on a disposable installed fixture. Verify both the new script and installed writer. Use the same patch flow to sync this repository's installed paths and reconcile any local differences.
- Prepare the `harness`-scoped feature commit. Use the existing `yarn harness:version` release process once the feature commit lands on the branch.

**Verification:**

> Check the patch receipt and changed files on an existing fixture. Run the installed checker on a warning sample. Run `node scripts/ci/check-pack.mjs` and, after stamping, `node scripts/release/version-harness.mjs --check`. Keep the local package and patch evidence for Test.
