# Validation plan — One sign-off pattern

Candidate: `20261201T230900Z-merge-approval-sign-off`. Patch hashes: see `Report.md`. Status: **executed 2026-12-02** in a scratch worktree: prerequisite adopted, then this candidate, including installs and removals.

## Scenario table

| #   | Category   | Input / context                                    | Expected behavior                                                   | Method                                        | Actual outcome                                                                      | Evidence                                          | Result                        |
| --- | ---------- | -------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------- |
| 1   | Positive   | Design Evaluate with unresolved (V) open questions | Mid-phase stop: content shown, ask once, wait                       | Walkthrough of 05-evaluate + phase-sign-off   | Mid-phase stop: content shown, ask once, wait                                       | read rendered design 05-evaluate + phase-sign-off | pass (walkthrough)            |
| 2   | Positive   | Design Review Gate: approver name, then MR link    | Decision stop, then manual operation stop; agent never opens the MR | Walkthrough of 07-review-gate                 | Approver name = decision stop; MR link = manual operation; agent never opens the MR | read rendered 07-review-gate                      | pass (walkthrough)            |
| 3   | Positive   | Dev checkpoint fails a condition                   | Escalates to a mid-phase stop per approval-intelligent              | Walkthrough                                   | Escalates to a mid-phase stop                                                       | read rendered dev approval-intelligent step 4     | pass (walkthrough)            |
| 4   | Negative   | Checkpoint conditions all met                      | Auto-approve, no stop; self-run check rules apply                   | Walkthrough of approval-intelligent           | Auto-approve, no stop; Self-run checks section present                              | read approval-intelligent                         | pass (walkthrough)            |
| 5   | Regression | Phase sign-off with commit (prerequisite behavior) | Unchanged by this candidate                                         | Read phase-sign-off after both streams        | Phase sign-off with commit unchanged                                                | read phase-sign-off after both streams            | pass                          |
| 6   | Structural | References                                         | No `approval-sign-off` outside CHANGELOG                            | grep (Triage: only CHANGELOG)                 | No reference outside CHANGELOG history                                              | grep canonical, installed, docs                   | pass                          |
| 7   | Structural | Installed copies                                   | Removal applies to `.claude` and `.agents` dev and design           | Path-rewritten stream --check                 | Four installed copies removed by the install step                                   | adopt.py in scratch worktree                      | pass                          |
| 8   | Structural | Consumer `patch apply` retirement                  | Retired file removed in consumer installs                           | Read patch apply procedure / dry run          | Developer confirmed on 2026-12-02: "it will retire all stale sign-offs"             | developer                                         | pass (developer confirmation) |
| 9   | Structural | Lint                                               | No new hits                                                         | check-plain-english.mjs (Triage: no increase) | No file above baseline                                                              | check-plain-english.mjs                           | pass                          |

## Tool/runtime limitations

Lifecycle behavior by walkthrough; no live `/dev` or `/design` run.

## Verdict

**Pass.** 9 of 9 (4 by walkthrough, 1 by developer confirmation). Next action: Adopt.
