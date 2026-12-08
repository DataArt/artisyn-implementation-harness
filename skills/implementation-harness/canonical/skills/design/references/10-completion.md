# Completion stage

Apply `{{provider:skills_root}}/design/patterns/metrics.md`; this stage's metrics
unit is `--stage completion`. First action, at Step 1: `stage start --stage completion`.
Follow the pattern's wait, check, and exit commands for everything after. When
this reference is used only as a correction recipe within another active
stage, retain that stage's metrics ownership.

Resume detection and stage tracking live in `{{provider:skills_root}}/design/SKILL.md`.
Completion is the final stage. It runs once Publish has recorded its sign-off
(the normal **approved** path), or directly after Address Feedback records a
**decline** — Publish is skipped entirely in that case, since there are no
permanent docs to update. It also runs alone via
`{{provider:invoke:design}} complete {TICKET}` — for a design whose docs
landed but was never archived. It ends the design lifecycle: report
finalized, story archived (to `approved/` or `declined/`), tracker synced, and
— for an approved design — PR text handed over.

> ⚠️ Follow every step in order. Do not skip, summarize, or improvise. If you are unsure, ask before deviating.

> 🔁 **Session continuity:** apply `{{provider:skills_root}}/design/patterns/session-continuity.md`. When this stage is complete, the design lifecycle is closed — no router handoff needed.

## Step 1 — Check the design is ready and read the gate outcome

`$DESIGN_DIR` comes from the router's Resume Detection — already pointing at
the `approved/`/`declined/` path if the story was archived. If it is already
archived, treat that as already complete and report the archived path,
nothing further to do.

Read `design/Report.md`'s `## Gate` section. Set `{outcome}` for the rest of
this stage from its `Approved:` field:

- A date → **approved**. The Publish phase row must be `✅`; if not, tell the
  developer which phase to complete first and stop.
- `declined` (recorded by Address Feedback, Step 3) → **declined**. Publish is
  skipped entirely for a declined design — do not require its phase row.
- `pending` or unset → tell the developer the gate isn't resolved yet and stop.

---

## Step 2 — Implementation tickets _(approved only)_

Skip this step entirely when `{outcome}` is **declined** — go straight to Step 3.

{{DESIGN_HANDOFF_NOTE}}

Never create tickets without the developer's explicit choice. This step is
always a mid-phase stop (`patterns/phase-sign-off.md`), however clear the WBS is.

Prepare the list from `solution/Efforts.md`, one ticket per WBS row: its title,
a short body (outcome, owner role, completion evidence), its dependencies and
its link to `{TICKET}`. Show the full list. Then ask one choice through
`runtime/interaction.md`:

- **Publish all {N}** → delegate exactly this list to `@scrum-master`. Report
  the created ticket keys in one line.
- **Skip** → record in `design/Report.md` that implementation tickets were not
  published.
- **Other** → apply the requested changes, show the list again and ask again.

`wait start --reason approval --detail "Awaiting implementation ticket choice"`.
**Stop and wait.** Silence or a closed question is never a choice.

---

## Step 3 — Archive

Run the archive directly (do not present as a user instruction), to
`approved/` or `declined/` depending on `{outcome}`:

```bash
git mv "{{DESIGN_STORIES_ROOT}}[{TICKET}] {name}" "{{DESIGN_STORIES_ROOT}}{approved|declined}/[{TICKET}] {name}"
```

Moving into the subfolder adds one directory level — any relative Markdown
link inside the moved `design/*.md` or `solution/*.md` files that points back
up to `{{DESIGN_DOCS_ROOT}}` (or any other ancestor path) now needs one more
`../` than before. Grep the archived folder for relative links one level
short of the new depth (e.g. `grep -rn '\.\./\.\./\.\./[A-Z]' "{{DESIGN_STORIES_ROOT}}{approved|declined}/[{TICKET}] {name}"`)
and add the missing `../` to each match. Do this before reporting the step
complete — don't rely on a later docs build to catch it.

Report to the developer: "Design folder archived to `{{DESIGN_STORIES_ROOT}}{approved|declined}/[{TICKET}] {name}`. Checked and fixed relative links broken by the move."

---

## Step 4 — Tracker sync

Never write to the tracker without the developer's explicit choice. This step
is always a mid-phase stop (`patterns/phase-sign-off.md`).

Prepare first. Write nothing yet.

- **Worklog:** total observed work time in `design/stat.json` (via the `report`
  output), rounded to a sensible worklog unit.
- **Next status:** ask `@scrum-master`, read-only, which states `{TICKET}` can
  move to and whether a check blocks one, such as unticked acceptance criteria.
  Recommend one:
  - Approved, implementation tickets published → Done.
  - Approved, tickets skipped → hand the ticket over to delivery and keep it
    open, so it carries the build. Done would mark unbuilt work as complete.
  - Declined → the workflow's rejected or won't-do status. Never Done.

Ask one choice through `runtime/interaction.md`. The options are the
recommended state (marked Recommended), the realistic alternatives, and
**Leave status as is**. Each option says what it changes. Name the worklog in
the question; every option logs it unless the developer says otherwise.

`wait start --reason approval --detail "Awaiting tracker status choice"`.
**Stop and wait.** On the reply, delegate only the worklog and the chosen
change to `@scrum-master`. Report the outcome in one line, naming the logged
effort, the transition, and its source.

---

## Step 5 — Sign-off

Apply `patterns/phase-sign-off.md`. Present, in one message: the outcome,
tickets published (or skipped — always skipped if declined), the archived
path, and the tracker sync outcome.

> "Design {outcome}. Story archived to `{{DESIGN_STORIES_ROOT}}{approved|declined}/[{TICKET}] {name}`;
> implementation tickets: {created keys / skipped}; {TICKET} synced ({worklog}, {new status}).
> I'll commit the archived story folder on `{branch}` as `docs({TICKET}): complete, archive design folder ({outcome}), sync tracker`{ and then hand over the PR text}.
>
> **Yes, commit it** / **No, I'll explain what to change**"

`report`, then `wait start --reason approval --detail "Awaiting completion sign-off"`.
**Stop and wait.** On approval, record the acceptance check
(`--name "Completion sign-off"`, `--source developer`); without it
`stage complete` is refused.

## Step 6 — Report

Update `design/Report.md`:

- Phase tracker: `🎯 Context Gathering ✅ · 🚀 Ceremony ✅ · 📋 Frame ✅ · 🔍 Research ✅ · 🏗 Evaluate ✅ · 📦 Solution ✅ · 🔎 Review ✅ · 💬 Address Feedback ✅ · 📤 Publish ✅ · 🏁 Completion ✅`
- Set Status to `✅ Complete`.

Then metrics `report`, `stage complete --stage completion`, `complete`.

## Step 7 — Commit and PR

The commit, listed in the sign-off:

> `docs({TICKET}): complete, archive design folder ({outcome}), sync tracker`

No stop here: the phase sign-off already approved this commit
(`{{provider:skills_root}}/dev/patterns/do-report-commit.md`, Commit on sign-off).
Make it, then verify it in Git. If something differs from what was approved, ask
again.

Before either closing message below, mark the Completion stage's native task
`completed` (`patterns/task-tracking.md`): the tracker shows it done and no later
stage exists to do it. Check the native tracker shows no open task for this design.

**Approved** — once the commit is verified in Git, hand over the PR text. Do not
open the PR yourself. Opening it is a guarded command the developer runs:

> "Suggested PR title: `Design: {TICKET} — <short title>`
>
> Suggested PR body:
>
> ## Design: {TICKET} — <short title>
>
> Recommended option: <option name>. See `{{DESIGN_STORIES_ROOT}}approved/[{TICKET}] {name}/design/` and `solution/`.
>
> ### Summary
>
> - {1–2 lines from the solution}
> - Implementation tickets: {created keys / skipped}"

End the session with a congrats message: "{TICKET} is designed and archived — nice work."

**Declined** — no PR to hand over; the permanent docs were never updated.
End the session with a neutral close: "{TICKET} was declined at review and
archived to `{{DESIGN_STORIES_ROOT}}declined/[{TICKET}] {name}`. Decline reason:
{`design/Report.md`'s `## Gate` → `Decline reason:` field}."
