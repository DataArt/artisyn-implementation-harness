# Draft — internal Triage procedure

Invoked by Triage, not exposed as {{provider:invoke:evolve}} draft.
Read [the improvement interface](../interfaces/improvement.md) and the scoped report.
Legacy {{provider:skills_root}}/drafts/{name}.md candidates may be imported without deleting
the original; record its source and do not activate it while importing.

Read the affected owner, its callers, the applicable authoring/documentation guidance,
and any provider-specific format already used by this project. Prepare the smallest
change satisfying the acceptance criteria. Make it in a scratch Git worktree, never
in the active files. Apply prerequisite candidate patches there first, in order.
Save one patch per changed file under candidate/, at its destination path plus
`.patch` (`git diff -- <path>`), then remove the worktree. Check `git apply --check` against the active tree, after any
prerequisites. New skills
use {name}/SKILL.md with name and description frontmatter; agents use the configured
agent format. Preserve companion paths and load substantial references progressively.
Use scripts for repeatable mechanical work when justified, not for open-ended judgment.

Record destination paths, baseline hashes (or absence), explicit removals, the
patch hashes and any prerequisite candidates in Report.md. Preserve the existing active version until Adopt.
Define representative positive, negative-trigger and regression scenarios using
[the validation interface](../interfaces/validation.md). Show the candidate and
its scope for review: show the patches. Draft completion requires patches that apply and criteria.
