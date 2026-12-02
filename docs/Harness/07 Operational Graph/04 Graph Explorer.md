---
id: e4fd637e
type: Product Concept
title: Graph Explorer
description: Describe the Web Docs graph, its JSON input and its document list fallback.
tags: [knowledge graph, graph explorer, operational graph, JSON projection, document list]
generated: { by: process:okf-migration, at: 2026-11-02T21:23:06Z }
updated: { by: process:design-publish, at: 2026-12-02T21:04:05Z }
---

# Graph Explorer

The Web Docs Graph Explorer renders the graph from same-origin JSON. A document list grouped by tier stays visible below it in every case.

```mermaid
flowchart LR
    BUILD["web-docs:build"]:::primary --> JSON[("Same-origin JSON")]:::store
    BUILD --> LIST["Document list grouped by tier"]:::primary
    JSON --> CHECK{"Valid schema and build revision?"}:::primary
    CHECK -->|"Yes"| GRAPH["Interactive Cytoscape graph"]:::primary
    CHECK -->|"Missing or invalid asset"| LIST
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

## Graph

`web-docs:build` generates versioned JSON and the document list from the same projection. Web Docs fetches the JSON under its configured site base.

- The graph shows published documents, with authored and derived edges between them.
- Filters, document links and keyboard behavior work on the validated data.
- Web Docs validates the payload before display and renders labels as text.
- It uses the existing site links and security policies.

## Document list

The linked document list sits below the graph, grouped by tier. It stays visible when the JSON is missing or invalid. A readable notice then says the interactive graph is unavailable.

[Visualization Model](<03 Visualization Model.md>)
