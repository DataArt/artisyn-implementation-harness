---
status: triaged
candidate: .harness/evolve/20261230T130000Z-dev-checkout-and-pr-choices/Report.md
timestamp: 2026-12-30T00:27:35Z
ticket: DEV-20261229-JM01
---

# Let the developer choose who checks out the feature branch in Ceremony

## Observation

The developer wants the branch checkout in the dev lifecycle's Ceremony stage to be a choice they make, not always a manual step. They want to be asked whether the assistant should check out the feature branch, whether to stay on the current branch, or whether they will check it out themselves (developer, 2026-12-30, `/evolve reflect`).

## Evidence

- In DEV-20261229-JM01, Ceremony Step 2 (`.claude/skills/dev/references/02-ceremony.md`) says checkout is the developer's operation and the assistant must never run `git checkout` or `git switch`. The assistant proposed `git checkout -b feat/dev-20261229-jm01-nav-restructure` and stopped; the developer ran it and confirmed with "Yes, I'm on it, commit".
- The same rule appears in `patterns/phase-sign-off.md` ("Manual operation — something only the developer runs: branch checkout, push, opening the MR … Never run it yourself, even after a yes").
- `git checkout -b` is not on the project's guarded-command list in `CLAUDE.md` (`cdk deploy`, `git push`, the agent E2E target), so the restriction comes from the dev skill, not from project conventions.

## Impact

Reported by the developer: the manual step adds a round trip at the start of every ticket even when the developer would be happy for the assistant to create the branch. Not observed: how often developers prefer to stay on the current branch.

## Suggested direction (developer's words, not yet triaged)

Offer three choices at the Ceremony stop: "check out the feature branch for me", "stay on this branch", or "I'll check it out myself". Open questions for triage: whether "check out for me" should refuse with a dirty worktree or unrelated changes, whether "stay on this branch" should be blocked on the default branch (the CLAUDE.md commit rule says to branch first when on the default branch), and how the phase-sign-off pattern's "manual operation" list changes.
