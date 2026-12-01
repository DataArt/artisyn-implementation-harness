# Do → Report → Commit

Applies at the end of every design stage, after `patterns/phase-sign-off.md`'s
sign-off is approved. Report and Commit are routine — no extra stop. The phase sign-off already
proposed the commit, and the developer approved it.

## Steps

1. **Do** — the sign-off is already approved; the artifact is final.
2. **Report** — update `design/Report.md`: Phase tracker (current phase `✅`,
   next phase `🔄`), append an Efforts row (date, phase, one-line note). Then
   metrics `report`.
3. **Commit** — make the commit the sign-off approved, following the dev skill
   (`{{provider:skills_root}}/dev/patterns/do-report-commit.md`, Commit on sign-off).
   Verify it in Git. Only then `stage complete`.

After the commit is verified, announce the outcome and continue straight into
the next phase — no separate "ready to continue?" question.

## Invariant

`design/Report.md` must reflect the completed phase before any commit is made. It is the recovery point — the next session reads it to know where
to resume.
