---
status: pending-triage
timestamp: 2026-12-30T16:49:01Z
ticket: GH-69
---

# Dev stage transitions: committed metrics lag one stage, and the run stalled between stages

## Observation

The developer suspects a bug at the transition between stages, in two parts: the report's
timing is not filled in, and the run got stuck before moving on. Running `/dev GH-69` on
2026-12-30 shows two separate issues.

### 1. Each stage's commit records its own stage as unfinished (observed fact)

Ceremony Step 4 and Plan Step 7 say to make the approved commit, verify it, and **then**
run `stage complete`. `stage complete` writes `stat.json` (and the next `report` rewrites
the Stage Metrics block). So every stage commit captures its own stage as still active:

| Commit                                                    | Phase row in the committed `2-report.md` | Committed `stat.json` / Stage Metrics                                      |
| --------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------- |
| `22c27a2` `docs(gh-69): capture intent and record branch` | Ceremony ✅, Plan 🔄                     | `ceremony=active`; Ceremony Completed `unavailable`, Elapsed `unavailable` |
| `a02748b` `docs(gh-69): add implementation plan …`        | Plan ✅, Implement 🔄                    | `plan=active`; Plan Completed `unavailable`, Elapsed `unavailable`         |

The Phase row (prose) and the metrics (data) disagree in every committed version. The
stage's completion only reaches Git with the **next** stage's commit. Two side effects:

- Right after each "verified clean" commit, `stage complete` leaves `stat.json` modified,
  so the next stage does not start on a clean worktree, as `patterns/do-report-commit.md`
  expects.
- For the last stage before an archive or a PR, the final completion would be missing from
  Git, unless a later commit happens to carry it.

The live (uncommitted) report is correct: running `report` after `stage complete` shows
Context, Ceremony and Plan with their Completed and Elapsed times.

Related: `report` is not re-run by `step complete` or `stage complete`. So the rendered Stage
Metrics only change when `report` runs, and the Implement row showed `Wait 0s` after a
recorded Step 2 decision wait, until the next `report`.

### 2. The run stopped at the Ceremony → Plan boundary (observed fact)

After the Ceremony commit, the assistant ran `stage complete --stage ceremony` and
`stage start --stage plan`, announced "Plan is next…", and ended its turn. The developer
had to ask why it was not moving on. The router says "Announce the outcome and
continue", and Ceremony Step 4 says "continue to Plan". So the instructions name no stop
there, and the assistant called it its own mistake at the time. It is still a pattern
worth triage: the stage closes with "announce", and here that read as "hand back". The
Plan → Implement transition, by contrast, went straight through in the same turn.

(The developer's message names Plan → Implement. The recorded stall was Ceremony → Plan.)

## Impact

- Committed reports show timing as "not filled in" for the stage that the commit closes,
  which reviewers read as missing metrics.
- The dirty worktree after each stage commit breaks the "next phase starts clean" rule.
- A stall at a stage boundary costs a developer round trip and gets counted as work time,
  since no `wait start` was recorded before the yield.

## Evidence

- `git show 22c27a2:"docs/Stories/[GH-69] Web Explorer Accessibility Debt/impl/stat.json"` → `ceremony=active`
- `git show a02748b:…/stat.json` → `plan=active`; the Stage Metrics block in the same commit shows Plan Completed `unavailable`
- `.claude/skills/dev/references/02-ceremony.md` Step 4 and `03-plan.md` Step 7: commit first, then `stage complete`
- Developer messages in the GH-69 session: "why you are not moving further to the plan?" and this `/evolve reflect` request

## Suggested direction (uncertain, for triage)

- Run `stage complete` (plus `report`) **before** the stage's commit, after the sign-off
  check is recorded, and include `stat.json` and `2-report.md` in that commit. Or have the
  recorder allow a stage completion that the commit then carries. Check how the next
  stage's `stage start` then lines up with the commit time.
- Make the stage-to-stage hand-off say explicitly: "No stop: start the next stage in the
  same turn."
