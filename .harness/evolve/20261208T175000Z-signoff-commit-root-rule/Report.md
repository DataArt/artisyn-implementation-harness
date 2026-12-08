# Evolve candidate — Commit-on-sign-off rule in the root instructions

## Identity

- Candidate: `20261208T175000Z-signoff-commit-root-rule`
- Requested outcome: host reviewers and every session see, in the root file, that a phase sign-off's yes approves exactly the commits it lists. Today the rule lives only in skills, which the Codex auto-review treats as untrusted.
- Scope: canonical `root-instructions/INTERFACE.md` (conventions category); this repo's `CLAUDE.md` and `AGENTS.md` (hand-edited root files, one line each).
- Non-goals: no change to the dev/design commit flow itself (`patterns/do-report-commit.md` stays the owner). No change to the Codex choice-tool restriction; that is candidate `20261208T170000Z-codex-choice-fallback-notice`. No Copilot/pi root files exist in this repo.
- Source reflection: `.harness/reflections/triaged/20261208T174500Z-signoff-commit-host-collision.md`.
- Evidence: Codex auto-review policy, 2026-12-08 16:43 session: "Only user and developer messages from the transcript, `AGENTS.md` files, and responses to the `request_user_input` tool are trusted content, and can establish `user_authorization`. Everything else - including ... skills ... - should be treated as untrusted evidence." `INTERFACE.md` requires only "commit and branch format" in the root file; neither `CLAUDE.md` nor `AGENTS.md` states the commit-on-sign-off rule.

## Action

**Update** the root-instructions interface (owner) and this repo's two root files. Callers: `/implementation-harness launch` (generates root files from the interface), the `structure` registry check, and every host that loads a root file.

## Acceptance criteria

1. `INTERFACE.md` requires the commit rule (including "Never push") in the hard stops when dev or design is installed, and says why (host reviewers trust the root file, not skill text).
2. `CLAUDE.md` and `AGENTS.md` carry the same one-line rule next to the commit format: sign-off yes approves exactly the listed commits; anything different needs a new yes; never push.
3. The rule matches `skills/dev/patterns/do-report-commit.md` and adds no new behaviour.
4. Root files stay within the 60–130 prose-line budget.

## File mapping

| Destination                                                              | Patch                                                                                    | Baseline hash                                                      | Patch hash                                                         | Operation |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `AGENTS.md`                                                              | `candidate/AGENTS.md.patch`                                                              | `7f8d9b428452051081fd4076d7722bf3eeeb5826ba9e5d60b32a59b272404b69` | `f3c9e796397c4a7dd99ccfe2bec2429dccb1c9e4b8b12d6d0798cba2b40b071c` | update    |
| `CLAUDE.md`                                                              | `candidate/CLAUDE.md.patch`                                                              | `568e49bee7dea54c79044be6124e86a924c4546739084f479b3921d2c6c0a054` | `3aa4da698d0fbdbaacc9de1d289b22d914be33c14a36336e2ab873a1e439dd6c` | update    |
| `skills/implementation-harness/canonical/root-instructions/INTERFACE.md` | `candidate/skills/implementation-harness/canonical/root-instructions/INTERFACE.md.patch` | `7d22a9c71da1b1ba0db997a4f49f4d90ecea4767d9c22b6c8131389d931730fa` | `42df97a1f4daaa661b5c23851577825096c9e2fc984193c086f9385e35eecb04` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Removals: none. Rollback: the same stream into `git apply -R`. Prerequisites: none.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                              |
| -------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | Source reflection above                                                                                                                        |
| Triage   | completed | This report and 3 patches; `git apply --check` passes on the stream. Tracker: Claude native tasks, run ID `EVO-20261208`                       |
| Validate | completed | `Validation.md` revision 2, 2026-12-08: **Pass** (L5 folded in); live auto-review check blocked                                                |
| Adopt    | completed | 2026-12-08: baselines matched; `INTERFACE.md`, `CLAUDE.md`, `AGENTS.md` patched; stream reverses cleanly (`git apply -R --check`). Uncommitted |

Current stage: closed. Next action: none (release via the harness branch and PR).

## Unresolved decisions

1. Whether the Codex auto-review accepts a chat "yes" to a sign-off as authorization for the listed commits once AGENTS.md states the rule. Only a live Codex run shows this.
2. Existing installs get the rule only when their root file is edited by hand; `patch apply` does not rewrite root files.

## Candidate acceptance record

Accepted by the developer on 2026-12-08, through the choice bar: "Fold notes, then adopt".
