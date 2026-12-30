# Evolve candidate — Document stage: terms first, then parallel writers

## Identity

- Candidate: `20261230T130500Z-dev-document-terms-first-parallel-writers`
- Requested outcome: the Document stage settles the doc list and the terms first, then several `@docs-writer` runs write the docs at the same time, split by tier.
- Scope: canonical dev skill, `references/06-document.md` Steps 3, 4 and 6, and one INTENT check. One sentence in the `@docs-writer` template and one bullet in the canonical Dev Lifecycle guide (both added in Validate, where their old text conflicted).
- Non-goals: no change to how `@docs-writer` writes a doc, to the consistency review in Step 5, to the sign-off, or to the metrics recorder. No parallel work in the design lifecycle's Publish stage.
- Source reflections:
  - `.harness/reflections/triaged/20261230T003414Z-document-parallel-docs-writers.md`
  - `.harness/reflections/triaged/20261230T014500Z-document-terminology-first-then-parallel.md`
- Task tracking: Claude native tasks (`TaskCreate`), task "EVOLVE-20261230 C2".

## Evidence

- `06-document.md` Step 4 says "Delegate the whole list to `@docs-writer` in one call".
- In DEV-20261229-JM01 the table had 11 rows across four tiers. All went to one writer. The terminology doc was one of the rows, and the other ten docs used terms that only that row settled.
- The `@docs-writer` template appends rows to the terminology registry when it coins a term (`canonical/agents/docs-writer/TEMPLATE.md`, "Terminology"). Parallel writers would all edit that one file. So the registry must be settled before they start, and they must not add rows.
- The speed gain is reported by the developer and is not measured.

## Action

**Update** the existing owner, the Document stage reference. Callers: the dev router, which does not change, and `@docs-writer`, which learns one rule: when its brief says the registry is settled, it adds no row and flags a missing term.

Decisions taken in triage:

1. Step 3 lists the new and renamed terms under the doc table, or "none".
2. Step 4 writes one shared brief: outcomes, terms, and shared names and paths.
3. When there are terms, the terminology registry row is written first, alone. Other rows wait for it.
4. The remaining rows are grouped by tier (HLD, LLD, Engineering Guide, app READMEs). Rows that share a file or an `index.md` stay in one group. Retired docs and the site navigation go to one group.
5. One writer in one call stays the rule for fewer than five rows, for a single tier, or when the host cannot run workers at the same time.
6. A parallel writer edits only its own rows' files and adds no registry row. A missing term comes back as a flag and goes through the terminology pass.
7. The orchestrator runs the graph `index` calls itself, one at a time, after all writers have returned.

## Acceptance criteria

1. Step 3 asks for the terms list and writes it into `## Documentation`.
2. Step 4 names the brief, the terminology pass and the tier groups, in that order.
3. Step 4 keeps the single-writer path and says when it applies.
4. Step 4 states the two rules for a parallel writer and that the orchestrator runs the `index` calls.
5. The Step 4 checkpoint, Step 5 and the sign-off behave as before for a single writer.
6. The patches apply as one stream to the active tree.

## Validation plan

| #   | Kind       | Input / context                                                      | Expected                                                                                   |
| --- | ---------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Positive   | 11 rows in four tiers, three new terms (the DEV-20261229-JM01 table) | Registry row first; then up to four writers at once with one brief; one `index` pass after |
| 2   | Positive   | A parallel writer needs a term that is not in the registry           | It flags the term; the orchestrator runs the terminology pass and re-delegates the row     |
| 3   | Negative   | Three rows, no new terms                                             | One writer, one call, no terminology pass                                                  |
| 4   | Negative   | Eight rows, all LLD                                                  | One writer (one tier)                                                                      |
| 5   | Negative   | Host without concurrent workers                                      | One writer; the terminology pass still runs first when terms exist                         |
| 6   | Regression | Two rows that edit the same `index.md`                               | Same group; no two writers edit one file                                                   |
| 7   | Regression | Step 5 consistency review after parallel writes                      | Runs once over all outputs, as before                                                      |
| 8   | Structural | `git apply --check`; INTENT checklist agrees with the reference      | Pass                                                                                       |

## File mapping

| Destination                                                                                     | Patch                                                                                                           | Baseline hash                                                      | Patch hash                                                         | Operation |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/canonical/skills/dev/INTENT.md`                                  | `candidate/skills/implementation-harness/canonical/skills/dev/INTENT.md.patch`                                  | `3a2bf92bc9b7017942e04e888b63b385a30f0574ed7b3d2eabd2d889659d1774` | `641cd5d924a0a81f7b04d050b464177afe21164bbe949cc0842c84cdeff8db40` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/06-document.md`                  | `candidate/skills/implementation-harness/canonical/skills/dev/references/06-document.md.patch`                  | `58547305087a8650ebc94156cc2a1f7c901b597ac13b067188d178ab4c67de3a` | `17f0070b74cffef3868277fd9b16e70f5b9ac19985067a124ab80989f0d68910` | update    |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md` | `candidate/skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md.patch` | `431c91e69b626fbbe1d0b6c98bd858481eae1763a473f0f9fc57887175c58cbd` | `1d563957e13dd932b48c270cbf6a6ef5a822e939213c8f1c07bb31f65ab2d2de` | update    |
| `skills/implementation-harness/canonical/agents/docs-writer/TEMPLATE.md`                        | `candidate/skills/implementation-harness/canonical/agents/docs-writer/TEMPLATE.md.patch`                        | `ad66cbecf570c563d412acc33694a4356584f05d3cb6d6b8a41a50a9fd13e78e` | `7eb563bbf478e4ae1d047160d4e3ea12d8e9f65c922c9309cde2c2898faf9cf5` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`. Removals: none. Prerequisites: none. The `INTENT.md` patch touches a different part of the file than the patches of the other 2026-12-30 dev candidates, so they apply in any order. Adopt deploys the installed copies under `.claude/`, `.agents/` and `.pi/`. It also adds the new `@docs-writer` sentence to the installed agent definitions (`.claude/agents/docs-writer.md`, `.codex/agents/docs-writer.toml` and the pi copy), which are rendered outputs, and aligns this repo's copy of the Dev Lifecycle guide under `docs/`.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | The two source reflections above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Triage   | completed | 2026-12-30: this report and 2 patches (4 after the Validate revision); `git apply --check` passed on the active tree                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Validate | completed | `Validation.md`, 2026-12-30: **Pass** as text and structure. One patch revised and two added (conflicts with the guide and the `@docs-writer` template). Live behaviour not exercised; independent review not run                                                                                                                                                                                                                                                                                                                                                                                        |
| Adopt    | completed | 2026-12-30: baselines and patch hashes matched; stream applied; it reverses cleanly. Installed `06-document.md` copies received exactly the canonical change. The new sentence is in `.claude/agents/docs-writer.md`, `.pi/agents/docs-writer.md` and `.codex/agents/docs-writer.toml` (parses). Repo Dev Lifecycle guide and `docs/Harness/03 Lifecycles/01 Dev Lifecycle.md` aligned and indexed. The Document alignment of this adoption used one `@docs-writer`. Unit suite 534 of 534; script and graph tests 299 of 299 (recorder tests on canonical and the three installed copies). Uncommitted. |

Current stage: closed. Adopted locally on 2026-12-30 on branch `chore/triage-session`, uncommitted. Next action: the developer reviews the diff; before a pull request, `yarn harness:version` stamps the harness version.

## Unresolved decisions

1. The limit of five rows is a first guess. No run has measured where parallel writers start to pay off.
2. The design lifecycle's Publish stage also sends all docs to one writer. It is not changed here.

## Candidate acceptance record

The developer selected this cluster for triage on 2026-12-30. The developer accepted the validated candidate for adoption on 2026-12-30, in the adoption choice of this session.

## Review after Adopt

An independent read-only review by `@implementation-harness` ran on 2026-12-30, after Adopt. It found no critical or high defect. The fixes below were made after it, so the active files now differ from the validated patches by exactly these changes. Suites after the fixes: unit 534 of 534, graph tests pass, `skill-scripts-test` passes (new Nx target, also a CI step).

- No finding on this candidate.
