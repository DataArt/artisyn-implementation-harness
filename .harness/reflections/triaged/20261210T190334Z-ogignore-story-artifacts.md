---
status: triaged
candidate: .harness/evolve/20261230T131500Z-ogignore-negation-story-artifacts/Report.md
timestamp: 2026-12-10T19:03:34Z
---

# Operational graph should skip story artifacts except two

## Observation

The developer asks for `.ogignore` to exclude story artifacts under `docs/Stories/`.
Two kinds stay indexed: the implementation report (`impl/` Report) and the solution
architecture (`solution/Architecture.md`).

## Evidence

Checked against `main` at `c30216f` on 2026-12-10:

- `docs/.ogignore` and the canonical template
  `skills/implementation-harness/canonical/docs/ogignore` ignore only
  `docs/**/index.md` and `docs/**/log.md`. Nothing under `docs/Stories/` is excluded.
- `docs/Stories/` holds 182 Markdown files, 70 of them under `archive/`. Only 27 would
  stay indexed under the rule as stated: 18 `impl/2-report.md` and 9
  `solution/Architecture.md`.
- The rest are mostly working artifacts. Per-file counts: 25 `design/01 Research - *`,
  23 `design/02 Evaluate - *`, 21 `solution/Design - *`, 18 `impl/1-plan.md`, 14
  `impl/0-intent.md`, 9 each of `solution/Stack.md`, `solution/Efforts.md`,
  `design/Report.md` and `design/00 Frame.md`, plus plan addenda and one-offs.
- The implementation report file is named `2-report.md` (lower case, numbered), not
  `Report.md`. The design lifecycle has its own `design/Report.md`. The request names
  only the impl report, so `design/Report.md` would be ignored as stated.
- `.ogignore` today supports only skip rules (path prefix or glob). Whether it supports
  negation (`!pattern`) for the two keepers is not checked.

## Impact

Not measured. Most story files are working notes for one lifecycle run. Indexing them
likely adds many stale nodes to graph lookups and agent context, roughly 155 of 182
story files.

## Relation to other reflections

This widens `20261209T152921Z-ogignore-archived-impl-stories.md` (pending), which
asked to ignore archived implementation stories only. Triage should handle them
together.

## Open questions for triage

- Does `.ogignore` need a negation rule, or can globs list the ignored kinds instead
  (`docs/Stories/**/design/**`, `**/impl/0-intent.md`, and so on)?
- Should `design/Report.md` and `solution/Stack.md` or `Efforts.md` also stay?
- Does the rule cover archived stories, or does the archive go entirely?
- What happens to ids already stamped in the ignored files, and do live docs link to
  those nodes?
- Should the rule land in the canonical `ogignore` so new installs get it?
