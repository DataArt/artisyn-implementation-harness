---
id: 2a663e74
type: Dev Intent
title: 'GH-39: Dev worker briefs name search scope and hand off findings — Intent'
description: What GH-39 asks for, who it affects, its edges and what is still open
tags: [dev, harness, delegation]
generated: { by: process:dev-context, at: 2026-12-02T00:24:00Z }
updated: { by: process:dev-context, at: 2026-12-02T00:30:00Z }
---

# GH-39: Dev worker briefs name search scope and hand off findings — Intent

Ticket [GH-39](https://github.com/DataArt/artisyn-implementation-harness/issues/39) · 2026-12-02 · Sources: [2-report.md § Context Sources](2-report.md#context-sources)

## Problem

`/dev` workers burn tokens searching the source tree. Each worker starts with an
empty context, and its brief does not say where to look. In a consuming project
(backend and frontend repos), one worker used 7.2M tokens on 28 Greps and 25 Reads
to add tests for three controllers. Two workers hit 20-second ripgrep timeouts.

Three gaps cause this:

- The delegation page asks each brief for a scope, but not where the worker may
  search or what it reads first.
- Each new worker finds again what earlier workers in the same run already mapped.
- Generated component agents (`@backend` in that project) do not repeat the
  component instructions file's warning not to grep from the repo root.

## What better looks like

- Every worker brief names the directories the worker may search and the files it
  reads first.
- Every brief passes on what earlier workers in the run found: the files they mapped
  and the traps they hit.
- When `launch` generates a component agent, it copies the component's search-scope
  warnings (for example "do not grep from the repo root") into the agent definition.
  This holds for every generated component agent, not only `@backend`.
- All three providers (Claude, Codex, Copilot) get the same rules.
- Existing installs get the change through `/implementation-harness patch apply`.
- This repo's own installed delegation pages match canonical.
- Tests check the delegation page and the generated agent definition content.

## Who and what is affected

- **Developers running `/dev`** in consuming projects, especially multi-repo ones.
  The ticket says the harness is the cause, so the fix lives in the harness.
- **The `implementation-harness` skill package** (`skills/implementation-harness/`):
  the three canonical delegation adaptors, the `layer` agent template that `launch`
  fills in, and a new patch bundle.
- **This repo's installed copies** of the delegation page.
- **HLD containers:** the package source has no container of its own; it is
  product-track (`docs/Harness/`). The tests belong to **Implementation Harness E2E**.
  **Harness Release Pipeline** ships the result. The site containers are not touched.

## Out of scope

The ticket sets no explicit limits. It does not ask for changes to how stages pick
workers, to the workers' tools, or to ripgrep timeouts.

## Constraints

- One canonical source per adaptor; installed copies are generated from it, never
  edited by hand.
- Harness instructions use short, plain sentences.
- Never push, and never run the agent E2E target. The developer runs both.
- No approved design exists. The ticket is the spec.

## Open questions

1. **The delegation page is shared.** The ticket says "the dev skill's delegation
   page". But each canonical adaptor page is installed into every skill's
   `runtime/` folder (dev, design, evolve, war, where-we-are, x-ray) and into
   `harness-runtime/`. So the new brief rules would apply to every skill's workers.
   Is that intended, or should the rules sit in a dev-only page?
2. **Existing installs keep their old agent definitions.** A patch can update the
   delegation page and the `layer` template. But agents that `launch` already
   generated in a consuming project are project files, and `patch apply` does not
   regenerate them. Is the delegation-page rule enough for existing installs, or
   should `patch apply` also add search warnings to agents that already exist?
3. **Where search warnings come from.** `launch` already lists root and nested
   README and AI-context files. The ticket says to copy warnings from "the
   component's instructions file". If a component has no such file, should launch
   write no warning, or derive a default (search only under the component's owned
   paths)?

### Answers (developer, Context sign-off, 2026-12-02)

1. **Shared page.** The brief rules go in the shared canonical delegation page, so
   every skill that delegates gets them.
2. **Also patch agents.** The patch must also add search warnings to component
   agent files that `launch` already generated in existing installs, not only
   update the delegation page and the `layer` template.
3. **Default owned-paths rule.** Every generated component agent gets a rule to
   search only under its owned paths. Warnings from the component's own files are
   copied in addition.
