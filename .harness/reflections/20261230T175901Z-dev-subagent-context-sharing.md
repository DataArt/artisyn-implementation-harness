---
status: pending-triage
timestamp: 2026-12-30T17:59:01Z
ticket: GH-69
---

# Dev: share context with subagents through files and warm workers

## Observation

During the GH-69 `/dev` run, the developer asked whether the orchestrator can free up
context during one run without `/clear` or `/compact`. It cannot. Nothing removes earlier
tool results from the main context during a run. The only lever is to keep bulky work out of
the main context in the first place.

The developer then asked: "mb we can cache and share more effectively context with
subagents?" The chat produced four ideas. They are ideas only, nothing has been tried yet:

1. **Context pack.** At the end of Plan, the orchestrator writes one file, for example
   `impl/context-pack.md`, with the file map per layer, the conventions and constraints that
   apply, the Plan decisions and their reasons, and the verification commands. Every worker
   brief says "read the pack first". Workers add what they learn, such as traps or extra
   files they had to read, to `impl/notes/<layer>.md`, and the next worker reads it.
2. **Warm workers per layer.** Keep one agent per layer for the stage and give it later
   steps with SendMessage, so it does not repeat earlier exploration. Use fresh workers for
   parallel steps. The cost is that the warm worker's own context grows.
3. **Caching.** Put stable layer knowledge in the agent `.md` files. They form a shared
   cached prefix, so the brief does not repeat it for every worker. A `fork` inherits and
   reuses the orchestrator's cache but copies its bloat too, so use it only early in a run.
4. **Return contract.** Each worker sends back a short, fixed report (status, files changed,
   evidence, open issues). The details go to `2-report.md` or the layer notes file.

## Current state (checked 2026-12-30)

- `.claude/skills/dev/runtime/delegation.md` already says: pass on what earlier workers
  found (files mapped, traps hit) and ask each worker to return them. This relay goes through
  the orchestrator's briefs, so the orchestrator holds all of it in its own context. No file
  carries it.
- `.claude/skills/dev/references/04-implement.md` "Steps in parallel" (item 2) sets the brief
  rule for parallel workers: which files the worker may edit. No shared context file is named.
- No `/dev` file mentions SendMessage reuse of a worker, `fork`, or a context pack.

## Impact

- The orchestrator's context grows with every brief and every returned report. This is the
  friction the developer raised.
- Each new worker starts cold and explores the same files again. That costs time and tokens.

## Evidence

- Developer messages in the GH-69 session, quoted above
- The files listed under Current state

## Suggested direction (uncertain, for triage)

- Touch points if adopted: `03-plan.md` (write the pack), `04-implement.md` (briefs, warm
  worker reuse, return contract), `runtime/delegation.md` (pack and notes files take over the
  relay of mapped files and traps).
- The developer: "those file can be ignored as we dont need to share them btw team". The
  context pack and the layer notes files are run-local working files, not team records. They
  should be git-ignored and never committed. Today neither path is ignored: `git check-ignore`
  matches nothing for `impl/context-pack.md` or `impl/notes/`. Because they are not shared, a
  new session cannot count on them being there. The durable record stays in `1-plan.md` and
  `2-report.md`.
- Open questions: whether the pack belongs in the canonical harness or only this project;
  how the pack stays current when a plan addendum changes scope; whether Test and Document
  workers use the same pack; limits on how long a warm worker is kept.
- Related: `20261230T165000Z-dev-implement-orchestrator-only.md` (main thread orchestrates
  only). The two could be triaged together.
