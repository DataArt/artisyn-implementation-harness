---
status: triaged
candidate: .harness/evolve/20261230T131500Z-ogignore-negation-story-artifacts/Report.md
timestamp: 2026-12-09T15:29:21Z
---

# Operational graph indexes archived implementation stories

## Observation

The developer asks that the operational graph ignore archived implementation
stories.

## Evidence

- `docs/.ogignore` and the canonical template
  `skills/implementation-harness/canonical/docs/ogignore` ignore only
  `docs/**/index.md` and `docs/**/log.md`. Nothing excludes `docs/Stories/archive/`.
- On 2026-12-09, `docs/Stories/archive/` held 16 story folders and 70 Markdown
  files. All 70 carry a graph `id:` in their frontmatter, so the graph indexes them.
  By folder prefix: 12 files under `DEV-` stories, 9 under `ADLC-` stories and 32
  under `DESIGN-` stories.
- The developer named implementation stories only. Whether archived design
  stories should stay indexed is not stated.

## Impact

Not measured. Archived story docs are finished work. Indexing them likely adds
stale nodes to graph lookups and context.

## Suggested direction (developer's)

Add an ignore rule for archived implementation stories, in the canonical
`ogignore` so new installs get it, and in this repo's `docs/.ogignore`. Open
questions for triage: one rule for all of `docs/Stories/archive/` or a story-kind
glob (`DEV-` / legacy `ADLC-` only), what happens to ids already stamped in
archived files, and whether live docs link to archived story nodes that would
then break.
