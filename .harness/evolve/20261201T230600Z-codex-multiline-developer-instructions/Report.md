# Evolve candidate — Codex agents: multiline developer_instructions

## Identity

- Candidate: `20261201T230600Z-codex-multiline-developer-instructions`
- Requested outcome: Codex agent TOML stores `developer_instructions` one prompt line per file line, so a one-line prompt edit is a one-line diff.
- Scope: `skills/implementation-harness/scripts/lib/agent-format.mjs` (`tomlValue`) and its unit test.
- Non-goals: No change to Claude or Copilot formats or prompt content. Single-line strings render as before.
- Source reflections:
  - `.harness/reflections/triaged/20261201T203822Z-codex-agent-multiline-instructions.md`
- Evidence: `.codex/agents/docs-writer.toml` holds 46 prompt lines on one 3,936-character line; the renderer passes every string through `JSON.stringify`. The developer asked for multiline TOML during GH-43.

## Action

**Update** the renderer: strings containing a line feed render as a TOML multi-line basic string, escaping backslashes, control characters other than tab and line feed (CR included), U+2028/U+2029, and any quote that could close the string early. Update the unit assertion that matched the old escaped form.

Canonical files under `skills/implementation-harness/` are the source; installed copies are updated at Adopt.

## Acceptance criteria

1. `developer_instructions` renders as `"""`, newline, prompt lines, `"""`.
2. smol-toml and Python tomllib return the exact original string for quotes, backslashes, tabs, CR, U+2028/U+2029, control characters, a leading newline, a trailing quote and quote runs.
3. Strings without a line feed render byte-identically.
4. `implementation-harness-e2e:unit` passes.

## File mapping

| Destination                                                              | Patch                                                                                    | Baseline hash                                                      | Patch hash                                                         | Operation |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `apps/implementation-harness-e2e/src/tests/unit/provider-launch.spec.ts` | `candidate/apps/implementation-harness-e2e/src/tests/unit/provider-launch.spec.ts.patch` | `adf8e12ba41e30b29729d97a0be68345d871fd98e07b47d8f05d4ad726b5c41a` | `2180f2898a421bdf2d6ab2c864aabb8ee198cbfe9ef8fba90956ed6ec1648ed3` | update    |
| `skills/implementation-harness/scripts/lib/agent-format.mjs`             | `candidate/skills/implementation-harness/scripts/lib/agent-format.mjs.patch`             | `412ef20ee5e4ed34bd6f018e504d932b578d1282b6fea7089b56efac9895fa01` | `8bddca09262fdf35c20a7de03f5d363fa4b09a526d2a1e86d18b1f2e1351966a` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Removals: none. Rollback: the same stream into `git apply -R`. Prerequisites: None.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                          |
| -------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | Source reflections above                                                                                                                                                                                                                                   |
| Triage   | completed | This report and per-file patches; stream `git apply --check` passes; lint adds no hits over baseline. Triage · 2026-12-01 (re-run after adopting `20261201T232000Z-evolve-patch-only-candidates`) · tracker: Claude native tasks, run ID `EVOLVE-20261201` |
| Validate | completed | `Validation.md`, 2026-12-02: **Pass**, 5 of 5 (unit suite 338/338)                                                                                                                                                                                         |
| Adopt    | completed | 2026-12-02: baselines matched; renderer and test updated. Installed `.codex/agents/*.toml` change on the next `patch apply` (accepted). Uncommitted                                                                                                        |

Current stage: closed. Next action: none.

## Unresolved decisions

1. Accepted by the developer on 2026-12-01 ("sound ok"): the next `patch apply` rewrites every installed `.codex/agents/*.toml` once.

## Candidate acceptance record

Accepted by the developer on 2026-12-02, their words: "ok, lets validate and adopt in order".
