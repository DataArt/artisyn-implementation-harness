# Evolve candidate — Version check exit on Windows

## Identity

- Candidate: `20261225T211033Z-version-check-windows-exit`
- Requested outcome: `version-check.mjs` ends with exit code 0 on Windows after a real request to GitHub, instead of a Node.js crash with exit code 127.
- Scope: canonical `version-check.mjs` in `skills/dev/scripts/` and `skills/design/scripts/` (identical copies), and its unit spec. Adopt deploys the six installed copies in `.claude/`, `.agents/` and `.pi/`.
- Non-goals: no change to messages, timeouts, the request, the opt-out or the skill text. No workaround for Node.js in other scripts.
- Source reflection: `.harness/reflections/triaged/20261225T205458Z-version-check-windows-crash.md`.
- Root cause: `finish()` called `process.exit(0)` directly after `fetch`. On Windows, Node.js can abort when `process.exit()` runs while the engine still has background work. This is a known Node.js problem: [nodejs/node#56645](https://github.com/nodejs/node/issues/56645). Why only a real address triggers it here is not confirmed.

## Evidence

Measured on 2026-12-25 with Node.js v24.19.0 on Windows 11 Pro, before the change:

| Way to end                                     | `https://github.com/robots.txt` | Local HTTPS, local HTTP, unknown host |
| ---------------------------------------------- | ------------------------------- | ------------------------------------- |
| `process.exit(0)` directly                     | 4 of 4 crashed                  | 0 of 12 crashed                       |
| `process.exit(0)` in `setImmediate`            | 4 of 4 crashed                  | 0 of 12 crashed                       |
| `process.exitCode = 0`                         | 0 of 4 crashed                  | 0 of 12 crashed                       |
| `process.exitCode = 0` and a 500 ms exit limit | 0 of 4 crashed                  | 0 of 12 crashed                       |

- The unchanged script crashed in 2 of 2 runs with the real API and 4 of 4 runs with `github.com`.
- The reflection's suggested code has one gap. When the reader closes stdout early, it ends with an `EPIPE` error and exit code 1. The old script ended with 0. The candidate handles this case.

## Action

**Update** the existing owner, the version check script. Callers: the "Version check — first action" section of the `dev` and `design` skills. They read the output only, so they do not change.

## Acceptance criteria

1. Ten runs in a row against the real GitHub API on Windows end with exit code 0.
2. "Update available" and "version unknown" are printed to the last line. A current version prints nothing.
3. No network, a server that does not answer and an unknown host end with exit code 0, without output and without a long wait.
4. A closed stdout still ends with exit code 0.
5. The two canonical copies and the six installed copies are identical.
6. The unit suite passes. The spec says what it cannot prove: no local server reproduces the crash.

## File mapping

| Destination                                                                       | Patch                                                                                             | Baseline hash                                                      | Patch hash                                                         | Operation |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `apps/implementation-harness-e2e/src/tests/unit/version-check.spec.ts`            | `candidate/apps/implementation-harness-e2e/src/tests/unit/version-check.spec.ts.patch`            | `acc34ab8b0b24f8abf4e5dd8518e8935743b8bff68f808e51233c3836d8618d9` | `1d647220177c266a7f63e22035e81ecc87ab70b2933587151750c25bc22ff4eb` | update    |
| `skills/implementation-harness/canonical/skills/design/scripts/version-check.mjs` | `candidate/skills/implementation-harness/canonical/skills/design/scripts/version-check.mjs.patch` | `c4924cfa25b0ed0c555e5a28d473cad1bfb5552cc31e057a373c46819aba2af9` | `3fad70ca454515e4d33783d2a8c4c76992dcce0632a7c000370475faeaf5478d` | update    |
| `skills/implementation-harness/canonical/skills/dev/scripts/version-check.mjs`    | `candidate/skills/implementation-harness/canonical/skills/dev/scripts/version-check.mjs.patch`    | `c4924cfa25b0ed0c555e5a28d473cad1bfb5552cc31e057a373c46819aba2af9` | `35733fc49a69ddb2f74ae8f438b223be960b5d06078602f4d05ea489a31c2f60` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`. Removals: none. Prerequisites: none.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | Source reflection above                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Triage   | completed | This report and 3 patches                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Validate | completed | `Validation.md`, 2026-12-25: **Pass**. Round 1 of the `@architect` review asked for a revision; the claims about DNS lookups were corrected                                                                                                                                                                                                                                                                                                                      |
| Adopt    | completed | 2026-12-25: patches applied, active files equal the validated draft. Bundle `668d6ead-41a4-4ed0-b370-e84c34cc6e3b`; its apply record `115c34ef-6f8c-4297-85d2-da129989bbfe` covers the six installed copies. Docs aligned: Update and the E2E overview. Committed on `fix/version-check-windows-crash` in story DEV-20261225-7WXC. The review in that story made the spec stricter after the adoption (RF-001 to RF-003), so its file no longer equals the patch |

Current stage: closed locally. Next action: `yarn harness:version` in the Completion stage of story DEV-20261225-7WXC.

## Unresolved decisions

1. A stalled DNS lookup can still hold the end of the script, before and after this change. `process.exit()` waits for the lookup. Measured with other work in the same thread pool: exit was called after 0.5 s, and the process ended after 6 s. A hard limit needs the request in a child process with a timeout. That adds a second subprocess, so `SKILL.md` and the security addendum would change too.

## Candidate acceptance record

The developer asked for this fix and for identical copies on 2026-12-25. They allowed commits on the branch the same day and want to be asked before a push and a pull request.
