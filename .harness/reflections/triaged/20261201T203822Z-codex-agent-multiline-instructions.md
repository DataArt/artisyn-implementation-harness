---
status: triaged
triaged: 2026-12-01T23:10:00Z
candidate: .harness/evolve/20261201T230600Z-codex-multiline-developer-instructions/
timestamp: 2026-12-01T20:38:22Z
ticket: GH-43
---

## Observation

During GH-43 patch application, the developer asked to use multiline TOML notation for Codex agents' `developer_instructions`. The installed docs-writer agent stores 46 lines of instructions on one 3,936-character TOML line. An edit within the prompt replaces that whole line in a Git diff, making it harder to review.

## Evidence

- [Installed Codex docs-writer](../../.codex/agents/docs-writer.toml) shows the single-line representation.
- [Codex agent renderer](../../skills/implementation-harness/scripts/lib/agent-format.mjs) serializes the prompt through the standard TOML string formatter.

## Suggested direction

Render `developer_instructions` as a TOML multiline string. Verify that parsing returns the same prompt, including newlines, quotes, and backslashes.
