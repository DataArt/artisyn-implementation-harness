# Evolve candidate — Dev: one list of context sources, in the report

## Identity

- Candidate: `20261201T230700Z-dev-report-context-sources`
- Requested outcome: `2-report.md` `## Context Sources` is the single list of sources: how each was found, what it supplied, any gap. `0-intent.md` stays short and links to it.
- Scope: Dev `templates/report.md`, `interfaces/intent.md`, `references/01-context-gathering.md` (Steps 3.5, 4, 5), `references/03-plan.md` (thin-intent rule).
- Non-goals: No design change: the Design Report `## Evidence` table is already its single list. No validator change. No backfill.
- Source reflections:
  - `.harness/reflections/triaged/20261201T211314Z-lifecycle-report-context-sources.md`
- Evidence: GH-43 review: the developer asked where consulted documents are recorded. GH-43's intent `## Sources` held six links without what each supplied, and the report had no place for sources. Developer decision on 2026-12-01: "we need to have a single place with sources... lets keep them in report and intent keep short and clean". `quality.mjs` reads named sections only.

## Action

**Update.** Report gets `## Context Sources` (Source, How found, What it supplied, Gaps). The intent interface replaces its provenance list with ticket, date and a link, and lists sources under "must not contain". Context Step 4 fills the table; Step 3.5 and Plan's thin-intent rule add rows; Step 5 shows the count and gaps. Design part of the reflection: **Archive**, already covered.

Canonical files under `skills/implementation-harness/` are the source; installed copies are updated at Adopt.

## Acceptance criteria

1. New reports contain `## Context Sources` with the four columns.
2. New intents carry ticket, date and a link, and no source list.
3. Context Step 4 records every source read in Steps 2–3.7, including the ticket and developer message, with gaps.
4. No dev text still sends sources to the intent.
5. `quality validate` passes on an old report and a new one.

## File mapping

| Destination                                                                             | Patch                                                                                                   | Baseline hash                                                      | Patch hash                                                         | Operation |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/canonical/skills/dev/interfaces/intent.md`               | `candidate/skills/implementation-harness/canonical/skills/dev/interfaces/intent.md.patch`               | `dbce01d8b97bdbde0ab4b29792818b6a160a6043d8c940d2c8bb276f9995e40c` | `bfb5d42f34a20d67ec3f1e2e4cbc277fcb960d43723b44134b14e2a6ad722c7f` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/01-context-gathering.md` | `candidate/skills/implementation-harness/canonical/skills/dev/references/01-context-gathering.md.patch` | `62565c40c1616bb25cec11abf497eb8bbadb12c1f4f42ad6d63872c2d1acc55d` | `78c8b6a4ee511c634366aab40bdbdfccd9d598e33c5c9fcc5e6632054839f256` | update    |
| `skills/implementation-harness/canonical/skills/dev/references/03-plan.md`              | `candidate/skills/implementation-harness/canonical/skills/dev/references/03-plan.md.patch`              | `e3caf9c1c2d3e1fc3287a10a8d5b4c8fb4c33b6fbed126a1ce516d36bc7cc66f` | `e5421bfb95383b23d7f3dae9d0df37b3894c321f2e1c49765547359fef93b97a` | update    |
| `skills/implementation-harness/canonical/skills/dev/templates/report.md`                | `candidate/skills/implementation-harness/canonical/skills/dev/templates/report.md.patch`                | `76f2871bf75b18d765a1b22bcb382785e070925f34f1bdb7e85024e6f95a4d98` | `140b528caae1349c665823c37275808e15154688a36ba9ef27a26d13a9ddb7bf` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Removals: none. Rollback: the same stream into `git apply -R`. Prerequisites: `20261201T230500Z-sign-off-approves-commit` (adopted). Rebuilt at Validate on 2026-12-02: `03-plan.md` had changed when that candidate was adopted, so its baseline no longer matched; baselines are now the post-prerequisite files.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                          |
| -------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | Source reflections above                                                                                                                                                                                                                                   |
| Triage   | completed | This report and per-file patches; stream `git apply --check` passes; lint adds no hits over baseline. Triage · 2026-12-01 (re-run after adopting `20261201T232000Z-evolve-patch-only-candidates`) · tracker: Claude native tasks, run ID `EVOLVE-20261201` |
| Validate | completed | `Validation.md`, 2026-12-02: **Pass**, 6 of 6, after one return to Draft (baseline drift on `03-plan.md`)                                                                                                                                                  |
| Adopt    | completed | 2026-12-02: baselines matched; canonical and installed `.claude`/`.agents` dev updated; drift preserved. Uncommitted                                                                                                                                       |

Current stage: closed. Next action: none.

## Unresolved decisions

1. In-flight stories keep sources in their intent; no backfill.

## Candidate acceptance record

Accepted by the developer on 2026-12-02, their words: "ok, lets validate and adopt in order".
