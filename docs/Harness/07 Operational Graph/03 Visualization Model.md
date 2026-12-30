---
id: 9bf56f85
type: Product Concept
title: Visualization Model
description: Describe how this repository's two sites build versioned JSON graph projections, what each projection holds, and how the browser reads them.
tags: [knowledge graph, visualization, graph page, JSON projection, data-access pattern]
generated: { by: process:okf-migration, at: 2026-11-02T14:35:32Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Visualization Model

Both graph views read versioned same-origin JSON that their own site build generates. Neither site publishes a database file or graph WASM.

## Build path

```mermaid
flowchart LR
    GRAPH[("Validated Markdown and tracked TSV graph")]:::store --> JSON["Small shared JSON adapter"]:::primary
    JSON --> DOCS["web-docs:build"]:::primary --> DOCOUT[("graph.json<br/>page: document list + revision")]:::store
    JSON --> GD["web-explorer:graph-data"]:::primary --> DOG[(".generated/dogfood-graph.json")]:::store
    DOG --> EXP["web-explorer:build"]:::primary
    DOCOUT --> PORTAL["Existing static composition"]:::primary
    EXP --> PORTAL
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

::: details Text version

- The validated Markdown and tracked TSV graph feed a small shared JSON adapter.
- The adapter feeds `web-docs:build`, which writes `graph.json`. The page gets a document list and the revision.
- The adapter also feeds `web-explorer:graph-data`, which writes `.generated/dogfood-graph.json`. That file feeds `web-explorer:build`.
- The `graph.json` output and the `web-explorer:build` output both go into the existing static composition.

:::

Web Docs and Web Explorer are the two dogfood graph views. Both call one repo-local adapter, `scripts/ci/graph-json.mjs`, in their own Nx targets.

| Site         | Who calls the adapter                                                                                                            | Output                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Web Docs     | The VitePress data loader, in-process. `buildEnd` writes the same projection and fails if the revision changed during the build. | `graph.json` in the site output. The page itself carries only the document list and the revision. |
| Web Explorer | The cached `web-explorer:graph-data` target, which `build`, `serve`, `dev`, `typecheck`, `lint` and `test` depend on             | `.generated/dogfood-graph.json`, ignored by Git and imported by the Operational Graph page        |

- The adapter calculates the graph from the same Markdown, `edges.tsv`, `.ogignore` and graph rules as the CLI. It reads without the JSON cache and writes nothing to the inputs.
- A failed input or projection check stops the site build before publication.
- A site build never modifies Markdown or the TSV.
- This web delivery belongs to this repository. The portable harness ships only the CLI.

[Storage and Build Model](<02 Storage and Build Model.md>) · [Graph Explorer](<04 Graph Explorer.md>)

## Projection contract

Each projection publishes only its allowlisted fields. Node IDs are unique, edge types are known, and every edge has both endpoints published.

| Field    | Web Docs                                                                                                   | Web Explorer (`dogfood` view)                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Envelope | `schemaVersion` identifies the public schema. `revision` identifies the projection of this build.          | The page checks the envelope (`schemaVersion` 1, array `nodes`/`edges`) and uses only `nodes` and `edges`. |
| Nodes    | `docs` entries with `id`, `tier`, `path` and `title`, for published docs                                   | `nodes` with `id`, `tier`, `title` and `path`, for indexed docs                                            |
| Edges    | `edges` entries with `from_id`, `to_id` and `edge_type`. Authored and derived edges between published docs | Three-value arrays of source ID, target ID and type. Authored edges only                                   |

Internal derived placeholders such as `lld-folder:*` stay in the CLI graph. They are not Web Docs nodes, and no Web Docs edge points at them, so no `mirrors-*` edge is published.

`revision` is the first 16 hex characters of the SHA-256 of the projection body. Two builds from the same inputs give identical bytes. The adapter and the Web Docs page both reject duplicate edges and unknown edge types.

## Data-access pattern

The Web Docs canvas draws only from a fetched `graph.json` that passed validation. The build-time page has no edges.

```mermaid
sequenceDiagram
    actor Browser as Browser
    participant Page as Docs-site graph page
    participant Asset as Same-origin graph JSON

    Browser->>Page: navigate to graph page
    Page-->>Browser: document list from the build
    Page->>Asset: fetch graph.json?rev=<revision> under the site base
    Asset-->>Page: JSON payload
    Page->>Page: check schema version, revision, records and endpoints
    alt payload valid
        Page-->>Browser: interactive graph
    else missing, invalid or render failure
        Page-->>Browser: no canvas; document list stays, with a notice
    end
```

::: details Text version

1. Browser → docs-site graph page: navigate to the graph page.
2. Page → Browser: the document list from the build.
3. Page → same-origin graph JSON: fetch `graph.json?rev=` plus the revision, under the site base.
4. Graph JSON → Page: the JSON payload.
5. Page checks the schema version, revision, records and endpoints.
6. If the payload is valid: Page → Browser: the interactive graph.
7. If the payload is missing or invalid, or rendering fails: Page → Browser: no canvas; the document list stays, with a notice.

:::

The `?rev=` query gives each build its own URL, so a cached older file cannot fail the revision check after a deploy. The page decodes the JSON natively. No SQL runtime is involved.

## Node coloring

The populated graph colors nodes by tier, reusing the palette already established for Mermaid diagrams across this repo:

| Tier             | Color                                                  |
| ---------------- | ------------------------------------------------------ |
| HLD              | `#1D4ED8` (blue)                                       |
| LLD              | `#0E7490` (teal)                                       |
| EngineeringGuide | `#065F46` (green)                                      |
| Story / Product  | `#D97706` (Story, amber) / `#7C3AED` (Product, purple) |
