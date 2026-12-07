# Do → Verify → Report → Commit

Do the in-scope work, verify it, update `2-report.md` with what actually happened,
and only then make a commit. Never the other way round: the report is the
recovery point, a commit is not.

Inside a phase (an Implement step, a review fix) this means: update the step's
Progress row and note as soon as it is verified. At the end of the phase, the phase
sign-off proposes the commits. After a yes, the stage's Report step finalises
`2-report.md` and its Commit step makes the commits.

## Commit on sign-off

The phase sign-off (`patterns/phase-sign-off.md`) carries the commit proposal.
There is no separate commit stop.

1. Before the sign-off, check the current branch and `git status`. List the branch
   and the commits. Each has its exact Conventional Commit message and its exact
   file list, including the report files. Choose the number of commits from the
   work: one per step or logical block.
2. Ask with two choices: **Yes, commit it** or **No, I'll explain what to change**.
3. On yes, record the sign-off, run the Report step, then make the commits in order.
   For each, stage only its listed paths (`git add -- <paths>`) and commit with its
   message. Never use `git add -A`, `git add .` or `git commit -a`. Check `git log`
   and `git status`: each commit exists with its message and files, and the
   worktree holds nothing from this phase. Report the hashes and continue.
4. On no, the developer says what is wrong. Rework, then present the sign-off again
   with the updated commit list.

Stop and ask again before committing when anything differs from what was approved:
the branch, a file outside the list, a changed message, a pre-commit hook that
modified or rejected files. Never amend, rebase, reset or push. `git push` stays a
guarded command.

If the developer says they will run the commits, wait for their reply, then check
`git log` and `git status` the same way. Do not claim a commit happened until you
see it in Git.

A failed required check blocks completion of the step. Pause for a check you
cannot run (no access, guarded command), not for each local fix.
