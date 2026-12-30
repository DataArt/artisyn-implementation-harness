# Ceremony stage

Apply `{{provider:skills_root}}/dev/patterns/metrics.md`; this stage's metrics unit is
`--stage ceremony`. First actions: mark this stage's native task `in_progress`
(`patterns/task-tracking.md`), then `stage start --stage ceremony`.

Routing and stage tracking live in `{{provider:skills_root}}/dev/SKILL.md`. This stage is
the official start of work: assign and transition the ticket via `@scrum-master`,
and get onto the right branch. It reads and writes no intent or plan content.

One stop in this stage: the branch choice in Step 2. It is the phase sign-off and
also approves the first commit, made in Step 4.
Step 1 is an intelligent checkpoint (`patterns/approval-intelligent.md`).

> 🔁 **After context compaction:** re-read this file and run metrics `recover`
> before recording anything (`patterns/session-continuity.md`). Fresh vs. resume was
> already decided by the router's entry check; do not redo completed work.

## Step 1 — Tracker setup _(skip if no ticket number detected)_

Ask `@scrum-master` for the ticket's current assignee and status first. Never assume
it is untouched.

Intelligent-approval checkpoint (`patterns/approval-intelligent.md`). Auto-approval conditions:

- Unassigned, or already assigned to the authenticated user
- In a pre-work status (Backlog / To Do / Selected)
- In Progress is the obvious next transition

All met → invoke `@scrum-master`:

> "Start {TICKET}: assign to the authenticated user and transition to In Progress."

Announce what was done (ticket, prior status, new status), add a one-line note in
`2-report.md` that ceremony auto-assigned the ticket, and continue.

Any condition fails or is uncertain (assigned to someone else, already past In
Progress, next status not obvious) → ask once:

> "{{PROJECT_KEY}}-XX is currently `{assignee}` / `{status}`. I'll assign it to you and
> move it to **In Progress**. Confirm? (**yes** / **skip**)"

Before stopping: `report`, then `wait start --reason approval --detail "Tracker
transition"`. **Stop and wait.** On the reply, `resume --activity planning` and act
on the answer.

## Step 2 — Sign-off: the feature branch

Apply `patterns/phase-sign-off.md`. If you are already on the feature branch
for this ticket, say so; that is a fact from Git, not a decision, and the sign-off is
just "we're on `{branch}`; commit the story folder now?" with the two choices.

Otherwise the branch is where all the work lands, so the developer chooses it.
Check Git first: the current branch, the default branch, and whether the worktree
has changes. Then name the branch:

> "Ticket is {assigned / transitioned / unchanged}. The feature branch for this
> work:
>
> ```bash
> git checkout -b feat/{ticket-or-local-id}-{slug}
> ```
>
> Tell me if you want a different name. On the branch you choose, I'll commit the
> story folder as `docs({ticket-lowercase}): capture intent and record branch`."

Ask who checks it out, through `{{provider:skills_root}}/dev/runtime/interaction.md`,
with these choices:

- **Check it out for me, commit**: you run the command above.
- **I'm on it, commit**: the developer ran it themselves.
- **Stay on `{current}`, commit**: the work lands on the current branch. Leave this
  choice out on the default branch.
- **No, I'll explain**

You run the checkout only on the first choice, and only that one command: create
the branch and switch to it, or `git switch <branch>` when it already exists.
Never stash, reset, discard or force. Uncommitted changes move to the new branch
with the switch. If the worktree has unrelated changes, say so in the same message,
before the question. If Git refuses the switch, report its message and wait. Leave
the first choice out when the project's guarded commands include the checkout.

On the reply, check the branch with Git before continuing; if it is not the one
agreed, say so and wait again. Then record the acceptance check (`--name
"Ceremony sign-off"`, `--source developer`, evidence: their choice and the branch
name); without it `stage complete` is refused. If you were already on the branch, record it with `--source developer` and their
answer: the reply approves the commit too.

## Step 3 — Report

Set the Branch row in `2-report.md` to the
actual branch and the `Phase` row to
`🎯 Context ✅ · 🚀 Ceremony ✅ · 📋 Plan 🔄 · 🔨 Implement ⏳ · 🧪 Test ⏳ · 📝 Document ⏳ · 🏁 Completion ⏳`.
Add a one-line note if the ticket was auto-assigned. Then metrics `report`.

## Step 4 — Commit

The lifecycle's first commit, on the branch chosen in Step 2. Step 2's sign-off lists
`docs({ticket-lowercase}): capture intent and record branch` covering
`docs/Stories/[{TICKET}] {name}/impl/` (intent, report, stat.json) and this stage's
rows. If the story folder was already committed earlier (a resumed ticket), list
only `docs({ticket-lowercase}): record branch and tracker state`.

No stop here: the phase sign-off already approved this commit
(`patterns/do-report-commit.md`, Commit on sign-off). Make it, then verify it in Git.
If something differs from what was approved, ask again.
Then `stage complete --stage ceremony`. Tell the developer which branch you're on and continue to Plan for full-flow entry.

🔁 Re-read `{{provider:skills_root}}/dev/SKILL.md` and resume the router from the next stage (Plan).
