# Context and recovery in pi

Persist the current stage, verified outputs, pending decisions and next action in
the durable report before a handoff. On resume, read it and verify the actual files.

Detect: nothing to detect; this procedure always applies.

Native: pi's `/compact` is optional. Compaction is not sign-off or completion.

Fallback: not needed; the report is the checkpoint.

Pi loads one context file per folder: `AGENTS.md` before `CLAUDE.md`. Context files
load without project trust. Everything under `.pi/` and `.agents/skills` loads only
after the project is trusted (`/trust`, then `/reload`). When Codex is also
installed, `AGENTS.md` is shared: keep each host's values on its own row.
