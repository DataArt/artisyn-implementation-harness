---
id: f22a0426
type: Smoke Runbook
title: DESIGN-20261207-0R8A — Pi Live Smoke Runbook
description: Manual steps the developer runs to prove the harness works in pi, with a result table to fill in
tags: [implementation-harness, pi, live smoke, runbook]
generated: { by: process:dev-implement, at: 2026-12-07T15:00:00Z }
updated: { by: process:dev-implement, at: 2026-12-07T15:00:00Z }
---

# DESIGN-20261207-0R8A — Pi Live Smoke Runbook

This is plan Step 8 (AC-17, AD-14). You run it by hand, because it needs your pi login.
Fill in the [results table](#results) as you go. Never paste a credential into this file.

Set two shell variables first. `HARNESS` is this repository; `SMOKE` is a fresh scratch folder outside it.

```bash
export HARNESS=/Users/anton/projects/ADLC/artisyn-harness
export SMOKE=$(mktemp -d)/pi-smoke
```

## 1. Set up pi

```bash
pi --version                     # record the version in row 1
pi auth check --provider <provider>
```

If the check does not print `ready`, log in with `pi auth login <provider>` or export the provider's API key variable.
Credentials stay in `~/.pi/agent/auth.json` or your environment. Nothing goes into the project.

## 2. Install with the install CLI

```bash
mkdir -p "$SMOKE" && cd "$SMOKE" && git init -q
node "$HARNESS/skills/implementation-harness/bin/artisyn-implementation-harness.mjs" init --provider pi
```

Expect `Installed … in .pi/skills/implementation-harness` and `` Next: run `/skill:implementation-harness launch` ``.

## 3. Trust and launch

```bash
cd "$SMOKE" && pi
```

1. Accept the project trust prompt, or run `/trust`, then `/reload`.
2. Run `/skill:implementation-harness launch`.
3. At Q6, select **pi** only. Select the `evolve` skill and at least the `docs-writer` agent. Answer the other questions as briefly as you like.
4. When launch finishes, quit pi and check the files:

```bash
ls .pi/skills/evolve/SKILL.md .pi/agents/ .pi/settings.json .pi/mcp.json .pi/harness-runtime/ AGENTS.md
cat .pi/mcp.json                 # only ${VAR} references, no secrets
```

Note any agent tool the launch report lists as dropped.

## 4. Run a lifecycle

```bash
cd "$SMOKE" && pi
```

Run `/skill:evolve reflect` with a small request, for example "the docs-writer agent should mention the plain-English lint".
Watch for each of these and note what you saw:

- **Context loading:** pi loads `AGENTS.md` and the evolve skill without errors.
- **Delegation or fallback:** with no subagent extension, the report records the fallback reason. It must not claim an independent review.
- **Approval:** evolve stops at a gate and waits for your answer. Answer it yourself.
- **Checks:** at least one check runs and its result is recorded.

## 5. Resume

Quit pi in the middle of the evolve session. Start it again with `pi --continue`, then run `/skill:evolve` again.
Expect it to read its report and continue from the open stage, not start over.

## 6. Skill collisions and `pi --skill`

1. While pi starts in `$SMOKE`, check the startup output. There must be no duplicate-skill or collision warning for `evolve` or `implementation-harness`.
2. In a second scratch project, start launch from a package folder pi never scans:

```bash
export SMOKE2=$(mktemp -d)/pi-skill && mkdir -p "$SMOKE2" && cd "$SMOKE2" && git init -q
pi --skill "$HARNESS/skills/implementation-harness" "/skill:implementation-harness launch"
```

Expect launch to start and ask its first question. You can quit there.

## Results

| #   | Check                                          | Result (pass / fail) | Observation                                                             |
| --- | ---------------------------------------------- | -------------------- | ----------------------------------------------------------------------- |
| 1   | pi version                                     | 1.8.0                | `pi --version` on the developer machine (checked during Implement)      |
| 2   | Install CLI `init --provider pi`               | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 3   | Trust, then launch renders `.pi/*` + AGENTS.md | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 4   | `.pi/mcp.json` has `${VAR}` references only    | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 5   | Context loading in `/skill:evolve`             | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 6   | Delegation or recorded fallback                | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 7   | Approval gate waits for the developer          | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 8   | A check runs and is recorded                   | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 9   | Resume continues the same session              | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 10  | No collision warning on lifecycle skills       | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |
| 11  | `pi --skill <path>` starts launch              | pass                 | Reported by the developer in chat, 2026-12-07: "I ran it all, all pass" |

When every row is filled, tell me in chat. I read this file and record AC-17.
A failed row goes back to its step, or to tech debt if you choose.
Scratch folders under `$SMOKE` and `$SMOKE2` are yours to delete afterwards.
