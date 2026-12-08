---
id: 3e2c0482
type: Dev Intent
title: DESIGN-20261207-0R8A — Intent: Pi Coding Agent Host Support
description: What the pi host support implementation must achieve, for whom, and where its edges are
tags: [implementation-harness, pi, host support, dev intent]
generated: { by: process:dev-context, at: 2026-12-07T13:40:00Z }
updated: { by: process:dev-context, at: 2026-12-07T13:40:00Z }
---

# DESIGN-20261207-0R8A — Intent: Pi Coding Agent Host Support

Ticket: DESIGN-20261207-0R8A (local design ID, no GitHub issue) · 2026-12-07 · Sources: [2-report.md § Context Sources](2-report.md#context-sources)

## Problem

Pi users cannot adopt the harness. The developer's original request was "Adopt implementation harness for PI".
The `implementation-harness` package knows three hosts (Claude, Codex, Copilot CLI). The compatibility guide says other tools "require a separately implemented and verified adapter".
Pi has no provider entry, no runtime procedures, no launch output and no install CLI option. Its `/skill:` prefix fails the current prefix validator, which allows 1 to 4 characters.

## What better looks like

A developer with pi installs the package through one of the existing channels and trusts the project.
They run `/skill:implementation-harness launch` and get working `.pi/` skills, agents, settings, MCP config, runtime procedures and `AGENTS.md`.
The lifecycles then run in pi without stalling: native tools are used when the session exposes them, and documented fallbacks apply when it does not.
Later updates round-trip through `patch harvest` and `patch apply` without leaking pi-specific names into canonical sources.

The approved design is the spec: [solution/Architecture.md](../solution/Architecture.md) (decisions AD-1 to AD-15) and [solution/Efforts.md](../solution/Efforts.md) (work items 1 to 7 and their "Done when").
This intent does not restate it.

**Developer direction (2026-12-07):** "lets implement all in one session". All work items in `Efforts.md` are delivered as this one story, not split into separate tickets.

## Who and what is affected

- **Pi users** in consumer projects, who gain a fourth supported host.
- **Existing Claude, Codex and Copilot users**, who must see no change, except a shared `AGENTS.md` when Codex and pi are both selected.
- **Harness maintainers**, who own `skills/implementation-harness/` (via `@implementation-harness`) and its tests in `apps/implementation-harness-e2e/`.
- **HLD containers:** _Implementation Harness E2E_ (package tests) and _Harness Release Pipeline_ (version stamp; the five channels are unchanged). The package source itself has no container of its own in HLD v1. It is covered by these two containers, as in earlier harness stories.

## Out of scope

- Shipping pi extensions (AD-7), a native pi npm or git package, and plugin marketplace support for pi.
- Any change to the five channels, attestation or the release lane.
- Pi model login or credentials in the project (AD-11).
- Recorded follow-ups: curated pi extensions and a native pi npm package.

## Constraints

- The approved design is the spec. Developer input supplements it; it does not override it.
- No guarded commands: `git push`, `cdk deploy`, and `yarn nx run implementation-harness-e2e:agent-e2e` are run by the developer.
- Nothing the harness ships bypasses pi project trust; the delegation procedure never adds `--approve` (AD-10).
- No secrets in rendered files; MCP values are `${VAR}` references only (AD-11).
- Pi is a supported host only after a live smoke on a recorded pi version (AD-14).
- Harness branches run `yarn harness:version` before the PR (work item 7).
- `yarn`, never `npm`/`npx`; no hardcoded region.

## Open questions

1. **Live smoke (work item 6).** It needs a pi model login, so the developer runs it. Will you run it during this story's Test stage? If it cannot happen in this session, the compatibility guide would list pi as "smoke pending" rather than supported. Which do you want?
2. **Docs not yet updated by Publish.** The design's Publish step already updated `09 Distribution/00 Overview.md` and the Roadmap. `04 AI Coding Tool Compatibility.md`, `09 Distribution/01 Install.md` and the canonical docs that list hosts still need their pi changes. These go in this story's Document stage unless you say otherwise.

**Answers at sign-off (2026-12-07):**

1. The developer will run the live smoke during Test. I prepare the smoke steps and the record template. The compatibility guide marks pi supported, with the recorded pi version, once the smoke passes.
2. The compatibility guide, `09 Distribution/01 Install.md` and the canonical docs that list hosts get updated in this story's Document stage.
