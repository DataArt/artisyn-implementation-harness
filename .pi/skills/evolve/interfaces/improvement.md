# Improvement interface

Store each candidate under .harness/evolve/{timestamp}-{slug}/ with Report.md,
candidate/ and Validation.md. These are working artifacts, not discoverable
active skills. Both providers use this shared artifact root; import legacy provider-local candidates explicitly, preserving originals.

candidate/ holds one patch per affected file, at the destination path plus
`.patch`: the change to `scripts/lib/agent-format.mjs` is
`candidate/scripts/lib/agent-format.mjs.patch`. Each is a unified Git diff with
repository-root paths. A new file patches from /dev/null; a removal patches to
/dev/null. Do not keep full copies of changed files. Legacy candidates that hold
full copies stay readable; derive patches from them before Validate.

Apply the patches as one stream so it is all or nothing:
`find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`.
Separate `git apply` calls are not atomic: earlier files change even when a later
one fails. Check first with `git apply --check` on the same stream.

Report.md owns:

- Identity, requested outcome, scope/non-goals, source reflection paths and evidence.
- Action (update/create/merge/retire), existing owner and affected callers.
- Acceptance criteria and file mapping: destination, patch path, baseline hash (or
  absent), patch hash and operation. List removals explicitly. Rollback is the same
  stream into `git apply -R`.
- Prerequisite candidates, in the order their patches must be applied.
- Stage table: reflect, triage, validate, adopt; each pending, in_progress,
  completed, blocked or not_applicable, with evidence and reasons for bypasses.
- Draft readiness is a Triage outcome, not an executable stage.
- Current stage, next action, unresolved decisions and candidate acceptance record.
- Validation path and verdict; adoption results and integration evidence.

Keep one authoritative state table. Update it on transitions; do not infer completion
from file existence. Split independent changes into separately validated candidates.
