---
status: triaged
triaged: 2026-12-02T21:40:00Z
candidate: .harness/evolve/20261202T213500Z-design-completion-tracker-sign-off/
timestamp: 2026-12-02T21:22:59Z
ticket: GH-42
---

## Observation

At GH-42 design Completion, the agent delegated creation of seven implementation issues to `@scrum-master` without asking the developer. It judged the `solution/Efforts.md` WBS unambiguous, which Step 2 treats as auto-approval. The developer stopped the run and said: "never create impl tickets without approval! receive explicit sign-off for it."

## Impact

Tracker issues are outward-facing and hard to undo. They notify people and stay in history after closing. The agent stopped the delegation partway, so it is not yet known whether any of the seven issues were created. The developer had no chance to review titles, bodies or links before creation. The design had been reworked minutes earlier.

## Evidence

- [Design Completion Step 2](../../../.agents/skills/design/references/10-completion.md#step-2--publish-implementation-tickets-approved-only) says "Condition met → publish without asking: delegate to `@scrum-master`". The canonical copy is in `skills/implementation-harness/canonical/skills/design/references/10-completion.md`.
- [Design SKILL.md](../../../.agents/skills/design/SKILL.md) lists "an external mutation (tracker, publishing) not already authorised" as a reason to stop mid-phase. The two rules conflict.
- Developer attribution: the quote above, given in chat on 2026-12-02 after the run was stopped.

## Suggested direction

The developer asked for this direction. Publishing implementation tickets always needs an explicit developer sign-off. Show the full list first, with titles, bodies, dependencies and parent links, and wait for an approval in chat. Remove the auto-approval path from Completion Step 2. Check whether any other design, dev or evolve step writes to the tracker without asking, such as worklogs and status transitions.
