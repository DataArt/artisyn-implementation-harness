# Evolve candidate — `.ogignore` keeps only two story artifacts in the graph

## Identity

- Candidate: `20261230T131500Z-ogignore-negation-story-artifacts`
- Requested outcome: the operational graph skips story artifacts under `docs/Stories/`, archived ones included. Two kinds stay: the implementation report (`impl/2-report.md`) and the solution architecture (`solution/Architecture.md`).
- Scope: `.ogignore` gains a `!` line that puts a doc back in scope (canonical `docs/.og/utils.mjs`, its test, the shipped comment header, `references/reindex-graph.md`). This repo's `docs/.ogignore` gets the three story lines. The dev Document stage names `2-report.md` as the source of graduation edges.
- Non-goals: the shipped default lines stay the two they are. No change to the type map, to ids already stamped in story files, or to `check`.
- Source reflections:
  - `.harness/reflections/triaged/20261209T152921Z-ogignore-archived-impl-stories.md`
  - `.harness/reflections/triaged/20261210T190334Z-ogignore-story-artifacts.md`
- Task tracking: Claude native tasks (`TaskCreate`), task "EVOLVE-20261230 C5".

## Evidence

Measured on 2026-12-30 at `e776df2`:

- The graph holds 293 nodes. 184 of them are under `docs/Stories/`.
- Graduation edges that start in a story start in `impl/2-report.md` (`impl-to-hld`, `impl-to-lld`, `impl-to-engineering-guide`) or in `solution/Architecture.md` (`story-to-hld`, `story-to-product`), with one exception: story DEV-20261229-JM01 recorded its 11 edges from `impl/1-plan.md`. No edge starts in an intent, a frame, a research or an evaluate file. So the developer's two keepers are the story docs the graph needs, once those 11 edges are re-pointed to that story's report.
- Measured in Validate with a real `reindex` of this repo's docs in a scratch worktree, after the re-pointing: 30 story nodes stay, 155 nodes are pruned, no doc outside `docs/Stories/` leaves, the count of graduation edges stays 199, and 43 `references` edges are removed. Triage first reported "no authored edge is lost" from a stale graph cache that did not hold DEV-20261229-JM01; that was wrong and is corrected here.
- `.ogignore` had no way to exclude a folder and keep some files in it. `inScope` took the first matching line.
- The canonical test suite and the type map treat story working files as typed graph nodes (`Implementation Plan`, `Design Frame`, `Story Note`). A first draft that shipped the story lines as defaults broke 9 tests. That is a product decision, so it is not in this candidate (see Unresolved decisions).

## Action

**Update** the existing owner, the operational graph's scope check. Callers of `inScope` and `readIgnoreList` (`cli.mjs`, `docs.mjs`, `graph.mjs`) do not change: they pass the lines through.

Decisions taken in triage:

1. A line that starts with `!` puts matching docs back in scope. The last matching line decides, so a `!` line goes after the rule it narrows.
2. The same rule covers archived stories. Archived reports are the source of 107 authored edges, so the archive cannot go entirely.
3. `design/Report.md`, `solution/Stack.md` and `solution/Efforts.md` leave the graph, as the developer asked. No authored edge starts in them.
4. Ids already stamped in ignored files stay in their frontmatter. The graph skips them silently, as it does for any ignored file today.
5. Markdown links from live docs to story files still work. Only their `references` edges leave the graph.
6. Document Step 4 uses `2-report.md` as the edge source. Today it says "`1-plan.md` or `2-report.md`", and a plan would now be out of scope. DEV-20261229-JM01 shows the choice is real: it used the plan.
7. Adopt re-points the 11 edges of DEV-20261229-JM01 from its plan to its report before the first `reindex` (commands below). Without that step `reindex` removes them.

## Acceptance criteria

1. `inScope` returns `{ ok: true }` for a path whose last matching line starts with `!`, and the `ogignore` rule otherwise.
2. `readIgnoreList` keeps the `!`, normalises the rest of the line as before, and drops a line that is only `!`.
3. A `!` line placed before the rule it would narrow has no effect.
4. `reindex` prunes a story working file and keeps the report that a `!` line puts back.
5. `shippedIgnoreLines()` still returns exactly the two defaults.
6. With this repo's `docs/.ogignore`, only `impl/2-report.md` and `solution/Architecture.md` under `docs/Stories/` are in scope. After the re-pointing step and a `reindex`, the count of graduation edges (every type but `references`) is the same as before.
7. The canonical graph test file passes, and the patches apply as one stream.

## Validation plan

| #   | Kind       | Input / context                                                                                              | Expected                                                                                                                                                        |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Positive   | `node --test canonical/docs/.og/cli.test.mjs`                                                                | All pass. Draft run in a worktree: 154 of 155 passed; the one failure, "writer output is Prettier-stable", needs installed dependencies that the worktree lacks |
| 2   | Positive   | Re-pointing commands, then `reindex`, in a worktree with the candidate's `utils.mjs` deployed to `docs/.og/` | 155 nodes pruned; `orphanedAuthored` lists 43 `references` edges and the 11 old plan edges; graduation edges stay 199                                           |
| 3   | Negative   | A project `.ogignore` without `!` lines                                                                      | Same result as before the change                                                                                                                                |
| 4   | Negative   | `index --doc` on `impl/1-plan.md` in this repo                                                               | Rejected with the `ogignore` rule; the file is not rewritten                                                                                                    |
| 5   | Regression | `index --doc impl/2-report.md --edge impl-to-lld --to <LLD doc>`                                             | Edge written                                                                                                                                                    |
| 6   | Regression | `query --related-to` on an ignored intent file during Plan                                                   | Errors; the stage falls back to grep, as its reference requires                                                                                                 |
| 7   | Structural | `git apply --check`; Prettier on the two `.mjs` files (passed in the draft)                                  | Pass                                                                                                                                                            |

## File mapping

| Destination                                                                    | Patch                                                                                          | Baseline hash                                                      | Patch hash                                                         | Operation |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `docs/.ogignore`                                                               | `candidate/docs/.ogignore.patch`                                                               | `df62ea1d3774883df45bfedaf9b59c8feee14b0f6533343f45b544471a192fb2` | `b17ceee6875797d9d7ab7b730343323a78c23ede45f50be2543a8d84d3cf9d86` | update    |
| `skills/implementation-harness/canonical/docs/.og/cli.test.mjs`                | `candidate/skills/implementation-harness/canonical/docs/.og/cli.test.mjs.patch`                | `4edb9f3853238a9d951aaedb50279e01d4647eaf260ba7e9a736e1f27f159173` | `3a4d7ae75a5afbd1ff45e3a60b9181795ca4ac7dbe6507a6083e416cb0ea5ecc` | update    |
| `skills/implementation-harness/canonical/docs/.og/utils.mjs`                   | `candidate/skills/implementation-harness/canonical/docs/.og/utils.mjs.patch`                   | `ed1fda4150c93d498d85a9bf54348ee200e7ea24f3eb22fd352092c5de5c1051` | `81e890150457cdb384eb9f250b49dea36a768dc9ddfdc0c1d61ae17a79476304` | update    |
| `skills/implementation-harness/canonical/docs/ogignore`                        | `candidate/skills/implementation-harness/canonical/docs/ogignore.patch`                        | `df62ea1d3774883df45bfedaf9b59c8feee14b0f6533343f45b544471a192fb2` | `5c2ef9c0c3f351a7ee4605dc01ba4bfeb9aa65b01ea51e50f52b5f6c763d8deb` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/06-document.md` | `candidate/skills/implementation-harness/canonical/skills/dev/references/06-document.md.patch` | `58547305087a8650ebc94156cc2a1f7c901b597ac13b067188d178ab4c67de3a` | `f42e3d88492f8e60d8f60d6ce9c396f7ae823a6c67dddcaa96268128eac6de9d` | update    |
| `skills/implementation-harness/references/reindex-graph.md`                    | `candidate/skills/implementation-harness/references/reindex-graph.md.patch`                    | `a8b566142faa6910ecce25cb5895ebade5681f82d968d85edf893d583aea907c` | `7a19c214d7718a738875758fcf094ec4d42544330bce16f9440f25040a88d32a` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`. Removals: none. Prerequisites: none. The `06-document.md` patch touches lines below the ones `20261230T130500Z-dev-document-terms-first-parallel-writers` changes, so the two apply in any order.

Adopt, in this order: applies the stream; deploys `docs/.og/utils.mjs` and the dev skill copies; re-points the 11 edges of DEV-20261229-JM01 with the commands below; runs `reindex`. The first command also stamps an `id` into that story's `2-report.md`.

```sh
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-hld --to "docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Web/Agent Readiness.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-lld --to "docs/System Architecture (LLD)/Web Explorer/02. Agent Interface.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-hld --to "docs/Target Architecture (HLD)/v1/Containers/Web Explorer.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-lld --to "docs/System Architecture (LLD)/Web Explorer/01. Build and Gates.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-lld --to "docs/System Architecture (LLD)/Web Explorer/03. Pages and Design System.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-engineering-guide --to "docs/Engineering Guide/Documentation/07 Terminology.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-hld --to "docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Web/Accessibility.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-hld --to "docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Web/SEO Strategy.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-lld --to "docs/System Architecture (LLD)/Web Explorer/04. Test Targets.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-lld --to "docs/System Architecture (LLD)/Web Explorer/05. Concepts and Blog.md"
node docs/.og/cli.mjs index --dir . --doc "docs/Stories/archive/[DEV-20261229-JM01] Web Explorer Navigation Restructure/impl/2-report.md" --edge impl-to-lld --to "docs/System Architecture (LLD)/Web Explorer/00. Overview.md"
```

Adopt also aligns the docs that describe `.ogignore`: `docs/Harness/07 Operational Graph/01 Ops Model.md` and `docs/Engineering Guide/Lifecycles/05 Documents Flow.md`.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | The two source reflections above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Triage   | completed | 2026-12-30: this report and 6 patches; `git apply --check` passed on the active tree; graph tests run in the worktree                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Validate | completed | `Validation.md`, 2026-12-30: **Pass**. A real `reindex` first removed 11 graduation edges of DEV-20261229-JM01; the re-pointing step was added to Adopt and the rerun kept all 199. Independent review not run                                                                                                                                                                                                                                                                                                                                                                              |
| Adopt    | completed | 2026-12-30: baselines and patch hashes matched; stream applied; it reverses cleanly. `docs/.og/utils.mjs` equals canonical. The 11 re-pointing commands ran without error, then `reindex`: 155 nodes pruned, 139 nodes left (30 story nodes, all keepers), graduation edges 199 before and after, 43 `references` edges removed, `check` exits 0. `docs/Harness/07 Operational Graph/01 Ops Model.md` and the terminology registry aligned and indexed. Unit suite 534 of 534; script and graph tests 299 of 299 (recorder tests on canonical and the three installed copies). Uncommitted. |

Current stage: closed. Adopted locally on 2026-12-30 on branch `chore/triage-session`, uncommitted. Next action: the developer reviews the diff; before a pull request, `yarn harness:version` stamps the harness version.

## Unresolved decisions

1. Should the three story lines become shipped defaults, so every install gets them? That changes the graph of every project at its next `reindex`, makes the type-map rows for story working files unused, and needs 9 canonical tests rewritten. It belongs in a product-track design, not in this candidate.
2. The 43 lost `references` edges link live docs and story working files. Is any lookup in the lifecycles relying on them? None was found in the skill references.

## Candidate acceptance record

The developer asked for this rule in the reflections of 2026-12-09 and 2026-12-10 and selected the cluster for triage on 2026-12-30. The developer accepted the validated candidate for adoption on 2026-12-30, in the adoption choice of this session.

## Follow-ups found in Adopt

- `docs/Harness/07 Operational Graph/01 Ops Model.md` line 132 still describes a story as one `Story` node with its subfolders as attributes; `02 Storage and Build Model.md` line 303 keeps the dated count of 250 nodes. `@docs-writer` left both as written.

## Review after Adopt

An independent read-only review by `@implementation-harness` ran on 2026-12-30, after Adopt. It found no critical or high defect. The fixes below were made after it, so the active files now differ from the validated patches by exactly these changes. Suites after the fixes: unit 534 of 534, graph tests pass, `skill-scripts-test` passes (new Nx target, also a CI step).

- `references/reindex-graph.md` and `references/patch/05-patch-apply.md`: missing default lines are added above the project's own lines. Appended at the end they would undo an earlier `!` line (finding 10).
