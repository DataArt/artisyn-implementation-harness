# Validation plan — Dev Completion: explicit tracker closure recommendation

Candidate: `20261201T230800Z-dev-completion-tracker-closure`. Patch hashes: see `Report.md`. Status: **executed 2026-12-02** in a scratch worktree after both earlier candidates, including the install step.

## Scenario table

| #   | Category   | Input / context                       | Expected behavior                                                                                  | Method                                        | Actual outcome                                                                                                                 | Evidence                                     | Result             |
| --- | ---------- | ------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- | ------------------ |
| 1   | Positive   | GH-43 replay, 4.3.0 not yet published | "GH-43 stays In Progress until 4.3.0 publication is verified. I recommend moving it to Done then." | Walkthrough                                   | Tracker bullet says: name the prerequisite, how it is verified, recommend the move for then; ask template shows the GH-43 form | read rendered `.claude` 07-completion Step 4 | pass (walkthrough) |
| 2   | Positive   | Ready ticket                          | Move offered as today                                                                              | Walkthrough                                   | Ready ticket: "If the ticket is ready, offer that move"                                                                        | read                                         | pass (walkthrough) |
| 3   | Negative   | Local DEV ID                          | Tracker item skipped                                                                               | Walkthrough                                   | "Skip for local DEV IDs" kept                                                                                                  | read                                         | pass (walkthrough) |
| 4   | Regression | Combined ask                          | One stop, including the archive commit item from the prerequisite                                  | Read Step 4 after both streams                | One stop; archive commit item from prerequisite present                                                                        | read Step 4 after all streams                | pass               |
| 5   | Structural | Prerequisite order                    | Fails alone on HEAD; applies after the prerequisite                                                | Run                                           | Fails alone on HEAD (Triage); applies after prerequisite (Validate)                                                            | git apply                                    | pass               |
| 6   | Structural | Lint                                  | No new hits                                                                                        | check-plain-english.mjs (Triage: no increase) | 1 -> 1 hits                                                                                                                    | check-plain-english.mjs                      | pass               |

## Tool/runtime limitations

Lifecycle behavior by walkthrough; no live `/dev` or `/design` run.

## Verdict

**Pass.** 6 of 6 (3 by walkthrough). Next action: Adopt.
