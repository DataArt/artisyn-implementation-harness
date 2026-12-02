---
id: 9bf56f85
type: Product Concept
title: Visualization Model
description: Describe how this repository's two sites build versioned JSON graph projections, what each projection holds, and how the browser reads them.
tags: [knowledge graph, visualization, graph page, JSON projection, data-access pattern]
generated: { by: process:okf-migration, at: 2026-11-02T14:35:32Z }
updated: { by: process:design-publish, at: 2026-12-02T21:04:05Z }
---

# Visualization Model

Both graph views read versioned same-origin JSON that their own site build generates. Neither site publishes a database file or graph WASM.

## Build path

```mermaid
flowchart LR
    GRAPH[("Validated Markdown and tracked TSV graph")]:::store --> JSON["Small shared JSON adapter"]:::primary
    JSON --> DOCS["web-docs:build"]:::primary --> DOCOUT[("Interactive graph JSON<br/>and document list")]:::store
    JSON --> EXP["web-explorer:build"]:::primary --> DOG[("Dogfood graph data")]:::store
    DOCOUT --> PORTAL["Existing static composition"]:::primary
    DOG --> PORTAL
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

Web Docs and Web Explorer are the two dogfood graph views. Their existing Nx targets, `web-docs:build` and `web-explorer:build`, call a shared adapter. Each target owns its generated JSON.

- The adapter calculates the graph from the same Markdown, `edges.tsv` and graph rules as the CLI.
- A failed input or projection check stops the site build before publication.
- A site build never modifies Markdown or the TSV.
- This web delivery belongs to this repository. The portable harness ships only the CLI.

[Storage and Build Model](<02 Storage and Build Model.md>) · [Graph Explorer](<04 Graph Explorer.md>)

## Projection contract

Each projection publishes only its allowlisted fields. Node IDs are unique, edge types are known, and every edge has both endpoints published.

| Field    | Web Docs                                                                                                   | Web Explorer Dogfood                                                     |
| -------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Envelope | `schemaVersion` identifies the public schema. `revision` identifies the projection of this build.          | The build validates the envelope and passes on only `nodes` and `edges`. |
| Nodes    | `docs` entries with `id`, `tier`, `path` and `title`, for published docs                                   | `nodes` with `id`, `tier`, `title` and `path`, for indexed docs          |
| Edges    | `edges` entries with `from_id`, `to_id` and `edge_type`. Authored and derived edges between published docs | Three-value arrays of source ID, target ID and type. Authored edges only |

Internal derived placeholders such as `lld-folder:*` stay in the CLI graph. They are not Web Docs nodes, and no Web Docs edge points at them.

## Data-access pattern

The Web Docs graph page fetches its JSON and validates it before it renders anything.

```mermaid
sequenceDiagram
    actor Browser as Browser
    participant Page as Docs-site graph page
    participant Asset as Same-origin graph JSON

    Browser->>Page: navigate to graph page
    Page-->>Browser: document list from the build
    Page->>Asset: fetch JSON under the site base
    Asset-->>Page: JSON payload
    Page->>Page: check schema version, revision, records and endpoints
    alt payload valid
        Page-->>Browser: interactive graph
    else missing or invalid
        Page-->>Browser: document list stays, with a notice
    end
```

The page decodes the JSON natively. No server round-trip and no SQL runtime are involved.

## Node coloring

The populated graph colors nodes by tier, reusing the palette already established for Mermaid diagrams across this repo:

| Tier             | Color                                                  |
| ---------------- | ------------------------------------------------------ |
| HLD              | `#1D4ED8` (blue)                                       |
| LLD              | `#0E7490` (teal)                                       |
| EngineeringGuide | `#065F46` (green)                                      |
| Story / Product  | `#D97706` (Story, amber) / `#7C3AED` (Product, purple) |
