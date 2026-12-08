---
id: d83f6d02
type: Dev Intent
title: GH-31 intent — Detect a newer harness release before dev or design
description: What GH-31 asks for, who it affects, its edges and its open questions, in the originator's words
tags: [harness, dev, design, version-check, distribution]
generated: { by: process:dev-context, at: 2026-12-07T17:45:00Z }
updated: { by: process:dev-context, at: 2026-12-07T17:45:00Z }
---

# GH-31 intent — Detect a newer harness release before dev or design

**Ticket:** [GH-31](https://github.com/DataArt/artisyn-implementation-harness/issues/31) · **Date:** 2026-12-07 · Sources: [2-report.md → Context Sources](2-report.md#context-sources)

## Problem

A project that adopted the harness keeps running `dev` and `design` on whatever
version it installed. Nothing tells the developer that a newer release exists, so
projects drift behind fixes and features until someone happens to check the
releases page.

## What better looks like

In the developer's words: "add simple script per dev and design (one per skill)
and run on the start to check if current version is outdated... if yes, show
message with commands on how to update".

- When `dev` or `design` starts, a small script owned by that skill checks the
  installed harness version against the latest release.
- If a newer release exists, the developer sees a short message naming both
  versions and the commands to update (the channel's update command, then
  `patch apply`, in the host's syntax).
- If the install is current, or the check cannot tell, the flow just goes on.

From the ticket: the check never blocks or fails the flow. Offline,
rate-limited or any other error means the check is skipped silently.

## Who and what is affected

- Developers in projects that adopted the harness, on every host the harness
  supports (Claude Code, Codex, Copilot CLI, pi).
- The `dev` and `design` skills in the harness package (canonical templates
  under `skills/implementation-harness/canonical/skills/`) and this repo's own
  installed copies.
- Product-track docs on update and distribution (`docs/Harness/09 Distribution/`).
- HLD containers: the harness package itself is not an HLD container; it is the
  product-context layer (`docs/Harness/`). Tests belong to **Implementation
  Harness E2E**. The release channels it compares against are produced by
  **Harness Release Pipeline**, which this ticket does not change.

## Out of scope

- Updating automatically. The check only tells; the developer runs the update.
- Changing the release pipeline, channels or the install CLI's `update`/`doctor`.
- The other lifecycle skills (`evolve`, `war`, `where-we-are`, `x-ray`): the
  developer asked for dev and design only.
- Evaluating a session-start hook shipped through the marketplace (the
  ticket comment's ask). Deferred as tech debt TD-1.

## Constraints

- Developer input wins over the ticket's comment: one script per skill, run at
  the skill's start, rather than a session-start hook.
- Must never block or fail `dev`/`design`, and must stay quick.
- Ships through the canonical package, so it must work on every channel and
  host, and reach existing projects through `patch apply`.
- No hardcoded region; no new runtime dependencies (the package has none).
- Release tags are `v<version>` from 4.1.0, long tags up to 4.0.2.

## Open questions

1. **Hook option.** _Answered:_ out of scope. The developer skipped the
   session-start hook evaluation the ticket comment asks for; it is recorded
   as tech debt (TD-1) in the report.
2. **Which version counts as "current".** _Answered:_ "current is local
   version and remote version". The check compares two values: the local
   version (the harness version the project runs, as recorded in
   `.harness/state/launch/package.json`) and the remote version (the latest
   published release). Local older than remote means outdated.
3. **Source of "latest".** _Answered:_ "yes, lets use releases api". The
   remote version comes from the public GitHub releases API (latest release,
   no token), with a short timeout and the result cached for 24h in ignored
   `.harness/state/` so repeated starts do not call the network.
4. **This repo itself.** _Answered:_ "no run for this repo as well", read
   as: do not skip; the check runs in this repo too. The record says channel
   `source`, for which the install CLI has no update command today, so the
   message for `source` needs its own wording (settled in Plan).
