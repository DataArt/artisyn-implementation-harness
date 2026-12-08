# Evolve candidate — Design completion commit wording

## Identity

- Candidate: `20261208T175100Z-design-completion-commit-wording`
- Requested outcome: design wording no longer suggests a separate or developer-run commit. The Completion sign-off offers **Yes, commit it**, and "commit is confirmed" means verified in Git.
- Scope: the AC-10 template-version pin in `apps/implementation-harness-e2e/src/tests/unit/nfr-concerns.spec.ts` (added in Validate after the first run failed); canonical `skills/design/references/10-completion.md` (Step 5 question) and `skills/design/TEMPLATE.md` (six "Once commit is confirmed" lines; `metadata.version` 7.3.0 → 7.3.1, wording). Installed copies in `.claude/skills/design/` and `.agents/skills/design/` are refreshed at Adopt through `/implementation-harness patch apply`.
- Non-goals: `skills/dev/references/07-completion.md` Step 6 "Otherwise hand it over" stays; it is the correct path when the developer says they will run the commit (`do-report-commit.md`). The PR stays a guarded hand-over.
- Source reflection: `.harness/reflections/triaged/20261208T174500Z-signoff-commit-host-collision.md`.
- Evidence: Step 5 asks "Good to go, or anything to fix before I hand over the commit…?" with no choices, while Step 7 says "the phase sign-off already approved this commit" and the agent makes it. Every other design sign-off uses **Yes, commit it** (`patterns/phase-sign-off.md`). "Once commit is confirmed" can be read as a second developer confirmation.

## Action

**Update** the design skill (owner). Callers: `/design complete` and the full `/design` router run; `patterns/phase-sign-off.md` and `dev/patterns/do-report-commit.md` unchanged.

## Acceptance criteria

1. Completion Step 5 names the archive commit and offers **Yes, commit it** / **No, I'll explain what to change**; the PR is handed over after, only for an approved design.
2. No design text says the agent hands over the commit after a yes, or that a commit needs another confirmation (`announce-progress.md`, `10-completion.md` Approved line, `TEMPLATE.md` final-phase line); Step 5 names the branch and files. `dev/INTENT.md` says the assistant makes the approved commit.
3. All six progress-announcement lines say "Once the commit is verified in Git".
4. `TEMPLATE.md` `metadata.version` is 7.3.1, and the AC-10 version pin in `nfr-concerns.spec.ts` follows it.

## File mapping

| Destination                                                                           | Patch                                                                                                 | Baseline hash                                                      | Patch hash                                                         | Operation |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `apps/implementation-harness-e2e/src/tests/unit/nfr-concerns.spec.ts`                 | `candidate/apps/implementation-harness-e2e/src/tests/unit/nfr-concerns.spec.ts.patch`                 | `1c303548d3a4aa3725f938c3c168bfc7e1bfdfe234b947b71e6352177bc3d7a4` | `04546c5f7423d5d347f8d391f5f0b5d933e70d8c5149607755eee12511cb1396` | update    |
| `skills/implementation-harness/canonical/skills/design/TEMPLATE.md`                   | `candidate/skills/implementation-harness/canonical/skills/design/TEMPLATE.md.patch`                   | `cc460664aac57dc4072d779c9dc232bcf8632a6ae29745b5ab6719c6ce7aa191` | `57679b9cff2fc3165ad4b70af8906bc736b675e54b76dc1e551163ac214b4516` | update    |
| `skills/implementation-harness/canonical/skills/design/patterns/announce-progress.md` | `candidate/skills/implementation-harness/canonical/skills/design/patterns/announce-progress.md.patch` | `819c43f4db20b0c78441f62c5bfba3bba74ee7da1b5880714cbb3bbb9a16041f` | `3512616b095cba74c9a88195c4b6503e51413d532b716773b17bfb03aa1f77d0` | update    |
| `skills/implementation-harness/canonical/skills/design/references/10-completion.md`   | `candidate/skills/implementation-harness/canonical/skills/design/references/10-completion.md.patch`   | `e6ecafc7eb4b54746764ece5bc7b0c55a83fa7c9d30a28f7add25f27f877bb0a` | `8b4b38c3a15f451b243409e226fa9e3c822bec908c2197855c03b76e4ca9862b` | update    |
| `skills/implementation-harness/canonical/skills/dev/INTENT.md`                        | `candidate/skills/implementation-harness/canonical/skills/dev/INTENT.md.patch`                        | `864af0c26383b97b92a4ea4b6826252a4a555a66f8023277b0d1bf1828909427` | `b87dba040e4f1c93d6895117cc1d44e932f1c3a780d715336fd30638c4c0529e` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Removals: none. Rollback: the same stream into `git apply -R`. Prerequisites: none.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                            |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | Source reflection above                                                                                                                                                                                                                                                                                                                                                                      |
| Triage   | completed | This report and 2 patches; `git apply --check` passes on the stream. Tracker: Claude native tasks, run ID `EVO-20261208`                                                                                                                                                                                                                                                                     |
| Validate | completed | `Validation.md` revision 2, 2026-12-08: **Pass** (spec pin and L2–L4 folded in)                                                                                                                                                                                                                                                                                                              |
| Adopt    | completed | 2026-12-08: baselines matched; stream applied first (before the Codex candidate); active destinations equal the validated patches. Installed `.claude`, `.agents`, `.pi` design/dev copies updated by exact text replacement (placeholders blocked hunks), 0 misses, 0 leftovers; installed `SKILL.md` version lines left as they were (pre-existing drift). Unit suite 525/525. Uncommitted |

Current stage: closed. Next action: none (release via the harness branch and PR).

## Unresolved decisions

None.

## Candidate acceptance record

Accepted by the developer on 2026-12-08, through the choice bar: "Fold notes, then adopt".
