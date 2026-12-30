---
status: triaged
candidate: .harness/evolve/20261230T130500Z-dev-document-terms-first-parallel-writers/Report.md
timestamp: 2026-12-30T01:45:00Z
ticket: DEV-20261229-JM01
---

# Document stage: settle the doc list and terminology first, then write in parallel

## Observation

At the point in the Document stage where the doc impact list was written and one `@docs-writer` was started on all of it, the developer said it would be better to first identify the docs to change and the terminology, then run several docs-writers in parallel (developer, 2026-12-30, `/evolve reflect`). It refines `20261230T003414Z-document-parallel-docs-writers.md`: that reflection proposed the parallel split; this one adds the order, with terminology settled before any writer starts.

## Evidence

- In DEV-20261229-JM01 the Document stage built an 11-row `## Documentation` table: the HLD container doc, three Web NFR docs (Agent Readiness, SEO Strategy, Accessibility), five Web Explorer LLD pages, `Engineering Guide/Documentation/07 Terminology.md` and the app README. Following `references/06-document.md` Step 4, all 11 rows went to one `@docs-writer` call.
- The terminology doc is itself one of the 11 rows. The same change introduced or renamed terms used across the other ten docs: the section names Concepts, Harness, Cookbook and Blog, "retired paths" (no redirects), "hubless section", "noindex placeholder", "AI agentic stack". So the other docs depend on wording that only the terminology row settles, while all rows were written in the same pass.
- The orchestrator passed the settled facts and decisions in one long brief to the single writer to keep the wording consistent; with parallel writers, that shared brief and the terminology would have to exist before the writers start.

## Impact

Reported by the developer: a faster Document stage with consistent terms. Not measured. Uncertain: whether a terminology pass first is worth a separate step for small changes that add no new terms.

## Suggested direction (developer's words, not yet triaged)

Split Document Step 3/4 into: (1) list the docs and the new or changed terms; (2) update the terminology doc first, or produce a short shared glossary for the run; (3) send the doc groups (HLD, LLD, ops, README) to parallel `@docs-writer` instances with the same glossary and facts brief; (4) run the consistency review across all outputs. Triage together with `20261230T003414Z-document-parallel-docs-writers.md`.
