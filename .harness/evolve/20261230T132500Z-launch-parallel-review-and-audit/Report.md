# Evolve candidate — Launch runs its satellite review and final audit in parallel

## Identity

- Candidate: `20261230T132500Z-launch-parallel-review-and-audit`
- Requested outcome: a first launch waits less. The satellite review (task 12) and the final audit (task 14) split their read-only work across several workers that run at the same time.
- Scope: `skills/implementation-harness/references/launch/01c-launch-docs.md` (satellite review) and `01d-launch-graph-verify.md` (final audit).
- Non-goals: no change to the launch task table, to Cleanup, to the Mermaid rendering gate or to the docs-writer final edit. No change to who may issue **go** or **reiterate**. No parallel writing.
- Source reflections:
  - `.harness/reflections/triaged/20261209T150956Z-launch-satellite-review-duration.md`
  - `.harness/reflections/triaged/20261209T155958Z-launch-final-audit-parallel.md`
- Task tracking: Claude native tasks (`TaskCreate`), task "EVOLVE-20261230 C8".

## Evidence

- The developer reported on 2026-12-09 that the satellite review takes a major share of a launch session, and suggested the same split for the final audit. No timing was captured, so the size of the delay and of the gain is not measured.
- `01c-launch-docs.md` sends all components, containers, sizing, NFRs, evidence, diagrams and budgets to one `@architect`, with up to three fix-and-resubmit rounds.
- `01d-launch-graph-verify.md` has one checklist of nine items that the orchestrator works through in turn.
- Launch already allows a worker for "a single stage's disjoint work", dispatched and awaited in the same turn (`01-launch.md`, `SKILL.md` "Delegation safety"). Read-only reviewers inside one stage fit that rule.

## Action

**Update** the existing owners, the two launch references. Callers: the launch router `01-launch.md` (task rows 12 and 14, unchanged) and the host `delegation.md` adaptors (unchanged).

Decisions taken in triage, answering the open questions in the reflections:

1. The review splits into four read-only scopes: HLD, LLD, NFRs and Cross-document.
2. Cross-document findings are caught by the fourth reviewer. It reads every in-scope document; the other three read only their own scope.
3. One verdict is kept: the overall verdict is **go** only when every reviewer returned **go**. Each scope verdict is recorded with its paths and hashes.
4. After a fix, only the touched scopes are resubmitted, plus the cross-document reviewer when a shared name, number, link or diagram changed.
5. The audit starts only after Cleanup has ended, because Cleanup edits files the audit reads.
6. Audit workers gather evidence in four areas. The orchestrator still opens at least one cited path per item and decides each item itself. A worker report is not a pass. The Patch State item stays with the orchestrator and runs last.
7. Both splits apply only when the host can run workers at the same time. Workers are dispatched together and awaited in the same turn. Otherwise the stage runs as today.

## Acceptance criteria

1. `01c` names the four review scopes, the rule for the overall verdict and the single-reviewer fallback.
2. `01c` keeps the three separate records (author self-check, orchestrator verification, independent verdict) and the limit of three iterations.
3. `01d` says the audit starts after Cleanup, names the four evidence areas, and keeps the decision per item with the orchestrator.
4. All nine audit items are still present and unchanged.
5. Neither file allows a worker to run in the background past the end of the turn.
6. The patches apply as one stream to the active tree.

## Validation plan

| #   | Kind       | Input / context                                                                   | Expected                                                                                                   |
| --- | ---------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | Positive   | Launch on a fixture with HLD, LLD and NFR docs, host with concurrent workers      | Four reviewers dispatched together; four scope verdicts and one overall verdict in the record              |
| 2   | Positive   | One reviewer returns **reiterate**                                                | Overall **reiterate**; after the fix only that scope and, if needed, the cross-document reviewer run again |
| 3   | Positive   | Final audit with concurrent workers                                               | Four evidence workers; the orchestrator's own check is recorded per item; Patch State item last            |
| 4   | Negative   | Host without concurrent workers (for example a Codex session with no worker tool) | One reviewer; the orchestrator works through the audit list itself                                         |
| 5   | Negative   | Only NFR docs exist                                                               | One reviewer                                                                                               |
| 6   | Regression | Cleanup changed a reviewed document                                               | Affected-scope re-review, as the eighth audit item already requires                                        |
| 7   | Regression | `yarn nx run implementation-harness-e2e:unit`                                     | Passes; no spec matches the changed sentences (searched 2026-12-30)                                        |
| 8   | Structural | `git apply --check`                                                               | Pass                                                                                                       |

Scenarios 1 to 6 need a live launch. That is the agent E2E target, which spends real agent budget and is started by the developer only. Without it they can be checked by reading only, and the time saved stays unmeasured.

## File mapping

| Destination                                                                  | Patch                                                                                        | Baseline hash                                                      | Patch hash                                                         | Operation |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/references/launch/01c-launch-docs.md`         | `candidate/skills/implementation-harness/references/launch/01c-launch-docs.md.patch`         | `03f669ee7f117732333bed7eea96b833e4343c269689df4204619dae69b96227` | `03c1b12064e8f637e7607d7ff967c71a03ffb5175f4d6a63b80b9f9fc0a82e9c` | update    |
| `skills/implementation-harness/references/launch/01d-launch-graph-verify.md` | `candidate/skills/implementation-harness/references/launch/01d-launch-graph-verify.md.patch` | `4684f415b0a866ae8f1aaec56982784ef4d297c6fe9cfdf42df5538317ae0c2c` | `7a6a08d0d7be511c244b4a23753da973989a371f38bb5727e1fe2395ae5de83b` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`. Removals: none. Prerequisites: none.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | The two source reflections above                                                                                                                                                                                                                                                                                                                                                                                                          |
| Triage   | completed | 2026-12-30: this report and 2 patches; `git apply --check` passed on the active tree                                                                                                                                                                                                                                                                                                                                                      |
| Validate | completed | `Validation.md`, 2026-12-30: **Pass** as text and structure. No live launch was run, so the behaviour and the time saved are not validated; independent review not run                                                                                                                                                                                                                                                                    |
| Adopt    | completed | 2026-12-30: baselines and patch hashes matched; stream applied; it reverses cleanly. The installed `implementation-harness` skill is a link to the package, so no copy was deployed. `@docs-writer` found no permanent doc that describes the satellite review or the final audit, so no doc changed. Unit suite 534 of 534; script and graph tests 299 of 299 (recorder tests on canonical and the three installed copies). Uncommitted. |

Current stage: closed. Adopted locally on 2026-12-30 on branch `chore/triage-session`, uncommitted. Next action: the developer reviews the diff; before a pull request, `yarn harness:version` stamps the harness version.

## Unresolved decisions

1. There is no timing data. Should one launch be timed before and after, so the gain is known? Four reviewers also cost more tokens than one.
2. The dev and design skills have their own satellite review pattern (`patterns/satellite-review.md`). It is not changed here.
3. `docs/Harness/` describes the launch stages. Adopt checks whether a doc there names the single reviewer.

## Candidate acceptance record

The developer suggested both splits on 2026-12-09 and selected the cluster for triage on 2026-12-30. The developer accepted the validated candidate for adoption on 2026-12-30, in the adoption choice of this session.

## Review after Adopt

An independent read-only review by `@implementation-harness` ran on 2026-12-30, after Adopt. It found no critical or high defect. The fixes below were made after it, so the active files now differ from the validated patches by exactly these changes. Suites after the fixes: unit 534 of 534, graph tests pass, `skill-scripts-test` passes (new Nx target, also a CI step).

- `SKILL.md`: a delegated worker is now "acceptable only for a single stage's disjoint file writes or read-only review". The old sentence read narrower than the new reviewers.
