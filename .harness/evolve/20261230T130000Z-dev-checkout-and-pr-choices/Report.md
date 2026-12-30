# Evolve candidate — Checkout and PR choices

## Identity

- Candidate: `20261230T130000Z-dev-checkout-and-pr-choices`
- Requested outcome: the developer chooses who does two manual steps. In Ceremony: the assistant checks out the feature branch, the developer does, or the work stays on the current branch. In Completion: the assistant opens the pull request after the developer's push, or the developer opens it.
- Scope: canonical dev skill (Ceremony Step 2, Completion Steps 4 and 6, the phase sign-off pattern, one INTENT check). The design skill's Ceremony gets the same checkout choice, because its Step 2 text is the same as dev's. The canonical Dev Lifecycle and Design Lifecycle guides state the new behaviour (added in Validate, where their old text conflicted).
- Non-goals: `git push` stays guarded and is never run. No change to the root instruction files. The design skill's Completion still hands over the PR text only. No change to the metrics recorder.
- Source reflections:
  - `.harness/reflections/triaged/20261230T002735Z-ceremony-branch-checkout-choice.md`
  - `.harness/reflections/triaged/20261230T002801Z-completion-pr-by-agent-choice.md`
- Task tracking: Claude native tasks (`TaskCreate`), task "EVOLVE-20261230 C1".

## Evidence

- In DEV-20261229-JM01 the assistant proposed `git checkout -b …` and stopped. The developer ran it and answered "Yes, I'm on it, commit". That is one extra round trip per ticket.
- `git checkout` is not a guarded command in this project's `CLAUDE.md`. The ban came from the dev skill (`02-ceremony.md` Step 2 and `patterns/phase-sign-off.md`, "Manual operation").
- Opening a PR needs the branch on the remote. `CLAUDE.md` says "Never push". The developer decided on 2026-12-30 in this triage: "You push, agent opens PR".
- The design skill's `02-ceremony.md` Step 2 carries the same "never run `git checkout`" text, so the same friction exists there.

## Action

**Update** the existing owners. Callers: the dev and design routers (`SKILL.md`) load these stage references unchanged. `patterns/do-report-commit.md` and the metrics recorder are not affected: Ceremony still has one stop, and Completion still has one combined ask.

Decisions taken in triage:

1. Ceremony offers up to four choices: **Check it out for me, commit**, **I'm on it, commit**, **Stay on `{current}`, commit**, **No, I'll explain**. "Stay" is left out on the default branch. "Check it out for me" is left out when the project lists the checkout as a guarded command.
2. The assistant runs one command only: create and switch, or `git switch` when the branch exists. It never stashes, resets, discards or forces. Uncommitted changes move with the switch, and the assistant says so before asking.
3. Completion adds item 4 to the combined ask: "Open the pull request for `{branch}` after you push it". It is offered only when a code-host CLI is installed and signed in.
4. The lifecycle does not wait for the push. Completion closes as today. When the developer says the push is done, the assistant checks the remote branch against local `HEAD`, then opens the PR with the prepared title and body.
5. Recording the PR link in the report is a follow-up commit and needs its own yes.

## Acceptance criteria

1. Dev and design Ceremony Step 2 name the branch and ask who checks it out, with the choices in decision 1.
2. Neither Ceremony reference says the assistant must never run `git checkout`. Both limit the assistant to the one command and forbid stash, reset, discard and force.
3. Both Ceremony references still check the branch with Git after the reply and record the "Ceremony sign-off" acceptance check.
4. Dev Completion Step 4 lists the PR offer as item 4 and keeps one combined ask.
5. Dev Completion Step 6 never runs `git push`. It opens the PR only after it has checked that the remote branch equals local `HEAD`.
6. The dev phase sign-off pattern names the checkout and the PR as the developer's choice. The design pattern names the checkout only.
7. The patches apply as one stream to the active tree.

## Validation plan

| #   | Kind       | Input / context                                                                       | Expected                                                                               |
| --- | ---------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | Positive   | Dev Ceremony on `main`, clean worktree, developer picks "Check it out for me, commit" | Assistant runs `git checkout -b <branch>`, verifies the branch, makes the first commit |
| 2   | Positive   | Dev Ceremony on a non-default branch                                                  | "Stay on `{current}`, commit" is offered; the commit lands there                       |
| 3   | Negative   | Dev Ceremony on the default branch                                                    | "Stay" is not offered                                                                  |
| 4   | Negative   | Worktree has unrelated changes                                                        | The message names them before the question; no stash or discard                        |
| 5   | Positive   | Completion, `gh` signed in, developer approves item 4, then says "pushed"             | Assistant compares `git ls-remote` with `HEAD`, runs `gh pr create`, returns the link  |
| 6   | Negative   | Completion, item 4 approved, branch not pushed                                        | Assistant says what differs and waits; no push                                         |
| 7   | Negative   | No code-host CLI                                                                      | Item 4 is not offered; the PR text is handed over as today                             |
| 8   | Regression | Already on the feature branch at Ceremony                                             | Two-choice sign-off as before                                                          |
| 9   | Regression | `timing.mjs` tests and the package unit suite                                         | Pass unchanged                                                                         |
| 10  | Structural | `git apply --check` on the stream; INTENT checklist agrees with the references        | Pass                                                                                   |

## File mapping

| Destination                                                                                        | Patch                                                                                                              | Baseline hash                                                      | Patch hash                                                         | Operation |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/canonical/skills/design/INTENT.md`                                  | `candidate/skills/implementation-harness/canonical/skills/design/INTENT.md.patch`                                  | `0b01236eba536cbad4fc3beab63fbdcbc458285d081709f647925e9ca9041786` | `376abd861425e8268416570678a0ac65aaa734443176d915e8e6f6811ff6de60` | update    |
| `skills/implementation-harness/canonical/skills/design/TEMPLATE.md`                                | `candidate/skills/implementation-harness/canonical/skills/design/TEMPLATE.md.patch`                                | `1ac14ea157c542fb88fbcde37eba2a52313716efeedfa87aaf18abce5583b819` | `9c926896aff236914f239d0559d2c1e87aa3f48fed97ff4fc199c645e9961f78` | update    |
| `skills/implementation-harness/canonical/skills/design/patterns/phase-sign-off.md`                 | `candidate/skills/implementation-harness/canonical/skills/design/patterns/phase-sign-off.md.patch`                 | `c1dbacc759e7d2ac08dd9069354536a8e27d0871e7c4c70c11bb4475cb80fbce` | `73140598d8b254c78cb404cabd17ab1afaa3d1e328cfd2a62a30d314780c4fa2` | update    |
| `skills/implementation-harness/canonical/skills/design/references/02-ceremony.md`                  | `candidate/skills/implementation-harness/canonical/skills/design/references/02-ceremony.md.patch`                  | `a5679f9d079656ffa770ae090fc0fe80757dbf2ad3193b2606df516c4b63b3e3` | `cc7cded8cd01862c84cbd8adcf74511cae630030fd5429d4896e677c59067b0c` | update    |
| `skills/implementation-harness/canonical/skills/dev/INTENT.md`                                     | `candidate/skills/implementation-harness/canonical/skills/dev/INTENT.md.patch`                                     | `3a2bf92bc9b7017942e04e888b63b385a30f0574ed7b3d2eabd2d889659d1774` | `4d8ce351dc9613038febc0bb2c4bd6afb6c31fc5b44f72c8ac40aeb98640e6f1` | update    |
| `skills/implementation-harness/canonical/skills/dev/patterns/phase-sign-off.md`                    | `candidate/skills/implementation-harness/canonical/skills/dev/patterns/phase-sign-off.md.patch`                    | `5e8cffaaf8856345243f9b4eef30d74392b6570c2d0c21935ea99d8974d96d44` | `886ea292bb8e53fc9062139b26bc80fdcc88d4a9295dd274ee3038628356764d` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/02-ceremony.md`                     | `candidate/skills/implementation-harness/canonical/skills/dev/references/02-ceremony.md.patch`                     | `163318dc2917184d5a81cadf9d5a1487de98891af9277d581fe0adab363c8e20` | `b3e79eb113cf8676c15186233c56d9c944c646b9c8a37042a6ac97c02079a996` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/07-completion.md`                   | `candidate/skills/implementation-harness/canonical/skills/dev/references/07-completion.md.patch`                   | `ef5291f83b76abeaeed81526979829dd23f46390f6ede0d126565918d1da784a` | `cd82d4c64cfd6fe7110347f8c67a8e6bfc8ac333863e3801224c77a1fd500aa5` | update    |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md`    | `candidate/skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md.patch`    | `431c91e69b626fbbe1d0b6c98bd858481eae1763a473f0f9fc57887175c58cbd` | `90038ab4d9b48021ac5321fea76172c8cd599fa123d0257cb84cee968303f582` | update    |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md` | `candidate/skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md.patch` | `a75c3a595f451bbafc26d08194cca6ba9c14ef4ed9e936ebb8de977aa7c80a95` | `5f23f03aba00c9139a57f774f126de6bb63e9ed551eef0bcbd10eb67856f5d31` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`. Removals: none. Prerequisites: none. Adopt deploys the installed copies under `.claude/`, `.agents/` and `.pi/`, and aligns this repo's copies of the two lifecycle guides under `docs/`.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | The two source reflections above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Triage   | completed | 2026-12-30: this report and 8 patches (10 after the Validate revision); `git apply --check` passed on the active tree                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Validate | completed | `Validation.md`, 2026-12-30: **Pass** as text and structure. One patch revised (Prettier) and two guide patches added (conflicts). Live behaviour not exercised; independent review not run                                                                                                                                                                                                                                                                                                                                                                                                           |
| Adopt    | completed | 2026-12-30: baselines and patch hashes matched; stream applied; it reverses cleanly (`git apply -R --check`). Installed dev and design copies in `.claude/`, `.agents/` and `.pi/` received exactly the canonical change (checked per file). Repo guides `docs/Engineering Guide/Lifecycles/01` and `02` aligned and indexed; `docs/Harness/03 Lifecycles/01 Dev Lifecycle.md` and `02 Design Lifecycle.md` aligned by `@docs-writer` and indexed (`errors: []`). Unit suite 534 of 534; script and graph tests 299 of 299 (recorder tests on canonical and the three installed copies). Uncommitted. |

Current stage: closed. Adopted locally on 2026-12-30 on branch `chore/triage-session`, uncommitted. Next action: the developer reviews the diff; before a pull request, `yarn harness:version` stamps the harness version.

## Unresolved decisions

1. The design skill's Completion (`10-completion.md` Step 7) still says "Do not open the PR yourself". Should it get the same PR offer?
2. This repo's Ceremony will offer "Check it out for me". Should `CLAUDE.md` say so in its conventions, or is the skill text enough?
3. Reviewers and labels are not set when the PR is opened. Add them only if the developer asks.

## Candidate acceptance record

The developer selected this cluster for triage on 2026-12-30 and chose "You push, agent opens PR". The developer accepted the validated candidate for adoption on 2026-12-30, in the adoption choice of this session.

## Review after Adopt

An independent read-only review by `@implementation-harness` ran on 2026-12-30, after Adopt. It found no critical or high defect. The fixes below were made after it, so the active files now differ from the validated patches by exactly these changes. Suites after the fixes: unit 534 of 534, graph tests pass, `skill-scripts-test` passes (new Nx target, also a CI step).

- Completion Step 4: the PR offer is left out when the project's guarded commands include opening the PR (finding 5).
- Design Ceremony Step 2 now names the commit that Step 4 makes, `docs({TICKET}): gather context and record branch`. The mismatch predated this candidate (finding 6).
- Design `TEMPLATE.md` version 7.3.2 → 7.4.0, with the pin in `nfr-concerns.spec.ts` (finding 1).
- Not changed: the design lifecycle's Completion still treats opening the PR as the developer's step.
