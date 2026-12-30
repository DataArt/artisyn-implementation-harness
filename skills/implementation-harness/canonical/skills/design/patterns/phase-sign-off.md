# Phase sign-off

A sign-off is where the developer looks at what the phase produced and says go, or
says what to change. The stage reference says what is being signed off and what
question to ask; this pattern says how the stop works.

The developer should feel like they are reviewing a senior colleague's work, not
approving every move of a junior one. So one sign-off per phase, with everything
they need to decide in one message. Steps inside a phase use intelligent
checkpoints (`patterns/approval-intelligent.md`) and keep going when the content
qualifies; anything they would have asked about gets carried into this one stop
instead of raised on its own.

## The protocol

1. Finish the phase's work first. The thing being signed off is already written
   (`patterns/write-confirm.md`); the developer reviews the artifact, not a draft.
2. Metrics `report` so the open work is checkpointed.
3. Write the summary (below), including the proposed commits, and ask the
   phase's question.
4. `wait start --reason approval --detail "Awaiting <phase> sign-off"`.
5. Stop and wait. Do not write any file while waiting.
6. On the reply:
   - **Changes requested** → `resume --activity <activity>`, do the rework in the
     same stage, then go back to 2. Nothing is approved until the developer says
     so.
   - **Approved** → record it, quoting or summarising their words:

     ```sh
     node {{provider:skills_root}}/design/scripts/design-metrics.mjs check record --dir "$DESIGN_DIR" \
       --id <phase>-signoff-01 --kind acceptance --name "<Phase> sign-off" \
       --result passed --source developer --evidence "<what they said>"
     ```

     Never record this before the reply exists. Silence, a later unrelated
     message, or an automated notification is never a sign-off.

After an approval, run the stage's Report step, then make the approved commits
(`{{provider:skills_root}}/dev/patterns/do-report-commit.md`, Commit on sign-off). There is no second stop.

If you skip step 4, the whole reply gap counts as work time. That is the main way
wait numbers go wrong.

## Mid-phase stop

The phase sign-off is the normal stop. A step stops inside the phase only when its
stage reference names the stop, or when an intelligent checkpoint escalates
(`patterns/approval-intelligent.md`). Such a stop is unconditional. Never skip it,
turn it into an announcement, or treat routine-work authorization as the answer.
Changing whether a step stops is its own explicit edit, never a side effect.

Three kinds:

- **Decision** — the developer reviews content and decides: an escalated
  checkpoint, a scope or risk choice, input only they can supply. Show the actual
  content, in full if short, or a faithful summary. A summary that hides what
  changed is not a basis for approval.
- **Manual operation** — something only the developer runs: push, opening the MR,
  another guarded command. Propose the exact command and wait. Then check the result
  yourself where you can (Git, a file). Never run it yourself, even after a yes. The
  branch checkout in Ceremony is the developer's choice instead: run it only when
  they picked that, and only as the stage reference shows it.
- **External confirmation** — a fact only the developer can attest to: the MR was
  approved, a manual check passed, the UI looks right. Never infer it or
  self-certify it. A WAF pass or a clean review is evidence to report, not a
  substitute.

Ask once, run `wait start --reason approval --detail "<what>"`, then stop and wait.
Silence, a later unrelated message or an automated notification is never an
answer. Anything that can wait goes into the phase sign-off instead.

## What the summary contains

Short, scannable, honest. Lead with what the developer must decide.

- What was produced in this phase, in a few lines.
- What was checked, by whom (self-run, satellite reviewer, developer), with the
  real result.
- What was auto-approved along the way and why it qualified (one line each).
- Any open finding carried in from an intelligent checkpoint (WAF P1, review
  correction, OQ), named explicitly, with the decision it needs.
- Anything you could not verify and need the developer to check, as a precise
  action.
- The proposed commits, from the stage's Commit step: the branch and, per commit,
  its exact message and files. Include the report files the Report step updates.
- The question, asked once through `{{provider:skills_root}}/design/runtime/interaction.md` with two
  choices: **Yes, commit it** or **No, I'll explain what to change**. When that file
  says to ask in conversation, ask the same there. A stage with no commit offers
  **Yes, continue** instead.
