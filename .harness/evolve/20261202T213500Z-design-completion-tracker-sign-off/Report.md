# Evolve candidate — Design Completion tracker sign-off

## Identity

- Candidate: `20261202T213500Z-design-completion-tracker-sign-off`
- Requested outcome: design Completion writes nothing to the tracker without the developer's explicit choice. Implementation tickets are shown in full and published only on a choice. The ticket's next status is a choice question with a recommended state, the realistic alternatives and "Leave status as is".
- Scope: canonical `skills/implementation-harness/canonical/skills/design/references/10-completion.md`, Steps 2 and 4. It is installed as rendered copies in `.claude/skills/design/references/10-completion.md` and `.agents/skills/design/references/10-completion.md`, where `{{DESIGN_HANDOFF_NOTE}}` and `{{DESIGN_STORIES_ROOT}}` are rendered.
- Non-goals:
  - Dev Completion. `07-completion.md` Step 4 already prepares every tracker action and asks once before any write, and candidate `20261201T230800Z-dev-completion-tracker-closure` already covers it.
  - `@scrum-master`'s own rules.
  - The design `SKILL.md` approval rules. They already list tracker writes as a stop; this change removes the step that contradicted them.
- Source reflections:
  - `.harness/reflections/triaged/20261202T212259Z-design-completion-tickets-need-sign-off.md` (friction: the 7 GH-42 tickets were auto-published; 3 were created before the run was stopped).
  - `.harness/reflections/triaged/20261202T213039Z-design-completion-status-choice-before-transition.md` (useful practice: the status choice the developer liked).
- Evidence:
  - GH-42 Completion, 2026-12-02. Step 2's "publish without asking" led to issues #50–#52 being created before the developer stopped the run. They were then closed as not planned.
  - Step 4's default "transition to Done" was blocked by `@scrum-master`'s acceptance-criteria check. The status choice that followed ("Keep open for build" recommended) was what the developer wanted.
  - Developer quotes: "never create impl tickets without approval! receive explicit sign-off for it" and "like the signoff choise u suggested befor transfering this ticket to next stage".

## Action

**Update** the existing owner, design Completion:

- **Step 2** drops the intelligent-approval path. It always shows the prepared ticket list and asks a choice: Publish all / Skip / Other.
- **Step 4** prepares the worklog and asks `@scrum-master`, read-only, which states are reachable. It recommends a state from the outcome and whether tickets were published, then asks one choice that includes "Leave status as is". Only the chosen change and the worklog are delegated.

Callers: the design router (`SKILL.md` Phase 10) and direct `/design complete`. Neither needs changes. `patterns/phase-sign-off.md` and `runtime/interaction.md` are reused as they are.

## Acceptance criteria

1. Step 2 has no auto-approval path. It always shows the full ticket list (title, body, dependencies, parent link) and waits for an explicit choice before any `@scrum-master` write.
2. Step 2 offers Publish all / Skip / Other through `runtime/interaction.md`. Skip records the decision in `design/Report.md`. Silence or a closed question is never a choice.
3. Step 4 writes nothing before the choice. It prepares the worklog and asks `@scrum-master` only read-only questions about reachable states and blocking checks.
4. Step 4 recommends Done only when implementation tickets were published. With tickets skipped, it recommends the hand-over to delivery with the ticket kept open. A declined design never gets Done.
5. The status question always includes "Leave status as is", and each option says what it changes. Only the chosen change and the worklog are delegated.
6. No new Plain English lint warnings. Prettier is clean. The installed copies match canonical after rendering at Adopt.

## File mapping

| Destination                                                                         | Patch                                                                                               | Baseline hash                                                      | Patch hash                                                         | Operation |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/canonical/skills/design/references/10-completion.md` | `candidate/skills/implementation-harness/canonical/skills/design/references/10-completion.md.patch` | `9f1d3d3cb0e20fe2a34d3fdb28b5857c497d01f1d89a350299b4cb7c5fd32c91` | `8c4977a6bb03d1bb1b007eff5da7cfc3313fee051684ac5767f1aa7e7967ba7b` | update    |

- **Apply** as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`.
- **Installed copies:** Adopt also re-renders `.claude/skills/design/references/10-completion.md` and `.agents/skills/design/references/10-completion.md` from canonical. The rendered placeholder text in those copies must be preserved.
- **Removals:** none.
- **Rollback:** the same stream into `git apply -R`, then re-render the installed copies.
- **Prerequisites:** none.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Reflect  | completed | Two source reflections above, 2026-12-02                                                                                                                                                                                                                                                                                                                                                                           |
| Triage   | completed | This report and one patch, drafted in a scratch worktree that was then removed. Stream `git apply --check` passes. Lint warnings unchanged (5 before, 5 after; none in new text). Prettier clean. Tracker: Claude native tasks, run ID `EVOLVE-20261202`                                                                                                                                                           |
| Validate | completed | `Validation.md`, 2026-12-02: **Pass**, 7 of 7 scenarios (manual walkthroughs) and all structural checks; unit suite 342/342                                                                                                                                                                                                                                                                                        |
| Adopt    | completed | 2026-12-02: baseline matched; canonical `10-completion.md` patched (diff equals validated patch); design template 7.0.0 → 7.1.0. Prepare bundle `e8639697-9ceb-46be-affc-f48809e59f8d`. Apply operation `df550fe4-4c33-4086-8806-e83da091c604` is **partial**: both installed `10-completion.md` copies deployed and verified; installed `SKILL.md` version line left unresolved (pre-existing drift: shows 6.0.0) |

Current stage: closed. Next action: reconcile the installed design `SKILL.md` copies with canonical in a separate `patch apply` (pre-existing drift).

## Unresolved decisions

1. Completion now has up to three stops on the approved path: tickets, tracker status, and the closing sign-off. The design `SKILL.md` allows mid-phase stops for external mutations, so this is consistent. A later candidate could fold tickets and status into one combined ask, as dev Completion does, if three stops feel heavy.

## Candidate acceptance record

Accepted by the developer on 2026-12-02, their words: "nice! lets validate - adopt - patch - apply - and commit". Branch chosen by the developer: the current GH-42 branch.
