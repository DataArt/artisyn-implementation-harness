# Validation — A large plain-chat request is routed to a lifecycle

Candidate `20261230T131000Z-root-large-request-routes-to-lifecycle`. Patch hashes start with: `b00f0824` (AGENTS.md), `0fc8d952` (CLAUDE.md), `f295a39f` (INTERFACE.md).

macOS (Darwin 24.6.0), Node.js v24.19.0, 2026-12-30. Scratch Git worktree at `e776df2`, removed afterwards. The unit suite is `vitest run --config vitest.unit.config.ts` in `apps/implementation-harness-e2e`, the command behind `implementation-harness-e2e:unit`; on the unchanged tree it gives 40 files, 531 tests, all passing.

Independent review: NOT RUN. No reviewer was dispatched in this session. The checks below are the author's own, so they are not an independent verdict.

| #   | Kind        | Input / context                                                      | Expected                                                                | Method                                 | Actual                                                                          | Result      |
| --- | ----------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------- | ----------- |
| S1  | Structural  | Hashes in `Report.md`; `git apply --check`                           | All match; applies                                                      | SHA-256, git                           | 3 rows match; applies                                                           | pass        |
| S2  | Structural  | Prettier on the three files                                          | Clean                                                                   | Prettier `--check`                     | Clean                                                                           | pass        |
| S3  | Structural  | Dev script tests, graph tests, unit suite with the candidate applied | No new failure                                                          | node --test, Vitest                    | 34 of 34, 153 of 153, 531 of 531                                                | pass        |
| 1   | Intended    | Criterion 1: the interface paragraph                                 | Size check, four signs, one question with three routes, developer picks | Reading the shortened paragraph        | All present in 7 lines                                                          | pass        |
| 2   | Intended    | Criterion 2: `CLAUDE.md` and `AGENTS.md`                             | Rule at the start of "Work outside a ticket", own invocation form       | Reading                                | `/dev` and `/design` in `CLAUDE.md`; `$dev` and `$design` in `AGENTS.md`        | pass        |
| 3   | At risk     | Criterion 3: the docs-writer rule for small changes                  | Unchanged                                                               | Diff                                   | Only added lines in all three files                                             | pass        |
| 4   | At risk     | Criterion 4: root-context budget (60 to 130 lines)                   | Inside                                                                  | Line count                             | `CLAUDE.md` 100 lines, `AGENTS.md` 105 lines; one prose line added to each      | pass        |
| 5   | Non-trigger | Small request, typo edit                                             | No question                                                             | Manual walkthrough. Not a runtime test | The rule acts on large requests only; the exemption for typo edits is unchanged | walkthrough |

No region, hostname or credential appears in the added lines.

## Limits

- No session was run with the new root file, so whether an assistant stops on the GH-64 kind of request is not observed here. The observed session of 2026-12-28 is the evidence that the behaviour is useful, not that this text produces it.

## Verdict

**Pass** on acceptance criteria 1 to 5 for these patch hashes, as text and structure. Live behaviour was not exercised.
