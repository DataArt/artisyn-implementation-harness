---
status: triaged
candidate: .harness/evolve/20261230T130500Z-dev-document-terms-first-parallel-writers/Report.md
timestamp: 2026-12-30T00:34:14Z
ticket: DEV-20261229-JM01
---

# Document stage runs several docs-writers in parallel by doc tier

## Observation

The developer suggests applying the parallel idea from `20261230T003243Z-plan-step-map-parallel-implement.md` to the Document stage as well: several `@docs-writer` instances working at the same time, for example one on HLD docs, one on LLD docs, one on ops docs and one on READMEs (developer, 2026-12-30, `/evolve reflect`).

## Evidence

- `.claude/skills/dev/references/06-document.md` Step 4 says: "Delegate the whole list to `@docs-writer` in one call", so the stage writes all documentation rows through a single worker today.
- The Documentation table is already split by tier (Step 3 writes one row per doc with its tier from `Documentation/02 Structure.md`), which gives a natural split for parallel workers.
- In DEV-20261229-JM01 the Document stage has not run yet, but the review findings already name docs across several tiers that will need updates: the HLD SEO Strategy, Agent Readiness and Accessibility NFR docs and the Web Explorer container doc (RF-007 to RF-010, RF-013), the five Web Explorer LLD pages and the terminology doc (RF-011), and the app README (noted by `@web-explorer` in Step 5).

## Impact

Reported by the developer: shorter Document stage when many docs change. Not measured. Uncertain: docs in different tiers often cross-link and share terms (for example the SEO intent map and the LLD route list name the same paths), so parallel writers may produce inconsistent wording or link targets.

## Suggested direction (developer's words, not yet triaged)

Split the Documentation table by tier (HLD, LLD, ops, README) and send each group to its own `@docs-writer` at the same time. Open questions for triage: how the orchestrator keeps shared terms and paths consistent across groups (a shared brief or a consistency pass after), how the `og` index and `review-gate` steps run after parallel writes, and whether this should share one mechanism with the parallel Implement idea.
