# Adopt

## Responsibility and completion

Publish the accepted, validated candidate into the local harness and integrate its
callers, discovery entries and documentation. Completion requires verified installed
content and integration evidence. Failed integration stays
incomplete with recovery details; it must not be reported as an adopted improvement.

## Procedure

Read the candidate report and validation evidence. Require a passing verdict for the
current patch hashes, adopted prerequisites, matching destination baselines, a passing
`git apply --check`, and acceptance of the concrete change (reuse existing
authorization). If the active owner has changed,
reconcile in Draft and revalidate; do not overwrite concurrent changes.

Apply the patches as one stream with `git apply` (see the improvement interface).
They carry the additions, updates and explicit retirements.
Install slash-command skills as {name}/SKILL.md and copy their selected companions.
Update relevant callers, discovery tables in the provider-selected root instruction
file, and lifecycle documentation. Retire replaced entry points only after checking
callers; preserve unrelated files and the candidate evidence for rollback.

Verify that `git diff` of the destinations matches the validated patches, local references resolve,
and affected callers reach the new entry point. Record results before marking Adopt
complete. If integration fails, record the partial state and reverse the patches with
`git apply -R` where safe; do not report success or erase concurrent edits.

Record verified adoption in the candidate report and close the lifecycle.
