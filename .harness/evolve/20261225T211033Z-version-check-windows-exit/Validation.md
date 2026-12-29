# Validation — Version check exit on Windows

Candidate `20261225T211033Z-version-check-windows-exit`. Patch hashes start with: 1d647220 3fad70ca 35733fc4 (spec, design script, dev script). Script SHA-256: `6ba76ae9…`. Windows 11 Pro, Node.js v24.19.0, 2026-12-25.

Independent review: `@architect`, read-only, one round, "needs revision". It showed that the exit limit cannot cut a DNS lookup short. The comment, the test and the docs no longer claim it. The author rechecked the revision; there was no second review round.

| #   | Kind       | Input / context                                       | Expected              | Method                                                                   | Actual                                                                                                 | Result           |
| --- | ---------- | ----------------------------------------------------- | --------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ---------------- |
| S1  | Structural | `git apply --check`, active files against the draft   | Applies, equal        | git, byte comparison                                                     | As expected                                                                                            | pass             |
| S2  | Structural | Prettier, ESLint, TypeScript                          | Clean                 | Run on the changed files                                                 | Clean                                                                                                  | pass             |
| 1   | Intended   | Real GitHub API, version 4.8.1 is current             | Exit 0, no output     | 10 runs in a row                                                         | 10 of 10; 1.2 to 2.1 s, one run 6.6 s                                                                  | pass             |
| 2   | Intended   | Real GitHub API, project version 4.0.0                | Full message, exit 0  | 2 runs                                                                   | 2 of 2                                                                                                 | pass             |
| 3   | Intended   | No `VERSION` file                                     | Full message, exit 0  | 1 run                                                                    | As expected                                                                                            | pass             |
| 4   | At risk    | Unknown host, refused, unreachable address, no answer | No output, exit 0     | 4, 3, 3 and 1 runs                                                       | All exit 0; unknown host 1.0 to 2.4 s, no answer 2.6 s, unreachable 3.8 to 5.2 s, refused 1.2 to 5.6 s | pass, see limits |
| 5   | At risk    | Reader closes stdout early                            | Exit 0, no error text | Local run and spec                                                       | As expected; without the error handler exit code 1                                                     | pass             |
| 6   | Regression | Version check spec                                    | Green                 | Vitest                                                                   | 32 of 32                                                                                               | pass             |
| 7   | Regression | New tests against three broken scripts                | Fail                  | Old script, no exit limit, no error handler; before the wording revision | Each one fails                                                                                         | pass             |
| 8   | Regression | Whole unit suite, before the wording revision         | No new failure        | Same run on the unchanged commit                                         | 27 failures in both, the same tests                                                                    | pass, see limits |

Non-trigger behaviour: not applicable. The skills call the script the same way.

## Limits

- No local HTTP or HTTPS server reproduces the crash. The suite therefore cannot prove that it is gone; the 10 real runs are the proof.
- Only Node.js v24.19.0 on one Windows machine was used. Linux and macOS were not run here.
- A few runs took about 5 seconds longer. The old script showed the same in a parallel run (refused: 5.2 s old, 5.6 s new), so the change does not cause it. The cause is not known.
- The 27 failing tests also fail without the change. They fail on this machine because of a space in the Node.js path, missing rights for symbolic links and similar local conditions.
- A stalled DNS lookup is not bounded; see the unresolved decision in `Report.md`.

## Verdict

**Pass** on acceptance criteria 1 to 6 for these patch hashes.
