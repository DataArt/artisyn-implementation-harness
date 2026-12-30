---
status: pending-triage
timestamp: 2026-12-30T16:50:00Z
ticket: GH-69
---

# Dev Implement: the main thread should orchestrate only

## Observation

During `/dev GH-69` Implement, the orchestrator implemented Step 10 (diagram-text check
script), Step 2 (Lighthouse gate) and Step 16 (heading order) itself in the main thread, while
layer subagents ran other steps in parallel. It also patched worker output inline: it
restored a `SkipLink.tsx` fallback that the Step 3 worker removed, and pinned heading CSS in
Step 16.

The developer: "have you tried to parallelise step in main thread? if yes, then reflect that
main thread should orchestrate only... steps needs to be processed with subagents (layer,
well instructed)".

`references/04-implement.md` Step 3 currently permits this: "If no specialist owns the scope,
implement inline."

## Impact

- Inline step work fills the orchestrator's context with implementation detail.
- An inline step gets no independent pair of eyes. The same actor writes and verifies it.
- Running inline work next to parallel workers blurs which actor owns which files.

## Evidence

- `docs/Stories/[GH-69] Web Explorer Accessibility Debt/impl/2-report.md`, Implementation Notes for Steps 2, 3, 10 and 16
- Developer message in the GH-69 session, quoted above

## Suggested direction (uncertain, for triage)

- In `04-implement.md` Step 3, replace "implement inline" with: delegate to a general-purpose
  worker with a tight brief (files it may edit, files to read first, evidence to return) when
  no specialist owns the scope.
- A worker's out-of-scope change goes back to that worker to fix; the orchestrator only
  verifies and records.
- Keep orchestrator-run commands to verification and recording.
