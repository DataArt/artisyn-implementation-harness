# Validation — `.ogignore` keeps only two story artifacts in the graph

Candidate `20261230T131500Z-ogignore-negation-story-artifacts`. Patch hashes start with: `b17ceee6` (.ogignore), `3a4d7ae7` (cli.test.mjs), `81e89015` (utils.mjs), `5c2ef9c0` (ogignore), `f42e3d88` (06-document.md), `7a19c214` (reindex-graph.md).

macOS (Darwin 24.6.0), Node.js v24.19.0, 2026-12-30. Scratch Git worktree at `e776df2`, removed afterwards. The unit suite is `vitest run --config vitest.unit.config.ts` in `apps/implementation-harness-e2e`, the command behind `implementation-harness-e2e:unit`; on the unchanged tree it gives 40 files, 531 tests, all passing.

Independent review: NOT RUN. No reviewer was dispatched in this session. The checks below are the author's own, so they are not an independent verdict.

| #   | Kind        | Input / context                                                                                            | Expected                                      | Method                                                              | Actual                                                                                                                                                        | Result              |
| --- | ----------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| S1  | Structural  | Hashes in `Report.md`; `git apply --check`                                                                 | All match; applies                            | SHA-256, git                                                        | 6 rows match; applies                                                                                                                                         | pass                |
| S2  | Structural  | Prettier on the changed files                                                                              | Clean                                         | Prettier `--check`                                                  | Clean                                                                                                                                                         | pass                |
| S3  | Structural  | Dev script tests, graph tests, unit suite with the candidate applied                                       | No new failure                                | node --test, Vitest                                                 | 34 of 34, 155 of 155 (2 new), 531 of 531                                                                                                                      | pass                |
| 1   | Intended    | Criteria 1 to 4: `!` lines, normalisation, order, pruning                                                  | As stated                                     | The two new tests in `cli.test.mjs`                                 | Both pass                                                                                                                                                     | pass                |
| 2   | At risk     | Criterion 5: shipped defaults                                                                              | Still exactly two                             | Existing test "the shipped ogignore holds exactly the two defaults" | Passes                                                                                                                                                        | pass                |
| 3   | Intended    | Criterion 6, first run: real `reindex` of this repo's docs with the candidate's `utils.mjs` in `docs/.og/` | No graduation edge lost                       | CLI run in the worktree                                             | 11 graduation edges were removed. They started in `impl/1-plan.md` of DEV-20261229-JM01. The Triage claim "no authored edge is lost" was wrong                | fail                |
| 4   | Intended    | Criterion 6, second run: the 11 re-pointing commands, then `reindex`                                       | Graduation edges unchanged; only keepers stay | CLI run in a fresh worktree                                         | 155 nodes pruned; 30 story nodes stay, all keepers; graduation edges 199 before and after; 43 `references` edges removed; no scope violation; `check` exits 0 | pass after revision |
| 5   | Non-trigger | `reindex` on the unchanged tree                                                                            | Nothing pruned                                | CLI run in the worktree                                             | 0 pruned, 0 orphaned                                                                                                                                          | pass                |
| 6   | At risk     | `index --doc` on an archived `1-plan.md`, then on its `2-report.md`                                        | Rejected and unchanged; accepted              | CLI run                                                             | Rejected with the `ogignore` rule, file unchanged; the report is indexed                                                                                      | pass                |

Revision in Validate: no patch changed. `Report.md` gained the re-pointing step for Adopt, a corrected evidence section and a reworded criterion 6.

## Limits

- The Plan stage's `query --related-to` fallback on an ignored intent file was not run.
- The docs that describe `.ogignore` under `docs/` are aligned in Adopt.
- Other projects are not affected: the shipped defaults are unchanged.

## Verdict

**Pass** on acceptance criteria 1 to 7 for these patch hashes, with the re-pointing step in `Report.md` as a required part of Adopt.
