# Delegation in pi

Installed specialists live in `.pi/agents/<name>.md`. Mentioning a role or writing
`@name` does not prove a subagent was invoked. Do not start a separate pi process
to simulate an unavailable delegation tool.

Detect: inspect the tools this session exposes. Pi has no built-in subagent tool;
an extension may add one.

Native: when a subagent tool is exposed, spawn the role from `.pi/agents/<role>.md`.
Pass `agentScope: "both"` when the tool supports it, so project agents are found.
Check that the child is trusted: a saved `/trust` decision, or `--approve` that the
developer or the live smoke gave. Never add `--approve` to a child process yourself.
The subagent extension may ask to confirm project agents. Never answer or
auto-confirm that project-agent prompt. The developer's answer to that prompt never
counts as approval for a lifecycle gate. Tool availability does not grant
execution approval or filesystem scope.

Each brief names the directories the worker may search and the files it reads
first. Never send a worker to search from the repository root unless the brief says
why. Pass on what earlier workers in this run found: the files they mapped and the
traps they hit. Ask each worker to return the files it mapped and any traps it hit,
so the next brief can pass them on. The orchestrator owns shared reports and
verifies returned files.

Fallback: when no subagent tool is exposed, or the child cannot see project skills,
record the fallback reason in the report. For docs-writer authoring only, apply the
installed role inline and record it. For other roles, the orchestrator does the
work and records that it did. This is not independent review.
