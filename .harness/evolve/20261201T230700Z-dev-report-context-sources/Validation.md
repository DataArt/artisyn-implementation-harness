# Validation plan — Dev: one list of context sources, in the report

Candidate: `20261201T230700Z-dev-report-context-sources`. Patch hashes: see `Report.md`. Status: **executed 2026-12-02** in a scratch worktree after the three adopted candidates, including the install step. First baseline check failed on `03-plan.md` (changed by the adopted prerequisite); returned to Draft, rebuilt on top of it, rechecked.

## Scenario table

| #   | Category   | Input / context                                       | Expected behavior                                                  | Method                                        | Actual outcome                                                                                                                                                              | Evidence                                     | Result             |
| --- | ---------- | ----------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------ |
| 1   | Positive   | Ticket with graph hits and two LLD docs read          | A row per source with how found and what it supplied               | Walkthrough                                   | Step 4 tells the agent to add a row per source read in Steps 2–3.7 with how found and what it supplied                                                                      | read rendered `.claude` 01-context-gathering | pass (walkthrough) |
| 2   | Positive   | Graph missing, grep fallback                          | Gap column records the fallback                                    | Walkthrough                                   | Gap column covers "a graph fallback to search"                                                                                                                              | read                                         | pass (walkthrough) |
| 3   | Negative   | Free-form ticket, developer message only              | One row; intent has no source list                                 | Walkthrough                                   | Ticket and developer message are rows; intent interface forbids a source list                                                                                               | read rendered intent interface               | pass (walkthrough) |
| 4   | Regression | `quality validate` on archived GH-43 and a new report | Both pass                                                          | Run quality.mjs                               | GH-43 report (no section): exit 0. New report with section: exit 0. Note: a malformed Context Sources row also passes; the validator does not check this section (non-goal) | quality.mjs validate                         | pass               |
| 5   | Structural | Stale wording                                         | No "intent's sources", "link every source", provenance list in dev | grep                                          | No "intent's sources", "link every source", provenance list in dev canonical or installed                                                                                   | grep                                         | pass               |
| 6   | Structural | Lint                                                  | No new hits                                                        | check-plain-english.mjs (Triage: no increase) | No file above baseline                                                                                                                                                      | check-plain-english.mjs                      | pass               |

## Tool/runtime limitations

Lifecycle behavior by walkthrough; no live `/dev` or `/design` run. Nx needs nvm Node 24 on PATH.

## Verdict

**Pass.** 6 of 6 (3 by walkthrough). Next action: Adopt.
