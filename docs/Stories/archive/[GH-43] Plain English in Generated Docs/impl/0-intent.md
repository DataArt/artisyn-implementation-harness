---
id: 37acf156
type: Dev Intent
title: Plain English in Generated Docs
description: Help the harness write clearer documentation and measure the change across Claude and Codex.
tags: [harness, documentation]
generated: { by: process:dev-context, at: 2026-12-01T19:42:10Z }
updated: { by: process:dev-context, at: 2026-12-01T19:50:32Z }
---

# Plain English in Generated Docs

[GH-43](https://github.com/DataArt/artisyn-implementation-harness/issues/43) · 2026-12-01

## Problem and outcome

Generated docs read like legal text, especially on Codex. Readers should be able to find the rule quickly. Both copies of the documentation principles should teach writers to put the rule first, follow it with exceptions, and give each instruction its own short sentence. The principles should use “must” for requirements and include a rewrite table, a before-and-after example, and a checklist entry.

Authors should get warnings about common prose problems during docs-writer acceptance, pre-commit, and CI. The canonical harness instructions should read plainly and preserve their behavior. The issue should show lint hits per 100 lines before and after the change when Claude and Codex document the same story. Consumers should receive the improvements through the harness release and patch-apply flow.

## Scope and constraints

This affects harness instruction authors, readers of generated docs, and teams that install the harness. Implementation Harness E2E covers verification. Harness Release Pipeline covers CI and distribution.

The writing rule calls for one instruction per sentence under 20 words. The lint warns on sentences over 25 words, phrases from the rewrite table, repeated em dashes, and semicolon chains. It applies to changed Markdown and skips code blocks, tables, Mermaid, and frontmatter. Registered terminology is allowed. Any remaining exceptions in canonical instructions need a reason.

The canonical rewrite must preserve instruction behavior. The developer runs any benchmark that uses the guarded live-agent E2E command.

## Draft decision

The developer confirmed there is no draft. Write the Plain English section from scratch using the issue's requirements.

## Sources

- [GitHub issue GH-43](https://github.com/DataArt/artisyn-implementation-harness/issues/43)
- [Repository documentation principles](<../../../../Engineering Guide/Documentation/01 Principles.md>)
- [Canonical documentation principles](<../../../../../skills/implementation-harness/canonical/docs/Engineering Guide/Documentation/01 Principles.md>)
- [Repository terminology](<../../../../Engineering Guide/Documentation/07 Terminology.md>)
- [HLD container overview](<../../../../Target Architecture (HLD)/v1/System Overview.md>)
- [Harness update and patch flow](<../../../../Harness/09 Distribution/02 Update.md>)
