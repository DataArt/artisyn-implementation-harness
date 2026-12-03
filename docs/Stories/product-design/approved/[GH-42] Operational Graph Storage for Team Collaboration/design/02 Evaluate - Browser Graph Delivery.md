---
id: 4baf98ab
type: Design Evaluation
title: GH-42 Browser Graph Delivery
description: Evaluate delivery formats for this repository's two graph views using tracked TSV as input.
tags: [operational graph, design evaluation, browser graph]
generated: { by: process:design-evaluate, at: 2026-12-02T20:06:04Z }
updated: { by: process:design-evaluate, at: 2026-12-02T20:06:04Z }
---

# GH-42: Browser Graph Delivery — Evaluate

_Produced by the 🏗 Evaluate phase. The consolidated WAF assessment lives in `design/Report.md`._

## Requirements × Options Matrix

The rows apply the [Frame](<00 Frame.md>) to the [researched options](<01 Research - Browser Graph Delivery.md>). ✅ satisfies · ⚠️ partial or conditional · ❌ does not satisfy

| Requirement                                            | A · CSV in CI                                      | B · JSON in CI                                 | C · SQLite in CI                              | D · Unchanged inputs                                       |
| ------------------------------------------------------ | -------------------------------------------------- | ---------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------- |
| EC12 · Independent clean builds from agreed inputs     | ✅ TSV and in-scope Markdown                       | ✅ TSV and in-scope Markdown                   | ✅ TSV and in-scope Markdown                  | ⚠️ Prove both builds can serve all original inputs         |
| EC12 · Web Docs node, authored and derived edge parity | ✅ Generate scoped rows                            | ✅ Generate scoped records                     | ✅ Query scoped public database               | ⚠️ Prove runtime can construct nodes and derive edges      |
| EC12 · Dogfood node and authored edge parity           | ✅ Validate endpoints                              | ✅ Validate endpoints                          | ✅ Query authored rows with indexed endpoints | ⚠️ Prove runtime node IDs and endpoint checks              |
| EC12 · Correct asset URLs and Web Docs fallback        | ⚠️ Pair asset versions and verify under both bases | ✅ One graph asset per view plus document list | ⚠️ Check DB and WASM fetches separately       | ⚠️ Prove unchanged input URLs and list with a blocked file |
| EC2 and EC12 · Build without `graph.mmd`               | ✅                                                 | ✅                                             | ✅                                            | ✅                                                         |
| Serve the original input without CI format conversion  | ❌ Generates CSV                                   | ❌ Generates JSON                              | ❌ Generates SQLite                           | ⚠️ Web Docs nodes and derived edges still need proof       |

## Tradeoffs

| Option               | Operational Excellence                  | Security                                | Reliability                                      | Performance Efficiency                     | Cost Optimization                               | Sustainability                    | Integration Complexity                       | Vendor Lock-in                  |
| -------------------- | --------------------------------------- | --------------------------------------- | ------------------------------------------------ | ------------------------------------------ | ----------------------------------------------- | --------------------------------- | -------------------------------------------- | ------------------------------- |
| A · CSV in CI        | ⚠️ Coordinate files and versions        | ✅ Project approved fields              | ⚠️ Match node and edge files from the same build | ⚠️ Measure row decoding                    | ✅ Static output                                | ✅ Publish scoped rows            | ⚠️ Parse and validate typed fields           | ✅ Portable CSV                 |
| B · JSON in CI       | ✅ Version one asset per view           | ✅ Project approved fields              | ✅ Can fall back to the document list            | ⚠️ Measure transfer and decoding           | ✅ Static output and native JSON parsing        | ✅ No browser query runtime       | ✅ Reuse existing view shapes where possible | ✅ Portable JSON                |
| C · SQLite in CI     | ⚠️ Coordinate database and WASM assets  | ⚠️ Avoid publishing extra cache fields  | ⚠️ Database fetch or WASM can fail               | ⚠️ Store and load SQL runtime              | ⚠️ More browser resources                       | ⚠️ Database and WASM transfers    | ⚠️ New SQLite reader for Dogfood             | ⚠️ Depends on SQLite and sql.js |
| D · Unchanged inputs | ⚠️ Verify byte identity and input paths | ⚠️ Source files must be safe to publish | ⚠️ Complete graph needs proof for both sites     | ⚠️ Moves parsing and assembly into runtime | ⚠️ May reduce CI work but increase browser work | ⚠️ Check transfer and repeat work | ⚠️ Browser readers and graph rules needed    | ✅ Source format stays portable |

## Recommendation

**Recommended option: Option B — Convert to JSON in CI, with Option D preferred if it meets the proof criteria**

Use the Decision 1 TSV decision as fixed input. In CI, assemble the graph from TSV and in-scope Markdown using the shared graph rules. Emit versioned public JSON for each site. Web Docs gives its document nodes and authored and derived edges to Cytoscape.js. Keep its document list visible if the interactive data fails. Web Explorer's Dogfood graph renders authored edges in React and SVG and requires indexed endpoints.

This gives both sites the same source of graph rules and separate public data shapes. It meets EC12 by design once clean-build, URL, parity, and fallback checks pass. CSV is feasible and needs row typing and file version coordination. Generated SQLite is also feasible. It adds SQL and WASM to the browser and requires a smaller public database than the full CLI cache. The existing cache can assist CI if useful. Its format does not create a web delivery requirement.

Prefer unchanged inputs only if independent clean builds and hosted tests prove all of the following. Both sites serve the original public bytes. Both views match the baseline document IDs and edges without CI re-encoding any interactive graph inputs, including nodes and Web Docs derived edges. Runtime performance is comparable when each site keeps its renderer fixed. A CI-rendered document list remains valid. The existing published agent index has paths and text but lacks stable document IDs and derived edges. It cannot provide all these inputs on its own. If CI still converts companion data, record partial reuse and count that work. [Agent index fields](../../../../../../apps/web-explorer/src/agent/tools.ts)

Test both site builds in clean checkouts and then compose their outputs. Verify asset URLs under the Web Explorer root and Web Docs `/docs/` base. Compare each view's node IDs and edge sets, block the live asset, and check the Web Docs document list. Confirm that neither build creates `graph.mmd`. The Research sizes describe local samples. Production comparison requires fresh builds and representative browsers.

```mermaid
flowchart LR
    TSV[("Tracked TSV and Markdown")]:::store --> BUILD["Build validated graph in CI"]:::primary
    BUILD --> DOCS[("Web Docs JSON<br/>Authored and derived edges")]:::store --> GRAPH["Cytoscape.js graph"]:::primary
    BUILD --> LIST["Web Docs document list"]:::primary
    BUILD --> DOG[("Dogfood JSON<br/>Authored edges only")]:::store --> SVG["Dogfood graph"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Open questions to resolve before implementation:**

| #   | Question                                                                                          | Owner                                 | Impact if unresolved                                                                            |
| --- | ------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------- |
| B1  | Can both sites serve original tracked inputs and assemble complete graphs without CI conversion?  | Web Docs and Web Explorer maintainers | Option D stays conditional. JSON remains the baseline.                                          |
| B2  | How do CI cost, transferred bytes, decoding, and rendering compare at representative graph sizes? | Web Docs and Web Explorer maintainers | Measure comparable public builds at equal graph parity before adopting direct runtime delivery. |

## Closing WAF assessment

| Pillar                 | Rating | Strengths                                                         | Gaps                                                                  | Recommendations                                                        |
| ---------------------- | ------ | ----------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Operational Excellence | 🟡     | Independent builds can generate and verify their own assets.      | Clean CI path and composed URLs still need fixtures.                  | P2 · Verify both builds and their hosted paths.                        |
| Security               | 🟢     | Public projections include approved fields and permitted edges.   | Projection tests still need forbidden fields and scope cases.         | P3 · Check output fields and reject malformed input.                   |
| Reliability            | 🟡     | The Web Docs document list survives an interactive asset failure. | Node and edge parity and fallback remain unverified in a clean build. | P2 · Test failed and missing assets and compare both graph views.      |
| Performance Efficiency | 🟡     | JSON uses the native browser decoder.                             | No controlled hosted measurement yet.                                 | P2 · Measure transfer, parsing, and rendering at representative sizes. |
| Cost Optimization      | 🟢     | Uses existing static builds and hosting.                          | CI adds a conversion step.                                            | P3 · Record generation time by build.                                  |
| Sustainability         | 🟢     | Publishes scoped data and needs no SQL runtime.                   | The two sites can still repeat graph work.                            | P3 · Measure duplicate work before changing build ownership.           |

No unresolved architecture P1. The build must pass the clean CI, graph parity, asset, and fallback checks. Option D remains conditional.
