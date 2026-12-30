---
status: triaged
candidate: .harness/evolve/20261230T132500Z-launch-parallel-review-and-audit/Report.md
timestamp: 2026-12-09T15:59:58Z
---

# Launch cleanup and final audit could run in parallel

## Observation

The developer suggests that launch task 14, "Cleanup and final audit", could also
spawn several subagents to run its checks in parallel. This follows the earlier
reflection on the slow satellite review
(`20261209T150956Z-launch-satellite-review-duration.md`).

## Evidence

- Reported by the developer in chat on 2026-12-09. No timing data was captured, so
  the time task 14 takes is not measured.
- Source: `skills/implementation-harness/references/launch/01d-launch-graph-verify.md`,
  sections "Cleanup" and "Final audit". The audit is one checklist that the
  orchestrator works through in turn. Its items touch separate areas:
  - copies, companions and worker outputs
  - deferred cross-stage checks (skill-to-agent routing, Agents tables,
    Engineering Guide references)
  - INTENT checks and runtime tokens
  - root tables, wrappers, settings, registry, commands and MCP setup
  - LLD registry, HLD pointers, evidence, budgets and NFRs
  - app README links
  - the Mermaid inventory and rendering results
  - satellite review records and content hashes
  - answers, per-output outcomes and baselines in Patch State
- `references/launch/01-launch.md` task 14 has one dependency (13) and one done
  condition: "Rechecked outputs, links, and final baselines".

## Impact

Same as the satellite review reflection: a longer first launch while the developer
waits. Not measured for this task.

## Suggested direction (developer's)

Spawn several read-only audit subagents, one per checklist area, and merge their
results. Open questions for triage: cleanup edits files, so whether the audit can
start before cleanup ends; who owns re-review when cleanup changes reviewed content;
keeping the orchestrator's own inspection (audits must check artifacts, not trust
worker reports); and host limits on concurrent subagents. Triage it together with
the satellite review reflection, since both concern splitting launch review work.
