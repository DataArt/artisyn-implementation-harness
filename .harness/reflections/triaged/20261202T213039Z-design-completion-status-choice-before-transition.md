---
status: triaged
triaged: 2026-12-02T21:40:00Z
candidate: .harness/evolve/20261202T213500Z-design-completion-tracker-sign-off/
timestamp: 2026-12-02T21:30:39Z
ticket: GH-42
---

## Observation

The developer liked how GH-42's next tracker status was chosen at design Completion. `@scrum-master` refused to move #42 to Done because none of its acceptance criteria were ticked. No implementation tickets were published, so #42 was the only issue that held the build. Before any status change, the agent asked one choice question with three options: "Keep open for build" (recommended: swap `design` → `development` and leave the issue open), "Close as Done anyway", or "Leave status as is". It explained each option's effect. The developer chose the first option. The agent then applied exactly that change and nothing more. The developer said: "like the signoff choise u suggested befor transfering this ticket to next stage."

## Impact

The developer decided the ticket's next stage knowingly. The design did not close an issue that still held unbuilt work. The tracker change matched the developer's intent, and nothing was written to the tracker before the choice was made.

## Evidence

- [Design Completion Step 4](../../../.agents/skills/design/references/10-completion.md#step-4--tracker-sync) says: "Approved → transition `{TICKET}` to Done, or ask which status only if the ticket's workflow offers alternatives." It does not cover a design approved without implementation tickets, where Done would mark the build as complete.
- `@scrum-master`'s Done check (all acceptance criteria ticked, or developer confirmation) blocked the default Done transition. That surfaced the decision.
- This is related to [the ticket sign-off reflection](20261202T212259Z-design-completion-tickets-need-sign-off.md), recorded in the same session. Both concern tracker changes at Completion that need the developer's explicit choice.
- Developer attribution: the quote above, given in chat on 2026-12-02.

## Suggested direction

Keep this as the pattern for the status change at Completion. Before any tracker transition, offer one choice question with the realistic next states, and recommend one based on whether implementation tickets exist. The states are: hand over to development and keep the issue open, close as Done, or leave the status unchanged. Apply only the chosen change. Consider the same choice for the dev lifecycle's Completion status change.
