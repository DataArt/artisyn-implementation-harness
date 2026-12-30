# Validation — Short patch bundle folder names for Windows

Candidate `20261230T132000Z-windows-short-patch-folder-names`. Patch hashes start with: `d01a4b7e` (package-path-length.spec.ts), `062383b9` (REGISTRY.md), `9a068810` (06-patch-state.md), `e996b0d5` (07-patch-prepare.md).

macOS (Darwin 24.6.0), Node.js v24.19.0, 2026-12-30. Scratch Git worktree at `e776df2`, removed afterwards. The unit suite is `vitest run --config vitest.unit.config.ts` in `apps/implementation-harness-e2e`, the command behind `implementation-harness-e2e:unit`; on the unchanged tree it gives 40 files, 531 tests, all passing.

Independent review: NOT RUN. No reviewer was dispatched in this session. The checks below are the author's own, so they are not an independent verdict.

| #   | Kind       | Input / context                                                             | Expected                                 | Method                                    | Actual                                                                                                       | Result |
| --- | ---------- | --------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------ |
| S1  | Structural | Hashes in `Report.md`; `git apply --check`                                  | All match; applies                       | SHA-256, git                              | 4 rows match; applies                                                                                        | pass   |
| S2  | Structural | Prettier on the changed files (the registry table is not reformatted)       | Clean                                    | Prettier `--check`                        | Clean                                                                                                        | pass   |
| S3  | Structural | Dev script tests, graph tests, unit suite after the `git mv` and the stream | No new failure                           | node --test, Vitest                       | 34 of 34, 153 of 153, 534 of 534 in 41 files (3 new tests)                                                   | pass   |
| 1   | Intended   | Criterion 1: longest package path after the rename                          | At most 190                              | Count over tracked files                  | 190                                                                                                          | pass   |
| 2   | At risk    | Criterion 2: the renamed bundle                                             | 47 files, same content, same manifest id | git rename detection                      | 47 renames, no content change, id `34eaba9b-a4f1-439e-ad53-afa4dc46535d`                                     | pass   |
| 3   | Intended   | Criteria 3 and 4: references and registry                                   | Short form is the rule; rename recorded  | Reading                                   | Both references name `<UTC timestamp>-<uuid8>`; the old form appears only as "bundles made before this rule" | pass   |
| 4   | Regression | Criterion 5: the new spec before the rename                                 | Fails and lists the files                | Vitest on the stream without the `git mv` | "keeps every package path within 190 characters" fails with the long paths listed                            | pass   |
| 5   | At risk    | Other references to the old folder name                                     | None in code or state                    | git grep                                  | Only the registry and one archived story report                                                              | pass   |

Non-trigger behaviour: not applicable. The rule acts when a bundle is created.

## Limits

- No checkout on Windows was run. The 190 limit is derived from the developer's screenshot and the 260 limit, not observed.
- `patch apply` of the renamed bundle in a sibling project was not run.
- Tech debt TD-4 of DEV-20261115-5DUE describes the same problem and proposes to stop shipping `patch/` to consumers. This candidate does not close it.

## Verdict

**Pass** on acceptance criteria 1 to 6 for these patch hashes, with the `git mv` in `Report.md` as a required part of Adopt.
