# Evolve candidate — Step map in Plan, parallel steps in Implement

## Identity

- Candidate: `20261230T133000Z-dev-step-map-parallel-implement`
- Requested outcome: the Plan stage draws a map of the steps and their dependencies. The Implement stage runs independent steps at the same time, and the metrics recorder keeps honest numbers for them.
- Scope: canonical dev skill. Plan reference and plan template (step map, `Depends on` line). Implement reference ("Steps in parallel"). Metrics recorder `scripts/timing.mjs`, its tests, `templates/stat.schema.json` and `patterns/metrics.md`. One INTENT check.
- Non-goals: no separate Git worktrees for workers. No parallel commits; commits stay in plan order. No change to stage-level metrics, to `quality.mjs`, or to the design lifecycle's recorder. `schema_version` stays 2.
- Source reflection: `.harness/reflections/triaged/20261230T003243Z-plan-step-map-parallel-implement.md`.
- Task tracking: Claude native tasks (`TaskCreate`), task "EVOLVE-20261230 C3".

## Evidence

- `03-plan.md` asks for a dependency note in prose and for a diagram of the target state only. `04-implement.md` executes "one step at a time".
- In DEV-20261229-JM01, Steps 6 and 7 depended only on Step 5, and Steps 11 to 13 only on Step 10. They ran one after another. The worker wrote Steps 11 to 13 in one turn, and the metrics had to record that as one run.
- The same ticket showed the limit: steps that edited the same files (`src/routes.ts`, `src/paths.ts`, `e2e/*`) had to wait for each other.
- The recorder allowed one active step ("Complete the active step first") and kept one timeline with one step per interval. It already stored `depends_on` per step and refused a start with open dependencies.
- The developer chose on 2026-12-30: "Full, with recorder change".
- The speed gain is reported by the developer and is not measured.

## Action

**Update** the existing owners. Callers of the recorder: the dev stage references and `patterns/metrics.md`. No other code reads `step` on an interval (searched `quality.mjs` and `apps/implementation-harness-e2e/src` on 2026-12-30).

Decisions taken in triage:

1. Every plan step after the first has a `**Depends on:**` line. A plan of four or more steps gets a Mermaid step map, unless the steps form one chain.
2. Two steps may run in parallel only when no dependency path links them and their Changes lists share no file. The plan names independent steps that share a file; they run in sequence. Implement compares the file lists again before it dispatches.
3. Workers share one working tree. Each brief lists the files the worker may edit. An edit outside the list, or two workers in one file, stops the group.
4. The recorder starts a second step beside an active one only with `step start --parallel`. It refuses that for a step with an open dependency and during a wait.
5. While several steps are active, an interval carries `steps`, the list of all active step attempts. `step` stays and names the first of them, so old data and old readers remain valid.
6. Each parallel step's row counts the shared intervals. Stage and ticket totals count each interval once. The report says so under the step table when it applies.
7. A check belongs to one step. With several active steps, `check` and `check record` need `--step <id>`.
8. A wait puts every active step on wait. Completing a step during a wait is refused while other steps are active. After one parallel step completes, the others continue in a new work interval.
9. A shared interval counts as rework only when every step in it is in a rework attempt.

## Acceptance criteria

1. `templates/plan.md` has the step map block and a `Depends on` line; `03-plan.md` states when the map is required and when two steps may run in parallel.
2. `04-implement.md` has "Steps in parallel" with the group procedure and the cases that stay sequential.
3. `step start` on a second step fails without `--parallel` with the old message, and succeeds with it for an independent step.
4. `step start --parallel` fails for a step whose dependency is not completed.
5. With two active steps, the open interval lists both in `steps`, and a check without `--step` is refused.
6. `wait start` sets both steps to `waiting`; `step complete` is refused until `resume`; after one completes, a work interval for the other is open.
7. `validate` rejects a state where a step and its dependency are both active, and an interval whose `steps` list is malformed.
8. A ticket that never uses `--parallel` produces the same records as before. The 25 existing recorder tests pass unchanged.
9. The patches apply as one stream to the active tree.

## Validation plan

| #   | Kind       | Input / context                                                          | Expected                                                                                             |
| --- | ---------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| 1   | Positive   | `node --test canonical/skills/dev/scripts/*.test.mjs`                    | All pass. Draft run in a worktree on 2026-12-30: 36 of 36, with 2 new tests covering criteria 3 to 7 |
| 2   | Positive   | A plan with Steps 6 and 7 that depend only on Step 5 and share no file   | Map shows two branches; Implement starts Step 7 with `--parallel`; two workers run together          |
| 3   | Negative   | Two independent steps that both edit `src/routes.ts`                     | Plan notes the shared file; Implement runs them in sequence                                          |
| 4   | Negative   | A plan of three steps, or a single chain                                 | No map; serial Implement as today                                                                    |
| 5   | Negative   | Host without concurrent workers, or a step implemented inline            | Serial Implement                                                                                     |
| 6   | Regression | A serial ticket from start to `complete`                                 | `stat.json` has no `steps` field on any interval; the report has no parallel note                    |
| 7   | Regression | Standalone install of the dev metrics CLI (existing test)                | Passes                                                                                               |
| 8   | Regression | `stat.json` files of archived stories                                    | Load and validate unchanged; none has two active steps                                               |
| 9   | Structural | `git apply --check`; Prettier on the changed files (passed in the draft) | Pass                                                                                                 |

Scenarios 2 to 5 need a live dev lifecycle run to observe. Without one they are checked by reading.

## File mapping

| Destination                                                                     | Patch                                                                                           | Baseline hash                                                      | Patch hash                                                         | Operation |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/canonical/skills/dev/INTENT.md`                  | `candidate/skills/implementation-harness/canonical/skills/dev/INTENT.md.patch`                  | `3a2bf92bc9b7017942e04e888b63b385a30f0574ed7b3d2eabd2d889659d1774` | `560e10886d23c6fdcd6f8eb33c8fa25346d11e7425d0f910d1e40078af861f4c` | update    |
| `skills/implementation-harness/canonical/skills/dev/patterns/metrics.md`        | `candidate/skills/implementation-harness/canonical/skills/dev/patterns/metrics.md.patch`        | `02984f212928c25b48f3c95bb5837d9bb6913c884443c1fdb8ee97af5836456e` | `6e175e84e20ede673427833d030f1c2d863a27d6989051b97ed3c8d4ecbea919` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/03-plan.md`      | `candidate/skills/implementation-harness/canonical/skills/dev/references/03-plan.md.patch`      | `e347b9ac52b6204cd83610eceb742f2174e4ff43978ce90265a590691d400512` | `a1b7a434c35400651d448a5c5bfde44cb24547d78c14bdcb3fe7d37fbb10d23a` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/04-implement.md` | `candidate/skills/implementation-harness/canonical/skills/dev/references/04-implement.md.patch` | `aef783b6797bf34c885a1f33e8908c23960a08231cfb66760b0f5a77fe9c310e` | `e9ea25d13b7da5ea99d1b7767101aea9d72fe7a3ee5228b454665c2e13ff8258` | update    |
| `skills/implementation-harness/canonical/skills/dev/scripts/timing.mjs`         | `candidate/skills/implementation-harness/canonical/skills/dev/scripts/timing.mjs.patch`         | `89e9189a8f4ddca11d19dbbf4ba817264afa59397cc743e379bef5b4c54c30aa` | `127903994333c6e23d265d59ccf7a0893356368d1ef43ad402e23a1751b6dedc` | update    |
| `skills/implementation-harness/canonical/skills/dev/scripts/timing.test.mjs`    | `candidate/skills/implementation-harness/canonical/skills/dev/scripts/timing.test.mjs.patch`    | `7a2345f5e964afd98b103451deabc2f0a22b466a1ab4876f48301b022ae8decb` | `bfd54594578adc41d90b729e8352505728e6c8f89cc402b7f8cdfd603da0d3a8` | update    |
| `skills/implementation-harness/canonical/skills/dev/templates/plan.md`          | `candidate/skills/implementation-harness/canonical/skills/dev/templates/plan.md.patch`          | `674701ddfe9721f5851e497c81a00e583ddf2594d98598c1ffc9f0a914a70379` | `3d988d8f1c82022c463022f2c17fe9bbb8ad7a37e963424ccebc6a7dc861deef` | update    |
| `skills/implementation-harness/canonical/skills/dev/templates/stat.schema.json` | `candidate/skills/implementation-harness/canonical/skills/dev/templates/stat.schema.json.patch` | `7a4a6ea46f6aebd560268c862faa673c95c6480a42502feb894504150a8d843b` | `25b4718c9fb8868b4477b2c6063d7ad68eaa822a96097496b300fe7a99e7e5bc` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`. Removals: none. Prerequisites: none. The `INTENT.md` patch touches a different part of the file than the other 2026-12-30 dev candidates.

Adopt deploys the installed copies under `.claude/`, `.agents/` and `.pi/`, and aligns the docs that describe the dev lifecycle and its metrics (the Dev Lifecycle guide and the metrics pages under `docs/`).

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | The source reflection above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Triage   | completed | 2026-12-30: this report and 8 patches; `git apply --check` passed on the active tree; recorder tests run in the worktree                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Validate | completed | `Validation.md`, 2026-12-30: **Pass**. Recorder: 36 of 36 tests, CLI scenarios, 17 stored `stat.json` files validate. Plan and Implement text validated as text only; independent review not run                                                                                                                                                                                                                                                                                                                                                   |
| Adopt    | completed | 2026-12-30: baselines and patch hashes matched; stream applied; it reverses cleanly. Installed dev copies (references, `patterns/metrics.md`, `scripts/timing.mjs`, `timing.test.mjs`, templates) received exactly the canonical change; the installed recorder tests pass in all three hosts. `docs/Harness/03 Lifecycles/01 Dev Lifecycle.md` and the terminology registry ("Step map") aligned and indexed. Unit suite 534 of 534; script and graph tests 299 of 299 (recorder tests on canonical and the three installed copies). Uncommitted. |

Current stage: closed. Adopted locally on 2026-12-30 on branch `chore/triage-session`, uncommitted. Next action: the developer reviews the diff; before a pull request, `yarn harness:version` stamps the harness version.

## Unresolved decisions

1. Workers share one working tree. A build or test that covers more than one step's files can fail on another worker's half-done change. The draft says to run such checks after the whole group has returned. Separate worktrees per worker would remove the problem but add a merge step.
2. The threshold of four steps for the map is a first guess.
3. This is the largest of the seven candidates and changes recorded data. An independent review of `timing.mjs` (for example `/x-ray`) before Adopt is advisable.
4. This candidate and `20261230T130500Z-dev-document-terms-first-parallel-writers` both add parallel workers. They do not share a mechanism: Document needs no recorder change, because it has no steps.

## Candidate acceptance record

The developer selected this cluster for triage on 2026-12-30 and chose "Full, with recorder change". The developer accepted the validated candidate for adoption on 2026-12-30, in the adoption choice of this session.

## Follow-ups found in Adopt

- The Dev Lifecycle guide (canonical and `docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md`) still says "One step at a time" in its diagram and its stage table, and does not mention the `Depends on` line, the step map or `--parallel`. It was outside the validated patches. It needs a small follow-up candidate.

## Review after Adopt

An independent read-only review by `@implementation-harness` ran on 2026-12-30, after Adopt. It found no critical or high defect. The fixes below were made after it, so the active files now differ from the validated patches by exactly these changes. Suites after the fixes: unit 534 of 534, graph tests pass, `skill-scripts-test` passes (new Nx target, also a CI step).

- Recorder: while other steps are active, a repeated `step start` or a `step retry` during a wait is refused. Before, it ended the wait for every step (finding 7).
- Recorder: retrying a step that an active step depends on is refused with its own message (finding 8).
- Recorder: `--step` on a command other than `check`, and `--parallel` on a command other than `step start` or `step retry`, are rejected (finding 9).
- `patterns/metrics.md` and `04-implement.md` say to run recorder commands one at a time, because they share the writer lock.
- The Dev Lifecycle guide (canonical and repo copy) now has the `Depends on` line, the step map and parallel steps. This closes the follow-up above.
- New Nx target `artisyn-implementation-harness:skill-scripts-test` runs the dev and design metrics script tests, and `ci-harness.yml` runs it in `harness-unit`. No CI gate ran the recorder tests before (finding 4).
- Open product decision: a shared interval counts as rework only when every step in it is on a rework attempt, so one retried step beside a first-attempt step records no rework.
