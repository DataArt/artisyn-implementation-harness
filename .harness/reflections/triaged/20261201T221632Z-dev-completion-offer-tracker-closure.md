---
status: triaged
triaged: 2026-12-01T23:10:00Z
candidate: .harness/evolve/20261201T230800Z-dev-completion-tracker-closure/
timestamp: 2026-12-01T22:16:32Z
ticket: GH-43
---

## Observation

At GH-43 Completion, the agent offered to create three follow-up issues and reported that GH-43 would stay In Progress until publication of 4.3.0 was verified. The developer expected Completion to recommend closing the ticket. The handoff stated the release condition but left the next tracker action implicit.

## Evidence

- [Completion Step 4](../../.agents/skills/dev/references/07-completion.md#step-4--sign-off-the-external-actions) calls for including the tracker transition in the combined approval ask.
- The [GH-43 Completion record](<../../docs/Stories/archive/[GH-43] Plain English in Generated Docs/impl/2-report.md#completion>) records the publication prerequisite and the three follow-up issues.

## Suggested direction

Make tracker closure explicit in the Completion handoff. When the ticket is ready, offer the Done transition in the combined approval ask. When a prerequisite is still pending, name it and recommend closing the issue once it is verified. For GH-43, the handoff should recommend closing the issue after verified publication of 4.3.0.
