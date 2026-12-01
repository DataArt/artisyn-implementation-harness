# Intelligent approval

Use this at a step that names itself an **intelligent-approval checkpoint**.
There, whether human review is needed depends on what the generated content
turned out to be, not on the step itself.

At such a checkpoint, before presenting anything to the developer:

1. State the checkpoint's auto-approval conditions — what has to be true for it to
   be safe to skip human review — before looking at the actual content. Do not
   loosen the conditions after seeing whether the change happens to look trivial.
2. Evaluate the actual content strictly against those conditions.
3. **All conditions met → auto-approve.** Do not ask. Record, in the artifact the
   checkpoint's own instructions name — never a side channel — what was checked
   and why it qualified, in one or two lines. Continue without stopping.
4. **Any condition fails, or is uncertain → escalate.** Fall back to a mid-phase stop (`patterns/phase-sign-off.md`):
   present the content and stop and wait. Default to escalating on any doubt — an unnecessary question costs a
   reply; a wrongly-skipped one costs an unreviewed decision reaching the
   developer as a fait accompli.

A skip is never silent. If the developer cannot find, after the fact, exactly what
was auto-approved and why, this pattern is being used to hide work rather than to
save the developer's attention — that is a misuse of the checkpoint it was applied
to, not a valid use of this pattern.

## Self-run checks

Running an available, non-guarded check yourself (build, typecheck, test, curl)
is routine work. Do it, record it with the metrics wrapper, and report the real
result with `--source self`.

A self-run check **is** enough to pass a checkpoint when the plan's verification
item is something a command can answer and the command passed. It is **not**
enough for things only a human can see or decide: UI/UX appearance, behaviour on
the developer's machine when it plausibly differs from yours, a guarded command,
or a divergence from the plan. Those stop and ask.

A worker's own report, or a satellite reviewer's `go`, is input to your decision,
never the decision. Verify the claimed change actually landed (`git status`,
`git diff`, real output) before you treat it as done.
