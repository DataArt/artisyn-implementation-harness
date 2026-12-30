---
status: triaged
candidate: .harness/evolve/20261230T130000Z-dev-checkout-and-pr-choices/Report.md
timestamp: 2026-12-30T00:28:01Z
ticket: DEV-20261229-JM01
---

# Let the developer choose whether the agent opens the pull request at Completion

## Observation

The developer wants the same kind of choice at Completion as for the Ceremony branch checkout (see `20261230T002735Z-ceremony-branch-checkout-choice.md`): the agent could create the pull request itself instead of only handing over the PR text (developer, 2026-12-30, `/evolve reflect`).

## Evidence

- `.claude/skills/dev/references/07-completion.md` Step 6 writes the PR title and body, then says: "Pushing and opening the PR are the developer's (`git push` is guarded)", and the closing message lists "Remaining on your side: push, open the PR with the text above."
- `CLAUDE.md` lists `git push` as a guarded command ("never run directly; present as instructions for the developer") and says "Never push." Opening a GitHub PR needs the branch on the remote first, so an agent-created PR depends on that rule, not only on the dev skill.
- The repo uses the `gh` CLI for GitHub operations (CLAUDE.md, Issue tracker section), so `gh pr create` would be the likely mechanism.
- Not yet observed in this ticket: DEV-20261229-JM01 is still in Test, so Completion has not run.

## Impact

Reported by the developer: copying the PR text and opening the PR by hand is a manual step at the end of every ticket. Not measured.

## Suggested direction (developer's words, not yet triaged)

Offer a choice at Completion, for example "open the PR for me" or "I'll open it myself". Open questions for triage: whether this needs a change to the project's guarded-command rule for `git push` (a project convention decision, not a skill change), whether the agent may push only the feature branch and never the default branch, draft vs ready PR, and whether the tracker link and reviewers are set at creation.
