# Evolve candidate — Dev Completion: explicit tracker closure recommendation

## Identity

- Candidate: `20261201T230800Z-dev-completion-tracker-closure`
- Requested outcome: Completion always ends with a clear next tracker action: move now, or move once a named prerequisite is verified.
- Scope: Dev `references/07-completion.md` Step 4 and the closing message.
- Non-goals: No automatic transition later; no `@scrum-master` change.
- Source reflections:
  - `.harness/reflections/triaged/20261201T221632Z-dev-completion-offer-tracker-closure.md`
- Evidence: GH-43 Completion said the ticket stays In Progress until 4.3.0 publication was verified but did not recommend closing it then; the developer expected that recommendation.

## Action

**Update** Step 4: the tracker item always ends with a recommendation. Ready: offer the move. Pending prerequisite: name it, say how it is verified, recommend the move for then, record it in `## Completion` and the closing message.

Canonical files under `skills/implementation-harness/` are the source; installed copies are updated at Adopt.

## Acceptance criteria

1. A ready ticket gets the move offer as today.
2. A pending prerequisite produces the prerequisite, its verification and an explicit recommendation.
3. The pending closure appears in `## Completion` and the closing Tracker line.
4. Still one stop.

## File mapping

| Destination                                                                      | Patch                                                                                            | Baseline hash                                                      | Patch hash                                                         | Operation |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/canonical/skills/dev/references/07-completion.md` | `candidate/skills/implementation-harness/canonical/skills/dev/references/07-completion.md.patch` | `5689eadbc52234e3293656ac76c3ea629af04206ba61c0df282fd2e1f1afc8b1` | `44cfd2b7b04d77f20f15ef170025b8aa354eba9c6b1516a7782e5ada7496d1f7` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Removals: none. Rollback: the same stream into `git apply -R`. Prerequisites: `20261201T230500Z-sign-off-approves-commit`. Both edit `07-completion.md` with adjacent hunks, so this patch is built on top of it; its baseline hash is the file after that candidate.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                  |
| -------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | Source reflections above                                                                                                                                                           |
| Triage   | completed | This report and per-file patches; stream `git apply --check` passes; lint adds no hits over baseline. Triage · 2026-12-01 · tracker: Claude native tasks, run ID `EVOLVE-20261201` |
| Validate | completed | `Validation.md`, 2026-12-02: **Pass**, 6 of 6                                                                                                                                      |
| Adopt    | completed | 2026-12-02: baseline matched; canonical and installed `.claude`/`.agents` dev `07-completion.md` updated; drift preserved. Uncommitted                                             |

Current stage: closed. Next action: none.

## Unresolved decisions

None.

## Candidate acceptance record

Accepted by the developer on 2026-12-02, their words: "ok, lets validate and adopt in order".
