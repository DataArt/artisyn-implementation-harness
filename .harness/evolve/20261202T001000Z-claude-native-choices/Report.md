# Evolve candidate — Native choices for sign-offs (Claude, Codex, Copilot)

## Identity

- Candidate: `20261202T001000Z-claude-native-choices`
- Requested outcome: a phase sign-off's fixed choices appear as native selectable options: `AskUserQuestion` in Claude Code, `request_user_input` in Codex, `ask_user` in Copilot CLI. Each falls back to conversation, and none ever approves silently.
- Scope: canonical `adaptors/claude/interaction.md`, `adaptors/codex/interaction.md` and `adaptors/copilot/interaction.md` (new Choices sections); canonical `settings.json` (`codex.features.default_mode_request_user_input = true`, rendered into `.codex/config.toml`). Installed as identical copies in `.claude/skills/*/runtime/interaction.md` and `.agents/skills/*/runtime/interaction.md` (six skills each), plus this repo's `.codex/config.toml`. This repo has no Copilot lifecycle install, so the Copilot adaptor is canonical only here.
- Non-goals: no Claude settings entry (not needed, see Evidence). No Copilot settings entry: `ask_user` is on by default, and repo-level Copilot settings cannot set `askUser`. The e2e Codex runner (`run-codex-skill.ts`) does not get the flag.
- Source reflections: none. Concrete request from the developer on 2026-12-02: "lets create another candidate for native choise... probably it should be allowed in settings.json".
- Evidence (official Claude Code docs, gathered by the Claude Code guide agent):
  - `AskUserQuestion` is "Permission required: No"; no permission mode auto-approves it; an allow rule has no documented effect. https://code.claude.com/docs/en/tools-reference, https://code.claude.com/docs/en/permission-modes
  - It is denied in `dontAsk` mode even if allowed, removed from every subagent, and removed under `claude -p --permission-prompts none`. https://code.claude.com/docs/en/permissions, https://code.claude.com/docs/en/sub-agents, https://code.claude.com/docs/en/headless
  - The user setting `askUserQuestionTimeout` closes an unanswered question and Claude "proceeds on its own judgment". For a sign-off this would be a silent approval. https://code.claude.com/docs/en/tools-reference
  - Shape: 1–4 questions, 2–4 options, header max 12 characters; the CLI adds an Other row. https://code.claude.com/docs/en/agent-sdk/user-input
  - Copilot: the developer confirmed on 2026-12-02 that `ask_user` is Copilot CLI's equivalent. It is on by default; `--no-ask-user` or `askUser: false` turns it off; the repo-level settings renderer's key list has no `askUser`. https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference
  - Codex: the developer confirmed on 2026-12-02 that `request_user_input` is Codex's native equivalent of `AskUserQuestion`, presenting selectable options, enabled outside plan mode by `[features] default_mode_request_user_input = true` in `.codex/config.toml`. A third-party article says the same: https://daily.dev/posts/how-to-make-your-skill-md-interactive-rvnkjv5ok

## Action

**Update** the Claude and Codex interaction adaptors, and add the Codex feature flag to canonical settings. Claude adaptor: name `AskUserQuestion` for fixed choices, keep the summary in the message, map Other or "no" to changes requested, say no permission rule is needed, fall back to conversation where the tool is unavailable, and treat a timeout as no answer. The Codex adaptor says the same for `request_user_input` and names the config flag; the Copilot adaptor says the same for `ask_user` and names `--no-ask-user` / `askUser: false` as the fallback triggers. Callers: every skill's `runtime/interaction.md` reference, including the phase sign-off adopted in `20261201T230500Z-sign-off-approves-commit`.

## Acceptance criteria

1. The Claude adaptor tells the agent to ask fixed choices with `AskUserQuestion`, with the summary in the message and the shape limits stated.
2. Other or a "no" choice is changes requested; empty text leads to asking what to change.
3. No permission rule is added; the unavailable cases fall back to conversation.
4. A timed-out or closed question is never approval.
5. The Codex adaptor gives the same rules for `request_user_input`; rendered `.codex/config.toml` contains `[features] default_mode_request_user_input = true` and parses.
6. The Copilot adaptor gives the same rules for `ask_user`; Claude and Copilot settings unchanged.
7. All installed `.claude` and `.agents` copies match their canonical adaptor after Adopt; this repo's `.codex/config.toml` gains the `[features]` table and keeps its local sections.

## File mapping

| Destination                                                               | Patch                                                                                     | Baseline hash                                                      | Patch hash                                                         | Operation |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `skills/implementation-harness/canonical/adaptors/claude/interaction.md`  | `candidate/skills/implementation-harness/canonical/adaptors/claude/interaction.md.patch`  | `03a09bc8308f4a370c070b77042f68a6b1ec1d3662f0fcaf24f52752408ee612` | `713f4505fdc0f82c8341628eeb472cc98775382f15c1a5f9fe2311a98f240f46` | update    |
| `skills/implementation-harness/canonical/adaptors/codex/interaction.md`   | `candidate/skills/implementation-harness/canonical/adaptors/codex/interaction.md.patch`   | `03a09bc8308f4a370c070b77042f68a6b1ec1d3662f0fcaf24f52752408ee612` | `f8955b1e6cddfda699eef823706ff9a75119f70781613d1fdc6ded0dad811f93` | update    |
| `skills/implementation-harness/canonical/adaptors/copilot/interaction.md` | `candidate/skills/implementation-harness/canonical/adaptors/copilot/interaction.md.patch` | `7dfdbb52c1d84f62c1722e7232b4c99427f08b2c3991e8f532b2db87ddf086c7` | `767462c3245bfa94366c3d4f673c08365542f86f28e5d2a9679c76342f2c8668` | update    |
| `skills/implementation-harness/canonical/settings.json`                   | `candidate/skills/implementation-harness/canonical/settings.json.patch`                   | `f1ae06a32d9d73132b1798b979e54ce07a11b8863c0e085fc7c7b591f70e0d22` | `d955ffe51b92b9b53b3f9e50338bf26e830ee82231ffd733f8157976fdfd054b` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Adopt also copies each adaptor to its installed copies and inserts the `[features]` table into this repo's `.codex/config.toml` (it has hand-added sections, so it is not re-rendered). Removals: none. Rollback: the same stream into `git apply -R`, then copy again. Prerequisites: none.

## Stage table

| Stage    | Status         | Evidence / reason                                                                                                                                                                                                  |
| -------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Reflect  | not_applicable | Concrete request on 2026-12-02                                                                                                                                                                                     |
| Triage   | completed      | This report and 4 patches; rendered codex config checked with tomllib; `git apply --check` passes; lint adds no hits. Tracker: Claude native tasks, run ID `EVOLVE-20261201`                                       |
| Validate | completed      | `Validation.md`, 2026-12-02: **Pass**, 10 of 10 (unit suite 338/338)                                                                                                                                               |
| Adopt    | completed      | 2026-12-02: baselines matched; 4 canonical files patched; 6 `.claude` and 6 `.agents` adaptor copies updated and identical; repo `.codex/config.toml` gained `[features]` and kept its local sections. Uncommitted |

Current stage: closed. Next action: none.

## Unresolved decisions

1. Unattended Codex runs (agent-e2e) will have the flag on; only the developer-run agent-e2e suite shows how `request_user_input` behaves there.

## Candidate acceptance record

Accepted by the developer on 2026-12-02, their words: "moving next with remove leftovers - validate - adopt - patch".
