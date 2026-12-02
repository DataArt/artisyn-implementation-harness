# Validation plan — Codex agents: multiline developer_instructions

Candidate: `20261201T230600Z-codex-multiline-developer-instructions`. Patch hashes: see `Report.md`. Status: **executed 2026-12-02** in a scratch worktree of HEAD with the patch applied.

## Scenario table

| #   | Category   | Input / context                                        | Expected behavior                              | Method                                                     | Actual outcome                                                                                                                 | Evidence                                      | Result |
| --- | ---------- | ------------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ------ |
| 1   | Positive   | Architect fixture with `Project "quoted"\nSecond line` | Multiline string; tomllib returns the original | Unit test                                                  | Architect fixture renders multiline; tomllib returns `Project "quoted"\nSecond line`                                           | unit suite (updated assertion)                | pass   |
| 2   | Positive   | Ten edge-case strings                                  | Both parsers return identical strings          | Executed in Triage against the rebuilt patch: 0 mismatches | 0 mismatches across 10 edge cases with smol-toml; tomllib parse ok                                                             | node + tomllib (Triage, rebuilt patch)        | pass   |
| 3   | Negative   | Single-line values                                     | Byte-identical                                 | Executed in Triage: `single line` unchanged; unit suite    | `single line` byte-identical; all 7 canonical Codex agents parse to identical values old vs new (4 lines -> 32–239 lines each) | render old/new + tomllib                      | pass   |
| 4   | Regression | tomllib parse of every `.codex/*.toml`                 | Passes                                         | Unit suite                                                 | 36 files, 338 tests passed                                                                                                     | vitest unit config, Node 24, scratch worktree | pass   |
| 5   | Structural | Other renderers                                        | Untouched                                      | Patch scope                                                | Only `agent-format.mjs` and its test touched                                                                                   | patch scope                                   | pass   |

## Tool/runtime limitations

Lifecycle behavior by walkthrough; no live `/dev` or `/design` run. Nx needs nvm Node 24 on PATH.

## Verdict

**Pass.** 5 of 5. Next action: Adopt.
