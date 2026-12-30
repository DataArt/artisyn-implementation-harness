---
id: e4fd637e
type: Product Concept
title: Graph Explorer
description: Describe the Web Docs graph, its validated graph.json input, its filters and its document list fallback.
tags: [knowledge graph, graph explorer, operational graph, JSON projection, document list]
generated: { by: process:okf-migration, at: 2026-11-02T21:23:06Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Graph Explorer

The Web Docs Graph Explorer draws its graph only from a same-origin `graph.json` that passed validation. A document list grouped by tier stays visible below it in every case.

```mermaid
flowchart LR
    BUILD["web-docs:build"]:::primary --> JSON[("graph.json")]:::store
    BUILD --> LIST["Document list grouped by tier<br/>+ build revision"]:::primary
    JSON -->|"fetch ?rev=revision"| CHECK{"Valid schema, revision,<br/>records and endpoints?"}:::primary
    CHECK -->|"Yes"| GRAPH["Interactive Cytoscape graph"]:::primary
    CHECK -->|"Missing, invalid or render error"| NOTE["Notice in a status region"]:::primary
    NOTE --> LIST
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

::: details Text version

- `web-docs:build` writes `graph.json` and the document list, grouped by tier, with the build revision.
- The page fetches `graph.json` with `?rev=` and the revision, then checks: valid schema, revision, records and endpoints?
  - Yes: the interactive Cytoscape graph.
  - Missing, invalid or render error: a notice in a status region, with the document list still shown.

:::

## Graph

`web-docs:build` generates `graph.json` and the document list from one projection. The page carries the documents and the revision, never the edges. It fetches `graph.json?rev=<revision>` under its configured site base.

- The graph shows published documents, with authored and derived edges between them.
- Edge filters have three groups: keyword match, references and graduation. `mirrors-*` edges are never published, so they have no filter.
- Filters, document links and keyboard behavior work on the validated data.
- Web Docs validates the payload before display and renders labels as text. A duplicate edge or an unknown edge type fails validation.
- Story documents have no link, because the site does not build `docs/Stories/`.
- It uses the existing site links and security policies. The page CSP has no `'wasm-unsafe-eval'`.
- The dev server serves `graph.json` from the current graph inputs, so `web-docs:serve` runs the same fetch and validation as the built site.

## Document list

The linked document list sits below the graph, grouped by tier. It comes from the build and stays visible when `graph.json` is missing or invalid. The notice paragraph is always in the page with `role="status"` and `aria-live="polite"`, empty and hidden while the graph works. On a failure it says the interactive graph is unavailable, and screen readers announce it.

[Visualization Model](<03 Visualization Model.md>)
