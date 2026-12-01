# Evolve candidate — Evolve: store candidates as per-file patches

## Identity

- Candidate: `20261201T232000Z-evolve-patch-only-candidates`
- Requested outcome: `candidate/` keeps its mirrored folder structure, but each full file copy becomes a patch: `candidate/<path>/<file>.patch`. Validate and Adopt apply them; `git apply -R` rolls them back.
- Scope: evolve `interfaces/improvement.md`, `interfaces/validation.md`, `references/02-triage.md`, `03-draft.md`, `04-validate.md`, `05-adopt.md`, `INTENT.md`, and the Evolve Lifecycle doc (canonical guide plus this repo's two copies).
- Non-goals: no migration script. Legacy `candidate/` folders stay readable. No change to reflection or stage table format.
- Source reflections: none. Concrete request from the developer during Triage on 2026-12-01.
- Evidence: Candidates A–E each held full copies of every changed file next to a `candidate.patch` with the same change (A: 10 files for 18 hunks). The developer asked: "why we should hold full file? isn't it better to store in candidate folders *.patch files to simplify adoption", then: "just replace full file with patch, but keep the structure". Validation needs no full copies: Triage already checked A + D composition by applying patches in a scratch worktree. Tested during Triage: separate `git apply` calls are not atomic (an earlier file changed although a later patch failed); the same patches concatenated into one `git apply` stream left every file unchanged. A patch also fails loudly on `git apply --check` when the target changed; a full copy would overwrite it.

## Action

**Update** the evolve skill. Draft makes the change in a scratch worktree (prerequisite patches first) and saves `git diff -- <path>` per changed file as `candidate/<path>.patch`. New files patch from /dev/null; removals to /dev/null. Patches are applied as one stream, `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`, after the same stream passes `--check`. Report.md records destination, patch path, baseline hash and patch hash per file, plus prerequisites. Validate applies the streams in a scratch worktree and tests there. Adopt checks baselines, applies, and verifies the destination diff matches.

This candidate is itself stored this way. Canonical files under `skills/implementation-harness/` are the source; installed `.claude/skills/evolve` and `.agents/skills/evolve` are re-rendered at Adopt. Independent of A–E. After adoption, convert A–E by replacing each full copy with its per-file patch.

## Acceptance criteria

1. The improvement interface says `candidate/` holds one patch per affected file at its destination path plus `.patch`, and no full copies.
2. It gives the one-stream apply command and says separate `git apply` calls are not atomic.
3. Draft builds the change in a scratch worktree, applies prerequisites first, saves per-file patches and checks the stream applies.
4. Validate tests the applied stream in a scratch worktree and removes it; evidence binds to the patch hashes.
5. Adopt applies the stream, verifies the diff, and rolls back with `git apply -R` on the same stream.
6. Legacy candidates with full copies still validate: patches are derived first.
7. No evolve text or Evolve Lifecycle doc still describes full candidate content or candidate content hashes.

## File mapping

| Destination                                                                                        | Patch                                                                                                              | Baseline hash                                                      | Patch hash                                                         | Operation |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `docs/Engineering Guide/Lifecycles/03 Evolve Lifecycle.md`                                         | `candidate/docs/Engineering Guide/Lifecycles/03 Evolve Lifecycle.md.patch`                                         | `b5b8265e08b0c3b177d0006da5b77fc754285381fd0fbe5e1bd6d25fb5595dfd` | `a29f4cdee2af63ebc1f84d6096ee3b0a0810c5256a318bc8818504af32b86ef9` | update    |
| `docs/Harness/03 Lifecycles/03 Evolve Lifecycle.md`                                                | `candidate/docs/Harness/03 Lifecycles/03 Evolve Lifecycle.md.patch`                                                | `4d0e748a7eb488ef849ec5232ad5699169618edad311017c53eee8452677937b` | `d24976497eeea1e0ac647536130bca99f2626345f2a15d9a4d50ae69e3f6255e` | update    |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/03 Evolve Lifecycle.md` | `candidate/skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/03 Evolve Lifecycle.md.patch` | `78123cd95a946e006ed90b0456de1c2bfc45df51b3c1b6b44c5ca449acd7c8b8` | `64470b4517635dfd58969992036304158abbf4aea77ed9b205475f74c8b37642` | update    |
| `skills/implementation-harness/canonical/skills/evolve/INTENT.md`                                  | `candidate/skills/implementation-harness/canonical/skills/evolve/INTENT.md.patch`                                  | `daafa32917e1ac69d784e365e949e3676da13b07f6caaa1d03655e36d5563950` | `cc680a48431862d854889227a8be8c6ca966d74d812ca2a3ca2d2ef6ed329dda` | update    |
| `skills/implementation-harness/canonical/skills/evolve/interfaces/improvement.md`                  | `candidate/skills/implementation-harness/canonical/skills/evolve/interfaces/improvement.md.patch`                  | `58a545bb9753e6f75cae9f4df47564a36ec91c0806255f359e32de524a977769` | `c7cd39701cfc902be3ae5498dfa883b235c4a9e67d2528455254ea11f869ec70` | update    |
| `skills/implementation-harness/canonical/skills/evolve/interfaces/validation.md`                   | `candidate/skills/implementation-harness/canonical/skills/evolve/interfaces/validation.md.patch`                   | `85e19416fd333bfa8063dabe3b4959762e1a28cc232367211ddc1c6ba7b90a20` | `33397f344bca875d04f6cc93e3a7ec7d19cb6b3d022a7fef0fda1bfffc4ab560` | update    |
| `skills/implementation-harness/canonical/skills/evolve/references/02-triage.md`                    | `candidate/skills/implementation-harness/canonical/skills/evolve/references/02-triage.md.patch`                    | `ba58bc90e29380ae83c10070bbefebe7229c8ac5b3d4f78db375a3100b59e6c1` | `2dd4667e4bec42ad7549c43236b79fec2530b75d736ed7149e1ffc066ceed725` | update    |
| `skills/implementation-harness/canonical/skills/evolve/references/03-draft.md`                     | `candidate/skills/implementation-harness/canonical/skills/evolve/references/03-draft.md.patch`                     | `5df5fbe4a9fec555557e05ef8498c629e2457c88962b7ba1ef1c1c5b311ae93b` | `e98ba97dcdc90730e2524047692c01cbd38dec6e0158ff78f41f88cf63b80949` | update    |
| `skills/implementation-harness/canonical/skills/evolve/references/04-validate.md`                  | `candidate/skills/implementation-harness/canonical/skills/evolve/references/04-validate.md.patch`                  | `345793a32dc61a2b2926fca75b804ee4fb133d3bfa66a55ff2621499f9da4539` | `e9d54d50df0c6cea453245d56adb433c06cf88c604dba2cd9a248c8b786762ca` | update    |
| `skills/implementation-harness/canonical/skills/evolve/references/05-adopt.md`                     | `candidate/skills/implementation-harness/canonical/skills/evolve/references/05-adopt.md.patch`                     | `7e9791e5e11d149f2ae2ce77215a9d8160ed4c2eaff3bc7e1b92ae5f30bbdd42` | `a822f9e905c9e8a1be17d89c2eb180cfc0ff1270b2b3754b4dbe1a0f25df7d03` | update    |

Removals: none. Rollback: the same stream into `git apply -R`. Prerequisites: none.

## Stage table

| Stage    | Status         | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | not_applicable | Concrete request during Triage on 2026-12-01                                                                                                                                                                                                                                                                                                                                                                                                    |
| Triage   | completed      | This report and 10 per-file patches (stream `git apply --check` passes; lint adds no hits over baseline); tracker: Claude native tasks, run ID `EVOLVE-20261201`                                                                                                                                                                                                                                                                                |
| Validate | completed      | `Validation.md`, 2026-12-02: **Pass**, 9 of 9 (Git scenarios run, lifecycle scenarios by walkthrough). One fix returned to Draft: stale "exact candidate content" in the three lifecycle docs                                                                                                                                                                                                                                                   |
| Adopt    | completed      | 2026-12-02: baselines matched; stream `--check` passed; applied to the 10 destinations and, with paths rewritten, to installed `.claude/skills/evolve` and `.agents/skills/evolve` (6 files each; INTENT.md is not installed). Applied diffs equal the patches line for line in all 22 files. Graph reindexed for both repo docs (no errors). Uncommitted; canonical files travel to other projects via `/implementation-harness patch prepare` |

Current stage: closed. Next action: none; lifecycle complete. A–E were deleted by the developer; their reflections are pending again for a fresh Triage under this layout.

## Unresolved decisions

None. The repo `docs/` copies of the Evolve Lifecycle doc carry their own frontmatter and graph ids, so they are hand-edited, not generated; they stay in the patches.

## Candidate acceptance record

Accepted by the developer on 2026-12-02, their words: "lets validate and adopt F".
