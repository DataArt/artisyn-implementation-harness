---
status: triaged
candidate: .harness/evolve/20261230T133000Z-dev-step-map-parallel-implement/Report.md
timestamp: 2026-12-30T00:32:43Z
ticket: DEV-20261229-JM01
---

# Plan draws a step dependency map so independent steps can be implemented in parallel

## Observation

The developer suggests that the Plan stage draws a diagram of the implementation steps and their dependencies, and that Implement then runs steps in parallel when a step does not depend on the one before it (developer, 2026-12-30, `/evolve reflect`).

## Evidence

- `.claude/skills/dev/references/03-plan.md` already asks each step to say when it depends on a previous step ("If a step depends on a previous step, say so explicitly"), but it asks for a diagram only of the target state, not of the steps.
- `.claude/skills/dev/references/04-implement.md` says Implement "executes the approved `1-plan.md` one step at a time" (Step 3, "Execute one step at a time").
- In DEV-20261229-JM01 the plan listed dependencies in prose ("Depends on Steps 2 and 3", "Depends on Step 5"). Several steps were independent of each other: Step 6 (Concepts hub) and Step 7 (Blog) both depended only on Step 5, and Steps 11 to 13 (three concept pages) depended only on Step 10. They still ran one after another, each through one `@web-explorer` worker. In practice the three concept pages were written by the worker in one turn and verified together, which the step-by-step metrics then had to record as one run (see the Step 11 to 13 notes in that ticket's report).
- Observed friction against parallel work in the same ticket: steps that touched the same files (`src/routes.ts`, `src/paths.ts`, `e2e/*`) had to wait for each other; a fix queued for Step 5 waited until Step 7's worker finished because both edited `routes.ts` and `post-export.mjs`. The metrics recorder allows only one active step at a time ("Complete the active step first").

## Impact

Reported by the developer: faster implementation when steps are independent. Not measured. Uncertain: how much parallelism is real once shared files (route registry, test lists) are taken into account.

## Suggested direction (developer's words, not yet triaged)

Plan adds an implementation map, a Mermaid diagram of steps as nodes and dependencies as edges, so parallel branches are visible at sign-off. Implement runs steps on independent branches in parallel. Open questions for triage: how to detect file overlap between "independent" steps (for example by listing touched files per step), whether parallel workers need separate worktrees, and how `timing.mjs` records more than one active step.
