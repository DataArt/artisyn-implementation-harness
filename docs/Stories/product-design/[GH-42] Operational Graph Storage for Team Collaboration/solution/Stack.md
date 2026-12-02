---
type: Solution Stack
title: GH-42 Stack
description: Record changed formats, browser dependencies, and upgrade compatibility.
tags: [operational graph, technology, compatibility]
generated: { by: process:design-solution, at: 2026-12-02T20:23:01Z }
updated: { by: process:design-solution, at: 2026-12-02T20:31:29Z }
---

# GH-42 — Stack

## Format and dependency changes

```mermaid
flowchart LR
    INPUT[("Markdown and UTF-8 TSV")]:::store --> NODE["Existing Node.js graph tooling"]:::primary
    NODE --> CACHE[("Local SQLite cache")]:::store
    NODE --> BUILDS["Existing Nx site builds<br/>Shared small JSON adapter"]:::primary --> JSON[("Versioned graph JSON")]:::store
    JSON --> BROWSER["Native JSON decoding and existing renderers"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

| Change                                  | Scope and compatibility                                                                                                                                                                                                                                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UTF-8 TSV and built-in Git text merging | The CLI reads and writes the project-owned `docs/.og/edges.tsv`. Git uses built-in text merging with LF. The format preserves existing Markdown IDs exactly through reversible escaping. The authored edge allowlist stays with the graph rules.                                                         |
| SQLite moves to a local cache           | The CLI continues to use the existing Node.js SQLite integration. Legacy data remains an input to the verified migration. The site's build and browser do not consume the cache.                                                                                                                         |
| Versioned JSON replaces browser SQLite  | Native JSON decoding and the site's payload validation replace `sql.js` and graph WASM in Web Docs. Keep Cytoscape.js and the existing Dogfood React and SVG renderer. No new browser library is required.                                                                                               |
| Historical operator tooling             | Pre-4.2 projects use the historical patch chain and matching 4.2 OKF tooling before the 4.6 storage switch. Later projects verify OKF before the same switch. The early 4.6 tooling patch preserves legacy SQLite. A dependent cleanup patch removes the tracked files only after migration is verified. |

The repository's Node.js and framework version requirements stay in their existing manifests. Remove the Web Docs graph's `sql.js` imports, shims, and runtime dependency after verifying usage. Preserve dependencies used by unrelated tools. The existing Nx build targets invoke the shared adapter. CI and deploy workflows stay as they are. [Workspace manifest](../../../../../package.json) · [Web Docs manifest](../../../../../apps/web-docs/package.json)

Verify the legacy record round trip, the historical upgrade and recovery path, and both clean static site outputs. The published graph must require neither SQLite nor WASM. Restoring a prior static build uses the existing deployment workflow. Data downgrade after the storage switch requires reconciliation of later TSV edits. [Architecture](Architecture.md) · [Migration design](<Design - Migration and Downstream Patch Cutover.md>) · [Browser design](<Design - Browser Graph Delivery.md>)
