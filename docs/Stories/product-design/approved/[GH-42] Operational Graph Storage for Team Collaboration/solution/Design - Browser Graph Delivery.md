---
id: 7fe3f168
type: Solution Design
title: GH-42 Design - Browser Graph Delivery
description: Specify the shared read-only build input and the two public graph projections.
tags: [operational graph, web graph, static build]
generated: { by: process:design-solution, at: 2026-12-02T20:23:01Z }
updated: { by: process:design-solution, at: 2026-12-02T20:31:29Z }
---

# GH-42 — Design - Browser Graph Delivery

## Build and render flow

```mermaid
flowchart LR
    INPUT[("Scoped Markdown and tracked TSV")]:::store --> BUILD["Read-only graph calculation"]:::primary
    BUILD --> JSON["Small shared JSON adapter"]:::primary
    JSON --> DOCS["web-docs:build"]:::primary
    JSON --> DOG["web-explorer:build"]:::primary
    DOCS --> WEBOUT[("VitePress output<br/>JSON and document list HTML")]:::store
    DOG --> DOGOUT[("Next static output<br/>Dogfood HTML and graph data")]:::store
    WEBOUT --> PORTAL["Web Portal static composition"]:::primary
    DOGOUT --> PORTAL
    PORTAL -->|"Web Docs base"| LIVE["Validate JSON and render Cytoscape graph"]:::primary
    PORTAL -->|"Project-site root"| SVG["Render Dogfood in React and SVG"]:::primary
    LIVE -->|"Live asset fails"| LIST["Keep the page's document list"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

The existing `web-docs:build` and `web-explorer:build` Nx targets invoke the same small TSV-to-JSON adapter. Use in-scope Markdown for nodes and existing Operational Graph rules for authored and derived edges. Join on existing Markdown IDs as stored. Validate edge types and reject unresolved or ambiguous referenced endpoints before projection. A clean site build leaves both inputs untouched. The CLI cache is independent. [Architecture](Architecture.md) · [Storage design](<Design - Authored Edge Format and Git Merge Behavior.md>) · [Current graph rules](../../../../../../docs/.og/cli.mjs)

## Public shapes

| Field     | Web Docs                                                                                                                                                                 | Web Explorer Dogfood                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Envelope  | `schemaVersion` identifies the public schema. `revision` identifies the canonical projection for the current build.                                                      | The build validates the envelope and supplies only the existing `nodes` and `edges` view data.                                     |
| Documents | `docs` entries use `id`, `tier`, `path`, and `title`. Paths remain repository-relative under `docs/`. Preserve nullable values and the current tier and title fallbacks. | `nodes` keep `id`, `tier`, `title`, and `path`. Paths remain relative to `docs/`, and the current title and tier fallbacks apply.  |
| Edges     | `edges` entries use `from_id`, `to_id`, and `edge_type`. Include authored and derived edges whose endpoints are both published.                                          | `edges` keep the existing three-value arrays of source ID, target ID, and type. Include only authored edges between indexed nodes. |

Only publish the specified fields. Validate unique node IDs, known edge types, and published endpoints. Existing `lld-folder:*` derived placeholders remain part of the internal graph and migration parity. They are outside the Web Docs node set and are excluded from its public edges. Browser filters continue to apply after validation. [Web Docs data and filters](../../../../../../apps/web-docs/.vitepress/theme/GraphExplorer/script.ts) · [Dogfood exporter](../../../../../../apps/web-explorer/scripts/export-dogfood-graph.mjs)

## Site integration

| Boundary                  | Processing and failure behavior                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web Docs build            | The existing Web Docs site build replaces SQLite bundling with JSON generation. Its VitePress loader and public JSON file use the same validated projection. Derive the revision from its canonical content and embed the expected revision with the page's document list. Build the ordinary linked document list by tier. The build fails if graph input or projection validation fails. |
| Web Docs browser          | Fetch JSON from the VitePress base on the same origin. Check the HTTP response, schema version, expected revision, records, and endpoints before activating the live graph. Use native JSON decoding and existing Cytoscape.js. If the file is missing, malformed, or from another revision, keep the document list and show a readable notice that the interactive graph is unavailable.  |
| Web Explorer              | Run the shared adapter in the existing Next build prep and generate JSON in the site's own build area. Replace the committed snapshot with build-time graph data. Pass the existing node and edge shapes to the React and SVG component.                                                                                                                                                   |
| Links and text            | Render titles and labels as text. Use each site's existing document link resolution with its configured base. Reject malformed, external, and out-of-scope paths. Keep current keyboard, focus, filter, and accessible list behavior.                                                                                                                                                      |
| Dependency and deployment | The browser graph needs no SQL runtime, WebAssembly, or SQLite asset. Web Portal composes the existing root and `/docs/` outputs and keeps site-base routing. The targets are local to this repository's dogfood sites. CI keeps invoking the existing Nx targets and composition workflow.                                                                                                |

Use [the Web Docs loader](../../../../../../apps/web-docs/.vitepress/theme/GraphExplorer/graphExplorer.data.ts), [the Web Docs link resolver](../../../../../../apps/web-docs/.vitepress/theme/GraphExplorer/docUrl.ts), and [the Dogfood graph component](../../../../../../apps/web-explorer/src/views/cookbook/case/dogfood/GraphExplorer.tsx) as integration points.

## Build and acceptance checks

- Declare the Markdown, edge file, scope configuration, shared rule sources, and adapters in the respective Nx build inputs. Keep each generated output within its owner's build. A cold site build must succeed without the other site's generated files.
- Compare Web Docs nodes and authored and derived edges after applying its existing endpoint contract. Compare Dogfood indexed nodes and authored edges separately. Confirm internal derived parity includes placeholders and no public edge references them.
- Check every public field and link. Exercise duplicate public nodes, unresolved or ambiguous endpoints, unsafe text, malformed links, and a mismatched schema or revision. Block the interactive asset and verify the document list and its links.
- Run each clean build and then compose both. Verify hosted paths with the existing CSP, static size, bundle, and accessibility checks. Verify that neither output publishes SQLite or graph WASM and neither build generates `graph.mmd`.
- Measure fresh assets and hosted rendering at representative graph sizes. Use the existing [active NFRs](<../../../../../Target Architecture (HLD)/v1/Non-Functional Concerns/Requirements.md>) and [accessibility requirements](<../../../../../Target Architecture (HLD)/v1/Non-Functional Concerns/Accessibility.md>).

The current targets and composition are in [Web Docs Nx configuration](../../../../../../apps/web-docs/project.json), [Web Explorer Nx configuration](../../../../../../apps/web-explorer/project.json), and [Web Portal Nx configuration](../../../../../../apps/web-portal/project.json).
