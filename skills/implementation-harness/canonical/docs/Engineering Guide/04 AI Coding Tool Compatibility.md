# AI Coding Tool Compatibility

The bootstrap package installs a project-specific harness for one or more of Claude, Codex, Copilot and pi.
Its canonical manifest maps the same source skills and role definitions to native files.
Installed files are editable project artifacts; harvest/apply reconciles later changes.
There is no intermediate project `.harness/skills` source or continuous generator.

| Artifact     | Claude                         | Codex                            | Copilot                         | pi                              |
| ------------ | ------------------------------ | -------------------------------- | ------------------------------- | ------------------------------- |
| Instructions | CLAUDE.md                      | AGENTS.md                        | .github/copilot-instructions.md | AGENTS.md (shared with Codex)   |
| Skills       | .claude/skills/<name>/SKILL.md | .agents/skills/<name>/SKILL.md   | .github/skills/<name>/SKILL.md  | .pi/skills/<name>/SKILL.md      |
| Agents       | .claude/agents/<name>.md       | .codex/agents/<name>.toml        | .github/agents/<name>.agent.md  | .pi/agents/<name>.md            |
| Settings     | .claude/settings.json          | .codex/config.toml               | .github/copilot/settings.json   | .pi/settings.json               |
| MCP          | .mcp.json                      | MCP tables in .codex/config.toml | .mcp.json                       | .pi/mcp.json                    |
| Invocation   | /implementation-harness …      | $implementation-harness …        | /implementation-harness …       | /skill:implementation-harness … |

Shared documentation is written once for every selected provider. Where a doc shows a
command, it uses the host's skill-invocation prefix: `/` in Claude and Copilot, `$` in Codex,
`/skill:` in pi. Where it needs the root instruction file, it names the one this install
produced. Skill
companions (patterns, references, runtime procedures) are always referenced by their
path _inside_ the installed skill bundle, so the table above is the only place a
provider-specific root path appears.

Multi-provider installs derive shared project facts once and render provider-specific paths
and invocation syntax. Native agent models and permissions are not interchangeable.
Role instructions do not create enforced tool allowlists. Existing provider configuration
is reconciled rather than overwritten, and local credentials remain local. Claude and
Copilot share one MCP file: reconcile changes once and verify both installed consumers.
Copilot tool lists and instruction-inheritance flags depend on host capabilities;
verify the actual delegated context and tool scope rather than relying on file syntax.

## Workflow contract and runtime procedures

Skills carry selected runtime procedures for planning, tracking, interaction, delegation,
context recovery, browser inspection, and credential setup. The procedures inspect actual
session capabilities; installing a skill does not enable every native feature.

- Tasks: workflow reports own durable progress; native tracking mirrors them when available.
- Planning: explicit proposal and persisted-plan sign-offs survive either native Plan mode
  or the documented planning-only fallback. Respect host write restrictions.
- Delegation: preserve role scope and independent review. Each brief names the directories to search
  and the files to read first. It passes on what earlier workers found. Each worker returns the
  files it mapped and the traps it hit. If nested delegation is unavailable, the orchestrator
  dispatches the reviewer. With no delegation tool at all (pi without a subagent extension),
  the review check is recorded `pending` for the human gate. Self-review is never labelled
  independent review.
- Context: persist a checkpoint and re-read artifacts on resume. Compaction is optional.
- Browser: check navigation, console, network and DOM capabilities separately. Record missing
  verification rather than claiming a screenshot proves an unavailable check.

Bootstrap installation state lives in the project's `.harness/state/launch/`.
Story/design reports remain the cross-provider workflow state. Package updates preserve local
launch state, which is excluded from release archives. Other coding tools require a separately
implemented and verified adapter; this package does not claim support for them.

## Pi

Pi support is tested on pi 1.8.0 and re-checked on each pi minor release.

| Topic             | Rule                                                                                                                                                                                                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trust             | Pi loads everything under `.pi/` and `.agents/skills` only in a trusted project. Trust it through the prompt or `/trust`, then run `/reload`. `AGENTS.md` loads without trust.                                                                                       |
| Shared AGENTS.md  | With Codex also installed, `AGENTS.md` is shared. Each host keeps its own invocation form, skills path and agents path, and its own docs-writer row: `@docs-writer (Codex)` and `@docs-writer (pi)`. A later launch of one host keeps the file shared.               |
| Duplicate skills  | Pi also reads `.agents/skills`. For a skill name in both folders, pi warns and uses the `.pi/skills` copy. Launch never edits the `skills` list. To silence the warning, add `!**/.agents/skills/<name>/**` to the project's `.pi/settings.json` or use `pi config`. |
| Agent tools       | Tools map Read→`read`, Edit→`edit`, Write→`write`, Glob→`find`, Grep→`grep`, Bash→`bash`. Launch drops any other tool and lists it in the launch report and as `dropped_tools` in the receipt. An agent that declares tools but none map makes launch fail.          |
| Tool scope        | Enforcement is partial. A subagent extension enforces built-in tool lists for delegated roles. MCP tools and bash sub-commands, such as `gh issue` only, stay instruction-only. Pi ignores skill `allowed-tools`.                                                    |
| Extensions        | The harness ships no pi extensions. Its procedures detect a subagent, todo, question or plan-mode tool and fall back when one is missing. Extensions are optional, user-installed and not verified by the harness.                                                   |
| Credentials       | Model credentials live only in `~/.pi/agent/auth.json` (`pi auth login <provider>`) or in provider environment variables. `.pi/mcp.json` holds `${VAR}` references only.                                                                                             |
| Package not found | For a package in a folder pi never scans (`.github/skills/`, a ZIP outside the skill folders), start with `pi --skill <path-to-package> "/skill:implementation-harness launch"`.                                                                                     |
