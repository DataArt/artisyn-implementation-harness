---
type: Dev Intent
title: DEV-20261208-R5OO: Harness Applicability Guide — Intent
description: What the developer asked for — a "which flow" section on the Web Explorer /harness page, picking dev, design or no lifecycle by task complexity
tags: [harness, applicability, web-explorer, intent]
generated: { by: process:dev-context, at: 2026-12-08T09:22:03Z }
updated: { by: process:dev-context, at: 2026-12-08T09:48:00Z }
---

# DEV-20261208-R5OO: Harness Applicability Guide — Intent

Local story, no tracker record · 2026-12-08 · Sources: [2-report.md § Context Sources](./2-report.md#context-sources)

## Problem

In the developer's words: add a section about harness applicability that describes
when to use the dev flow, the design flow, or no flow at all, depending on how complex
the task is. It is the **first decision** an engineer takes before using the harness.

The place is the Web Explorer's `/harness/` route, the harness feature overview page
("The Implementation Harness, feature by feature"). Today it goes straight into
Concepts, Features and comparisons. Nothing on it tells an engineer which flow to
pick for the task in front of them, and nowhere on the site is the third option
named: doing the work in plain chat with no lifecycle.

## What better looks like

An engineer opens `/harness/` and, before the concepts and features, can decide for
their task:

- **None**: just ask the assistant; no lifecycle run.
- **Dev**: run `/dev`.
- **Design, then Dev**: run `/design` first.

The decision is driven by task complexity, with concrete example cases for each.

## Who and what is affected

- Engineers and SAs who visit the public promotional site.
- Container: **Web Explorer** (`apps/web-explorer`, the `/harness/` route).

## Out of scope

- Changing how `/dev`, `/design` or `/evolve` behave.
- Evolve and Architecture lifecycles as part of the first decision (they are not "how
  do I do this task" choices).
- The VitePress docs page `docs/Harness/00 Overview.md` as the section's home.

## Constraints

- The site is public; plain wording, short sentences.
- Must fit the page's existing visual language and stay statically exported.
- Must not contradict the lifecycle docs. `docs/Harness/03 Lifecycles/00 Overview.md`
  (and its Engineering Guide twin) says "any ticket → Dev lifecycle always"; per the
  developer's earlier answer, soften that and point to the "none" option.

## Open questions

None.
