---
id: 7984e419
type: Implementation Plan Addendum
title: DESIGN-20261207-0R8A — Plan Addendum 3: Web Explorer Stack Page
description: Developer request during Document to show pi as a supported coding agent on the Web Explorer stack page
tags: [implementation-harness, pi, web explorer, plan addendum]
generated: { by: process:dev-document, at: 2026-12-07T19:30:00Z }
updated: { by: process:dev-document, at: 2026-12-07T19:30:00Z }
---

# DESIGN-20261207-0R8A — Plan Addendum 3: Web Explorer Stack Page

During Document, the developer asked: "update please web explorer stack page... mark PI as supported".
This touches a second container, Web Explorer. The change is content only.

## Step 12 — Mark pi supported on the stack page

**Changes:**

- `apps/web-explorer/src/views/alternatives/stack/data.ts`: the `Pi` brand on the coding-agent shelf gets `supported: true`. The page's "installs into" sentence is built from these flags, so it lists pi with no other change.

**Verification:**

> Run: `yarn nx run web-explorer:typecheck`, `:lint`, `:test` and `:build`.
> Expected: all pass. In `apps/web-explorer/out/harness/stack/index.html`, the Pi chip has class `is-supported`, and the sentence reads "Claude Code, Codex, GitHub Copilot and Pi".
