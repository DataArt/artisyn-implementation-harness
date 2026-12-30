---
status: triaged
candidate: .harness/evolve/20261230T132500Z-launch-parallel-review-and-audit/Report.md
timestamp: 2026-12-09T15:09:56Z
---

# Launch satellite review takes most of the session time

## Observation

The developer reports that during an `/implementation-harness launch` session, the
satellite review (task E) takes a major share of the session time.

## Evidence

- Reported by the developer in chat on 2026-12-09. No timing data or session
  transcript was captured, so the size of the delay is not measured.
- Source: `skills/implementation-harness/references/launch/01c-launch-docs.md`
  (satellite review section). Launch delegates one read-only review to a single
  `@architect` covering all components, containers, overview/sizing, NFRs,
  evidence consistency, diagrams and budgets, with up to three fix-and-resubmit
  iterations. The work then runs in series: `@docs-writer` edits, resubmits, and
  the Mermaid rendering gate.
- `references/launch/01-launch.md` task 12 ("E — Satellite review") has one
  dependency (11) and one recorded verdict.

## Impact

Launch is the first harness experience in a new project. A long serial review
slows the first run and holds the developer waiting.

## Suggested direction (developer's)

Spawn several reviewer subagents in parallel, split by layer (e.g. per HLD
container / LLD component, NFRs, diagrams), then merge their verdicts. Open
questions for triage: how to keep one independent **go** / **reiterate**
verdict across split reviewers, how cross-document consistency findings are
caught when no single reviewer sees everything, and the host's subagent
concurrency and cost limits.
