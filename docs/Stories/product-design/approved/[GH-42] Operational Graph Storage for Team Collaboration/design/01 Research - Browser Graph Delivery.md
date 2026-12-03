---
id: ae52a053
type: Design Research
title: GH-42 Browser Graph Delivery
description: Compare four browser delivery options for this repository's two graph views.
tags: [operational graph, graph explorer, dogfood, static build]
generated: { by: process:design-research, at: 2026-12-02T12:55:05Z }
updated: { by: process:design-evaluate, at: 2026-12-02T20:06:04Z }
---

# GH-42: Browser Graph Delivery — Research

_Produced by the 🔍 Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

## Context

Web Docs and Web Explorer are this repository's two dogfood consumers and the primary graph visualizations. Browser delivery is local to these sites and outside the distributed harness. Build them independently from one agreed contract for Markdown and tracked authored edges. Then compose the outputs under the Web Docs `/docs/` base and the Web Explorer root. The design retires the existing IDE artifact `docs/.og/graph.mmd`. [Frame](<00 Frame.md>) · [Design report](Report.md) · [Visualization Model](<../../../../../Harness/07 Operational Graph/03 Visualization Model.md>) · [Graph Explorer](<../../../../../Harness/07 Operational Graph/04 Graph Explorer.md>)

| Consumer                          | Current contract and build behavior                                                                                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web Docs Graph Explorer           | VitePress copies the generated SQLite file into the site. The browser fetches it and uses sql.js and WebAssembly (WASM) to query indexed documents and authored and derived edges. Cytoscape.js draws the graph using the existing filters. |
| Web Docs document list (fallback) | The build produces ordinary tables grouped by tier. The tables appear below the interactive graph and link to documents with known site URLs. The list remains available if the interactive data or its runtime cannot load.                |
| Web Explorer Dogfood page         | Next imports the tracked JSON today. The graph shows indexed documents and authored edges between them. The React page component uses SVG, the browser's vector graphics format, to draw dots and lines.                                    |

### From Git to the browser

Decision 1 chooses the Git edge format. This decision uses that format as a fixed input. Both sites build from the same graph rules. Use in-scope Markdown for nodes, resolve authored edge endpoints by document ID, and derive edges with the existing rules. A navigation `index.md` lists links and does not provide complete graph inputs. The CLI's fingerprinted SQLite cache stays independent of browser delivery. [Authored Edge Format and Git Merge Behavior](<01 Research - Authored Edge Format and Git Merge Behavior.md>)

```mermaid
flowchart LR
    INPUT[("Markdown and selected Git edge file")]:::store --> CI["CI builds the validated graph"]:::primary
    CI --> PUBLIC[("CSV, JSON, or SQLite assets")]:::store --> DECODE["Browser decodes delivered data"]:::primary
    INPUT -.-> COPY[("Publish original bytes")]:::store --> RUNTIME["Browser decodes and builds the graph"]:::primary
    DECODE --> DOCS["Web Docs graph<br/>Authored and derived edges"]:::primary
    RUNTIME --> DOCS
    DECODE --> DOG["Dogfood graph<br/>Authored edges"]:::primary
    RUNTIME --> DOG
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

Web Docs maps validated records to Cytoscape.js elements. Node elements carry an ID, and edge elements identify their source and target nodes. The Dogfood component renders the authored-only data independently. [Cytoscape.js elements](https://js.cytoscape.org/#notation/elements-json) · [Web Docs Graph Explorer source](../../../../../../apps/web-docs/.vitepress/theme/GraphExplorer/script.ts) · [Web Docs document list template](../../../../../../apps/web-docs/.vitepress/theme/GraphExplorer/template.html) · [Dogfood Graph Explorer source](../../../../../../apps/web-explorer/src/views/cookbook/case/dogfood/GraphExplorer.tsx)

### Local asset evidence

The checked-in SQLite had 229 nodes and 2,765 edges, including 258 authored edges. The checked-in Dogfood JSON had 205 nodes and 225 authored edges. Comparing document IDs and edge records found 24 fewer nodes and 33 fewer authored edges in the JSON. These are stale checked-in samples. Production parity requires a fresh build of each view.

| Local sample                                                | Raw bytes | Gzip bytes |
| ----------------------------------------------------------- | --------: | ---------: |
| Checked-in SQLite                                           |   417,792 |     91,152 |
| Installed sql.js WASM                                       |   685,235 |    336,424 |
| Example minified, schema-versioned Web Docs JSON projection |   238,554 |     20,062 |
| Checked-in Dogfood JSON                                     |    57,562 |      6,718 |

These are local file sizes. Transfer and parse budgets need measurements from equivalent fresh assets and representative browsers.

### Build and behavior checks

| Check                         | Evidence to collect                                                                                                                                                                                                                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build from clean inputs       | Run each site build independently from the agreed input contract, then compose both outputs. Build without checked-in generated assets. Verify neither site generates `graph.mmd`. Declare relevant tooling and projection code as build inputs. Give shared outputs one writer or isolate the two builds. |
| Preserve each view's contract | Compare Web Docs document IDs and typed edges after the existing filters. Compare Dogfood node IDs and authored edges between indexed documents.                                                                                                                                                           |
| Resolve built asset URLs      | Test local and composed output, including the `/docs/` base. Check that the Graph Explorer loads the expected build's asset or route data.                                                                                                                                                                 |
| Preserve the document list    | Block the interactive asset or disable the relevant runtime. Verify that the list still shows the expected build's documents.                                                                                                                                                                              |

## Options

### Option A — Convert to CSV in CI

**Description:** Build the graph from Markdown and the selected edge format in CI. Export public nodes and edges as CSV files from the same build. The browser reads each file with `csvParseRows` from `d3-dsv` and validates columns, field types, and edge endpoints before rendering.

**Industry precedent:** D3 documents `csvParseRows` for row-based parsing. RFC 4180 defines a common CSV format and quoting rules. [D3 delimiter-separated values](https://d3js.org/d3-dsv#csvParseRows) · [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180.html#section-2)

**Diagram:**

```mermaid
flowchart LR
    INPUT[("Markdown and selected edge file")]:::store --> CI["CI exports public CSV"]:::primary
    CI --> DATA[("Nodes and edges CSV")]:::store --> READ["Parse CSV rows and validate"]:::primary
    READ --> DOCS["Web Docs graph"]:::primary
    READ --> DOG["Dogfood graph"]:::primary
    CI --> LIST["Web Docs document list"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- Publishes only the fields each view uses.
- Both browsers can load CSV without a SQL runtime.

**Cons:**

- CI must generate the browser CSV files.
- CSV rows need explicit field order, types, and quoting rules. Multiple files need consistent versioning.

**Unknowns / risks:**

- Test field boundaries, quotes, and embedded line breaks.
- Check that nodes and edges come from the same build. Verify the document list when a CSV asset is missing.

---

### Option B — Convert to JSON in CI

**Description:** Build the graph from Markdown and the selected edge format in CI. Export public node and edge records into versioned JSON. Use `Response.json()` and validate the shape before mapping records to each view. Web Docs reads authored and derived edges. Web Explorer reads authored edges between indexed nodes.

**Industry precedent:** Quartz's Graph View reads generated `contentIndex.json`. [Quartz Graph View](https://quartz.jzhao.xyz/features/graph-view)

**Diagram:**

```mermaid
flowchart LR
    INPUT[("Markdown and selected edge file")]:::store --> CI["CI exports public JSON"]:::primary
    CI --> DATA[("Versioned graph JSON")]:::store --> READ["Parse and validate JSON"]:::primary
    READ --> DOCS["Web Docs graph"]:::primary
    READ --> DOG["Dogfood graph"]:::primary
    CI --> LIST["Web Docs document list"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- Named fields and JSON values map to each view without a SQL runtime.
- A standalone JSON asset can be cached separately from the page.

**Cons:**

- CI must generate the browser JSON. The public shape and its versions need maintenance.
- Repeating field names adds bytes. Measure the compressed payload before comparing options.

**Unknowns / risks:**

- Check URLs under both hosted bases. Verify the document list when JSON is missing or malformed.
- Test that each site handles stale data and unknown schema versions.

---

### Option C — Convert to SQLite in CI

**Description:** Build SQLite from Markdown and the selected edge format. Web Docs uses sql.js and WebAssembly (WASM) to query the generated database and maps the results to Cytoscape.js. Web Explorer can query the authored-only data with the same browser reader and pass those records to its graph component.

**Industry precedent:** The sql.js documentation shows a browser fetching and querying a hosted SQLite database. [Loading a database from a server](https://github.com/sql-js/sql.js#loading-a-database-from-a-server)

**Diagram:**

```mermaid
flowchart LR
    INPUT[("Markdown and selected edge file")]:::store --> CI["CI generates SQLite"]:::primary
    CI --> DATA[("Browser SQLite database")]:::store --> READ["Query with sql.js and WASM"]:::primary
    READ --> DOCS["Web Docs graph"]:::primary
    READ --> DOG["Dogfood graph"]:::primary
    CI --> LIST["Web Docs document list"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- Reuses the Web Docs query approach and renderer.
- Each view can query the fields and edges it needs.

**Cons:**

- CI must generate SQLite. The browser transfers and initializes the database and WASM.
- Publishing the full cache may expose fields beyond what either graph uses. A public database must contain only approved data.

**Unknowns / risks:**

- Verify query results for both sites. Block the database fetch and WASM initialization separately and check the document list.
- Compare published data with the agreed public fields. Web Explorer's current data reader expects JSON and would need to change.

---

### Option D — Serve the selected inputs unchanged

**Description:** Publish the selected edge file and any required public source inputs unchanged. Each browser uses a decoder for the chosen format. Web Docs resolves document nodes and computes derived edges at runtime if its inputs lack them. Web Explorer resolves indexed nodes and renders authored edges. CI can validate, copy, and link files. Full direct reuse requires both sites to build their complete interactive graphs without CI converting graph data.

**Industry precedent:** Vite's `publicDir` copies assets unchanged into the build output. This shows file delivery, while each graph still needs its own data and validation. [Vite public directory](https://vite.dev/guide/assets.html#the-public-directory)

**Diagram:**

```mermaid
flowchart LR
    INPUT[("Markdown and selected edge file")]:::store --> CI["Validate, copy, and link in CI"]:::primary
    CI --> DATA[("Unchanged hosted files")]:::store --> READ["Decode and prepare graph at runtime"]:::primary
    READ --> DOCS["Web Docs graph"]:::primary
    READ --> DOG["Dogfood graph"]:::primary
    CI --> LIST["Web Docs document list"]:::primary
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

**Pros:**

- A compatible source can avoid CI graph format conversion entirely. Both sites serve the tracked bytes and prepare the graph in the browser.
- Any selected Git format, including TSV, can qualify if both browsers can read it and all required inputs are public.

**Cons:**

- Runtime parsing and graph assembly move work to visitors' browsers.
- An authored edge file alone cannot supply Web Docs nodes and derived edges. If CI converts those inputs, count this as partial reuse and include the remaining conversion cost.

**Unknowns / risks:**

- Compare hosted bytes or content hashes against the tracked inputs for both sites.
- Confirm that the original inputs are safe to publish. Verify complete graph parity, filters, and the Web Docs document list if an interactive input is unavailable.
- Measure decoding and graph assembly on each site. This option depends on the feasibility check in B1.

## Open Questions

| #   | Question                                                                                                                                                                                                                                                   | Owner                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| B1  | (V, conditional) Can both sites serve original public inputs and construct complete graphs without a CI graph format conversion? Keep Option D conditional until both sites prove byte-for-byte serving, node and edge parity, and document list fallback. | Web Docs and Web Explorer maintainers |
| B2  | (E) At the same graph parity, how do CI conversion cost, transferred bytes, browser decoding, and rendering compare? Measure fresh hosted builds at representative graph sizes and keep each view's renderer fixed.                                        | Web Docs and Web Explorer maintainers |
