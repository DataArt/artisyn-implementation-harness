---
id: 9a5ad494
type: Product Concept
title: Operational Graph
description: Navigation index introducing the deterministic operational graph over the repo's doc tiers
tags: [operational graph, navigation index, deterministic graph]
generated: { by: process:okf-migration, at: 2026-11-02T14:35:32Z }
updated: { by: process:dev-document, at: 2026-12-03T00:58:32Z }
---

# Operational Graph

The operational graph connects documents across the HLD, LLD, Engineering Guide, Stories, and Product tiers. Each document is identified by its frontmatter ID. The project tracks its authored edges in `docs/.og/edges.tsv`. The CLI calculates the rest of the graph from Markdown and graph rules. It keeps the result in an ignored JSON cache, `docs/.og/graph-cache.json`. `docs/.ogignore` decides which docs stay out. Its shipped defaults exclude every `index.md` and `log.md`. [Documents Flow](<../03 Lifecycles/05 Documents Flow.md>)

| Page                                                            | Contents                                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [01 Ops Model](<./01 Ops Model.md>)                             | Node/edge model, system context, scope guard, `.ogignore`, and lifecycle wiring      |
| [02 Storage and Build Model](<./02 Storage and Build Model.md>) | Edge file and merges, JSON cache, graph model, build paths, `migrate`, legacy switch |
| [03 Visualization Model](<./03 Visualization Model.md>)         | JSON build path and projection contract for the two dogfood sites                    |
| [04 Graph Explorer](<./04 Graph Explorer.md>)                   | Interactive Web Docs graph and its document list fallback                            |
| [05 Knowledge Base Format](<./05 Knowledge Base Format.md>)     | OKF bundles, frontmatter contract, type map, `index.md` rules, conformance check     |
