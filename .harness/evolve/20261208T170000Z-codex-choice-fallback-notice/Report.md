# Evolve candidate — Codex choice fallback notice

## Identity

- Candidate: `20261208T170000Z-codex-choice-fallback-notice`
- Requested outcome: the Codex adaptor stops telling the agent to use `request_user_input` for sign-offs where Codex's own instructions forbid it. In that case the agent says why once and lists the exact choices in conversation, instead of silently dropping them.
- Scope (revised in Validate, 2026-12-08): canonical `adaptors/codex/interaction.md`; the prose-fallback lines in dev/design `TEMPLATE.md` (dev 4.2.0→4.2.1, design 7.3.1→7.3.2) and `patterns/phase-sign-off.md`; the Lifecycles guides 01/02 (canonical and this repo); the AC-10 spec pin. Installed as identical copies in `.agents/skills/*/runtime/interaction.md` (six skills, including dev and design).
- Non-goals: no change to the Claude, Copilot or pi adaptors (no evidence of the gap there). No change to the fresh-approval rule: `skills/dev/patterns/do-report-commit.md:30` already says to ask again when anything differs from what was approved. No IntelliJ configuration change; whether IntelliJ can render choices for required approvals stays unverified.
- Source reflection: `.harness/reflections/triaged/20261208T163156Z-dev-signoff-selectable-choices.md` (DEV-20261208-0001).
- Root cause (found 2026-12-08 in the session transcript `~/.codex/sessions/2026/12/08/rollout-2026-12-08T15-11-15-…jsonl`): Codex's Default-mode `<collaboration_mode>` developer instructions say, word for word: "Use the `request_user_input` tool only for optional questions where the answer would materially improve the quality of the work." "If `request_user_input` returns no answers, continue with best judgment instead of asking again or treating the turn as blocked." "Never use the `request_user_input` tool for permission requests or permission-related escalations." These outrank AGENTS.md and skills, so they collide with the adaptor's "ask sign-offs with `request_user_input`" and its "a closed question has no answer; ask again". No harness file requires a typed "yes"; a repo-wide search found none.
- Later sessions on 2026-12-08 (16:48 onward) also saw the host remove the tool mid-session: "The following tools are no longer available … functions.request_user_input_async".
- Evidence: the IntelliJ Codex session exposed `request_user_input` for optional questions only, although `.codex/config.toml` sets `default_mode_request_user_input = true`. The adaptor's fallback covers only "the tool is not exposed". The agent used chat, first without the choices, then as a numbered list, with no reason given. The developer asked several times which tool to enable.

## Action

**Update** the existing owner, the Codex interaction adaptor (from candidate `20261202T001000Z-claude-native-choices`). Callers: every skill that asks through `runtime/interaction.md`, mainly the dev and design `patterns/phase-sign-off.md`.

## Acceptance criteria

1. The adaptor states that the config flag makes the tool available but that Codex Default-mode instructions limit it to optional, non-permission questions and outrank the adaptor; every required question (sign-offs, mid-phase stops, entry/resume and version checks) therefore goes to conversation there.
   1a. dev/design `TEMPLATE.md`, both `phase-sign-off.md` and the Lifecycles guides allow prose when the adaptor says so, not only when no tool is exposed.
2. The agent gives the reason once per session, with one sentence per case (host restriction, or tool not available).
3. The agent then lists the same choices word for word as a numbered list and waits; the number or the choice's words is the answer. The tool is used for a sign-off only where the host allows it.
4. Existing rules stay: free text or "no" is changes requested; a closed question has no answer.
5. All six `.agents/skills/*/runtime/interaction.md` copies match canonical after Adopt.

## File mapping

| Destination                                                                                        | Patch                                                                                                              | Baseline hash                                                      | Patch hash                                                         | Operation |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `apps/implementation-harness-e2e/src/tests/unit/nfr-concerns.spec.ts`                              | `candidate/apps/implementation-harness-e2e/src/tests/unit/nfr-concerns.spec.ts.patch`                              | `1c303548d3a4aa3725f938c3c168bfc7e1bfdfe234b947b71e6352177bc3d7a4` | `f77eb646df45f7c2f7b306a625d422eda593e9467f9f60acab8de513d4027c2c` | update    |
| `docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md`                                            | `candidate/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md.patch`                                            | `2c408eb95a4389cc38f86316d58d0bf6fe8cbc9420bc6fb7572a7c71a8e5a9a7` | `f86a086da4165a2c369ae53297baf70b6237877db903730b2bffe8365f795802` | update    |
| `docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md`                                         | `candidate/docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md.patch`                                         | `badbf682d26811f79fa261ee70ca3deb81ee27b06ab5d17ba6feb08842a6aed5` | `d12bd97883007387a67b5d4e604f7ea52c61693381c6efdb0f687c3db285911e` | update    |
| `skills/implementation-harness/canonical/adaptors/codex/interaction.md`                            | `candidate/skills/implementation-harness/canonical/adaptors/codex/interaction.md.patch`                            | `bb71fd240a4b348459bce5c571c287339f0be298dd6d0fca62dfbb91036eeaaf` | `4b8b1da078943e7c89e0b314fb3d3fb017f0e60bde364797faafdb2f28dc9782` | update    |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md`    | `candidate/skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md.patch`    | `e91ef007323da5a9535003557d5fb096c2608bf4ed6fc67db286645388695252` | `e4011215208c68d3b4385ceddc3cbc8146e28cc1e5143ee8390076d448b24c30` | update    |
| `skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md` | `candidate/skills/implementation-harness/canonical/docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md.patch` | `059e0466b3dd3061b09f3bdc26c9c2e4b30f756b566b82bf346284a1d553e5f6` | `9f10aa2bd2a7d8f70c50ca4ff07515bd65899c30fadcc6ca0518a9690a07fb17` | update    |
| `skills/implementation-harness/canonical/skills/design/TEMPLATE.md`                                | `candidate/skills/implementation-harness/canonical/skills/design/TEMPLATE.md.patch`                                | `cc460664aac57dc4072d779c9dc232bcf8632a6ae29745b5ab6719c6ce7aa191` | `9b3937d28dc7c902c01c99bb12a94bc5a6b372100c0c3b0424d50c44bf8be826` | update    |
| `skills/implementation-harness/canonical/skills/design/patterns/phase-sign-off.md`                 | `candidate/skills/implementation-harness/canonical/skills/design/patterns/phase-sign-off.md.patch`                 | `a51511f307f21712bb200f635671f83e419f9edd2474b961e84f0cdcb809f123` | `d200321c603739f875b71d5f1317c27c2e5cfb0d1fc7c7547d9dc684b5b09929` | update    |
| `skills/implementation-harness/canonical/skills/dev/TEMPLATE.md`                                   | `candidate/skills/implementation-harness/canonical/skills/dev/TEMPLATE.md.patch`                                   | `1057ffa2b603936e12172ff53fae61204752cd9c1098563ac66197c9ea40c031` | `2a0113bac031763463d35d66e36fedf704b05e39da40d5120809b825bf686026` | update    |
| `skills/implementation-harness/canonical/skills/dev/patterns/phase-sign-off.md`                    | `candidate/skills/implementation-harness/canonical/skills/dev/patterns/phase-sign-off.md.patch`                    | `fe36f6de7f8e3efb105260fbd1346c2f7c9c45773f584841939f6c0bf1711b5c` | `c4a217e7830cbf6aca9cb96ef4926da4eb396066282f4416bc5d5f2c25939368` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Adopt then copies the canonical file to the six `.agents/skills/*/runtime/interaction.md` copies (they currently share the baseline hash). Removals: none. Rollback: the same stream into `git apply -R`, then copy again. Prerequisites: `20261208T175100Z-design-completion-commit-wording` first (both change design `TEMPLATE.md` and the AC-10 spec pin). Baselines for those two files are the B-applied versions; the table shows HEAD hashes. Verified: this stream does not apply without B.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                     |
| -------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | Source reflection above                                                                                                                                                                                                                                                                                                                                                                               |
| Triage   | completed | This report and 1 patch; `git apply --check` passes. Revised 2026-12-08 after the host-instruction collision was found (developer chose "Name the collision"). Tracker: Claude native tasks, run ID `EVO-20261208`                                                                                                                                                                                    |
| Validate | completed | `Validation.md` revision 3, 2026-12-08: **Pass** (round 1 failed on M2, M3, L1; revised; N1–N3 folded in and rechecked: lint unchanged, suite 525/525, no "Type **yes**" left)                                                                                                                                                                                                                        |
| Adopt    | completed | 2026-12-08: applied after the design candidate; destinations equal the validated patches. 6 `.agents/skills/*/runtime/interaction.md` copies replaced with the new adaptor (all matched the old baseline); installed dev/design `SKILL.md` and `phase-sign-off.md` updated in `.claude`, `.agents`, `.pi` (0 misses). Repo Lifecycles 01/02 reindexed (`errors: []`). Unit suite 525/525. Uncommitted |

Current stage: closed. Next action: none (release via the harness branch and PR).

## Unresolved decisions

1. Live behaviour in IntelliJ Codex (Dev and Design sign-offs) can only be checked by the developer in a real session; see Validation scenarios 4–6.

## Candidate acceptance record

Accepted by the developer on 2026-12-08, through the choice bar: "Fold notes, then adopt".
