---
id: f4f87b4e
type: Implementation Plan
title: GH-42 Operational Graph Storage for Team Collaboration — Plan
description: How GH-42 moves authored edges to edges.tsv, replaces SQLite with a JSON cache, ships the 4.5.0 patches and feeds both sites JSON.
tags: [operational graph, authored edges, storage, migration, web graph]
generated: { by: process:dev-plan, at: 2026-12-02T23:10:00Z }
updated: { by: process:dev-plan, at: 2026-12-02T23:40:00Z }
---

# GH-42: Operational Graph Storage for Team Collaboration — Plan

| Field   | Value                                  |
| ------- | -------------------------------------- |
| Ticket  | GH-42                                  |
| Intent  | [0-intent.md](0-intent.md)             |
| Branch  | `docs/gh-42-operational-graph-storage` |
| Created | 2026-12-02                             |

## Solution

The approved design is the spec ([Architecture](<../../../product-design/approved/[GH-42] Operational Graph Storage for Team Collaboration/solution/Architecture.md>)). The graph CLI keeps its commands and its `DocsStore`/`EdgesStore` interfaces. The stores now hold an in-memory graph instead of SQLite tables. Nodes come from Markdown. Authored edges come from `docs/.og/edges.tsv`. Derived edges come from the existing rules. The calculated graph is kept in an ignored JSON cache. Its freshness check runs `stat` first and only re-reads changed files. Authoring commands write the TSV under a lock. A one-time `migrate-edges.mjs` checks the OKF baseline, moves each project's edges out of SQLite and records a tracked authority file. A separate cleanup patch then removes the legacy files. This repository is cut over first. Then both dogfood sites call one shared adapter in their existing Nx builds and ship JSON instead of SQLite and WASM. Containers touched: the `implementation-harness` package and Harness Release Pipeline, Implementation Harness E2E, Web Docs and Web Explorer. Web Portal composes the outputs unchanged.

```mermaid
flowchart LR
    MD[("In-scope Markdown<br/>frontmatter IDs")]:::existing --> CALC["graph.mjs<br/>read-only calculation"]:::changed
    TSV[("edges.tsv<br/>tracked")]:::changed --> CALC
    CFG[("og.config.json")]:::existing --> CALC
    AUTH["index --edge · unedge · reindex prune<br/>resolve-edges"]:::changed -->|"lock + atomic write"| TSV
    CALC --> CACHE[("graph-cache.json<br/>ignored")]:::changed --> CLI["query · search · list"]:::existing
    CALC --> ADAPT["scripts/ci/graph-json.mjs<br/>shared adapter"]:::changed
    ADAPT --> WD["web-docs:build<br/>graph.json + document list"]:::changed
    ADAPT --> WE["web-explorer:graph-data<br/>generated Dogfood JSON"]:::changed
    WD --> PORTAL["web-portal:build"]:::existing
    WE --> PORTAL
    LEG[("Legacy SQLite")]:::existing -->|"once, 4.5.0 tooling patch"| MIG["migrate-edges.mjs"]:::changed --> TSV
    MIG --> REC[("edges-migration.json<br/>tracked authority")]:::changed
    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
    classDef existing fill:#2C3E50,stroke:#1A252F,color:#fff
```

Planning decisions:

- **File names.** Cache `docs/.og/graph-cache.json`, lock `docs/.og/.edges.lock`, authority record `docs/.og/edges-migration.json`, backup `docs/.og/docs-operational-graph.pre-tsv.bak.sqlite`. The design left them open. The cache, lock and backup are ignored. The authority record is tracked, so a teammate who pulls the migrated branch is not blocked by the gate.
- **`schema.mjs` is retired.** It only holds SQLite DDL. `migrate-edges.mjs` reads legacy tables with plain `SELECT`s.
- **Git attributes ship in `docs/.og/.gitattributes`** (`edges.tsv text eol=lf merge=text`). They are deployed through `deployRenames`, like `.gitignore`, because launch writes no root `.gitattributes`.
- **Local overlap resolution** is a new `resolve-edges` command. It reads Git's stages 1, 2 and 3 of `edges.tsv`, merges by edge identity and leaves the conflict when unsafe. It is not a merge driver.
- **Cleanup preconditions live in recipe text.** Bundles cannot run commands, and each project's SQLite hash differs. So `05-patch-apply.md` checks `migrate-edges.mjs --verify` before a cleanup bundle, and removes the deployed SQLite and `graph.mmd` itself.
- **`migrate-edges.mjs` and its test are one-time.** Both live in canonical until the cleanup step, which deletes them. The shipped tooling bundle keeps the script's bytes. The real run in Step 9 and the cleanup apply in Step 10 are its last proof.
- **The shared adapter is repo-local** (`scripts/ci/graph-json.mjs`), not in the canonical payload. It imports the deployed `docs/.og/graph.mjs`, so the site steps come after this repository's cutover.
- **Web Docs reads the graph in-process.** The VitePress loader calls the adapter, and `buildEnd` writes the same projection. So `serve` and `build` work without a generated file in the source tree, and there is one revision.
- **CI validates a merged `edges.tsv`** through `site-build.sh`, which runs `cli.mjs check` before the build. `web-docs` already depends on `docs`, so every `edges.tsv` change runs it. No new workflow.
- **Web Docs Story links.** `docUrl.ts` returns no link for `docs/Stories/`, which the site never builds. This is the design's "reject out-of-scope paths" rule, and it fixes a current dead link.
- **This repository is cut over by applying its own two bundles,** which also proves them on a 4.4.0 install.
- **Commits stay `feat`/`fix`/`docs`/`chore` with no breaking marker,** so `yarn harness:version` gives 4.5.0. 4.5.0 also carries the branch's earlier `f09ea3a` change and bundle `e8639697`.

## Acceptance Criteria

- [ ] `AC-1` — `docs/.og/edges.tsv` exists and is tracked. Its header is `from_id	to_id	edge_type`, rows are escaped, sorted in byte order, unique and LF-only. `node docs/.og/cli.mjs check --dir .` reports no edge-file errors.
- [ ] `AC-2` — `git ls-files` lists no `*.sqlite` and no `graph.mmd`, in `docs/.og/` or in `skills/implementation-harness/canonical/docs/.og/`. `docs/.og/.gitignore` ignores the cache, lock, backup and the legacy SQLite name.
- [ ] `AC-3` — `docs/.og/.gitattributes` (and its canonical source) sets `edges.tsv text eol=lf merge=text`. No `merge=union` and no SQLite `binary` lines remain in any `.gitattributes`.
- [ ] `AC-4` — `index --edge`, `unedge` and the reindex prune change only `edges.tsv` rows, under the lock, with an atomic replace. Two concurrent writers keep both changes (og-test case).
- [ ] `AC-5` — Real Git fixtures (og-test): two branches adding different edges merge cleanly; an edge deleted on one branch stays deleted; same-gap additions conflict and `resolve-edges` resolves them; an edge to a doc deleted on the other branch fails validation. A moved doc with the same ID keeps its edges. A duplicate frontmatter ID (ambiguous endpoint) is rejected.
- [ ] `AC-6` — A missing, stale or corrupt `graph-cache.json` is rebuilt by `query`, `search` or `list`. Markdown and `edges.tsv` bytes are unchanged afterwards. `check` writes no cache (og-test cases).
- [ ] `AC-7` — `grep -rn "node:sqlite" docs/.og skills/implementation-harness/canonical/docs/.og --include=*.mjs --exclude=*.test.mjs` matches only `migrate-edges.mjs` before cleanup and nothing after it. No command writes `graph.mmd`.
- [ ] `AC-8` — With legacy SQLite present and no `edges-migration.json`, every graph command except `migrate-edges` exits 1, names `migrate-edges`, and writes nothing (og-test case, and live in Step 9).
- [ ] `AC-9` — `migrate-edges.mjs` on this repo checks the OKF baseline (schema v1, valid config, IDs and scope, OKF not pending). It then reports exact authored-edge identity and node and derived-edge parity with the legacy graph, and writes `edges.tsv`, `edges-migration.json` and the protected backup. Pending OKF, a divergent existing TSV or a mismatch stops it, with nothing written (fixture cases).
- [ ] `AC-10` — The cleanup bundle requires the tooling bundle. Its apply refuses without a passing `migrate-edges.mjs --verify`. A retry after a partial cleanup completes and leaves `graph-cache.json`, the backup and later TSV edits untouched (fixture or recorded apply run).
- [ ] `AC-11` — `search`, `query` and `list` on a warm cache take about as long as today on this repo (within 100 ms of the 50–110 ms measured at Context). Timed in Step 9 and again in the Test stage.
- [ ] `AC-12` — `yarn nx run web-docs:build` from a clean output publishes a versioned graph JSON and a tiered document list. It publishes no `.sqlite`, no `.wasm` and no `sql.js` chunk. The page CSP no longer has `'wasm-unsafe-eval'`. `web-docs:serve` still renders the page.
- [ ] `AC-13` — In a browser, the Web Docs Graph Explorer renders authored and derived edges between published nodes. With the JSON blocked or corrupted, it shows the document list and a readable notice. Story nodes are not linked.
- [ ] `AC-14` — `yarn nx run web-explorer:build` generates the Dogfood data at build time, in a versioned envelope, with authored edges only and no committed snapshot. A docs-only change marks `web-explorer` affected. The build's CSP, site and bundle-budget checks pass, and the `e2e` accessibility baseline holds.
- [ ] `AC-15` — `yarn nx run web-portal:build` passes its 900 MB gate. The composed `dist/` contains no `.sqlite`, no graph WASM and no `graph.mmd`. Served under the project-site base, `/docs/` Graph Explorer loads `graph.json` from the same origin and the Dogfood graph renders.
- [ ] `AC-16` — `yarn harness:version` stamps 4.5.0. `CHANGELOG.md` 4.5.0 explains the ordered tooling → `migrate-edges` → cleanup path, the cutover conflict for older branches, and recovery. `REGISTRY.md` lists both new bundles.
- [ ] `AC-17` — Out-of-scope guard: no `nodes.tsv`, no `merge=union`, no custom merge driver. `git diff --stat -- ':(glob)docs/**/*.md'` is empty right after `migrate-edges` runs, starting from a `docs/` tree with no unstaged edits.
- [ ] `AC-18` — `og-test`, `implementation-harness-e2e:test`, and the web-docs and web-explorer `lint`, `typecheck` and `test` targets all pass. The adapter tests run in a CI-run `test` target.

## Steps

### Step 1 — Tests: OG storage, merge, cache, gate and migration

**Changes:**

- `skills/implementation-harness/canonical/docs/.og/cli.test.mjs` — Remove the SQLite, `sql.js` and `graph.mmd` cases. Add node:test cases for AC-1, AC-4, AC-5, AC-6, AC-7 and AC-8: TSV round trip with escapes and legacy-style IDs, malformed rows, real Git merge fixtures in a temp repo, `resolve-edges`, a moved doc keeping its edges, a duplicate ID rejected, concurrent writers, cache missing/stale/corrupt, input bytes unchanged, the gate, no `graph.mmd`. Existing ID, scope, `check` and OKF `migrate` cases stay and move to the new store.
- `skills/implementation-harness/canonical/docs/.og/migrate-edges.test.mjs` — new, canonical-only: OKF baseline refusal (pending OKF, invalid config), parity success, authored mismatch, derived mismatch, divergent TSV, interruption after TSV install, `--verify` (AC-9, AC-10 fixture half).
- `skills/implementation-harness/project.json` — `og-test` runs both canonical test files.

**Verification:**

> Run: `yarn nx run artisyn-implementation-harness:og-test --skip-nx-cache`
> Expected: suites run. New cases fail because `tsv.mjs`, `graph.mjs` and `migrate-edges.mjs` do not exist yet. The kept ID, scope, `check` and `migrate` cases still pass.

### Step 2 — OG: TSV edge file module

**Changes:**

- `canonical/docs/.og/tsv.mjs` — new: escape and unescape, parse with line-numbered errors, canonical serialize, validate (header, field count, types, duplicates, order), `withEdgeLock()` (exclusive `wx` lock file with stale-PID recovery), and an atomic replace that rereads the file after taking the lock.
- `canonical/docs/.og/constants.mjs` — `EDGES_FILE`, `LOCK_FILE`. Edge type lists stay.

**Verification:**

> Run: `yarn nx run artisyn-implementation-harness:og-test --skip-nx-cache`
> Expected: TSV format and concurrency cases pass. Depends on Step 1.

### Step 3 — OG: in-memory graph and JSON cache

**Changes:**

- `canonical/docs/.og/graph.mjs` — new: `calculateGraph({dir})` (Markdown nodes, TSV authored edges, derived rules, endpoint and duplicate-ID validation, read-only), the cache with fingerprint (graph rule version, config hash, TSV hash, a per-file path/mtime/size/hash list with `stat` first), atomic write with a fingerprint recheck, and corrupt-cache detection.
- `canonical/docs/.og/docs.mjs`, `edges.mjs` — `DocsStore` and `EdgesStore` keep their methods over in-memory arrays. No SQL.
- `canonical/docs/.og/schema.mjs` — deleted. `constants.mjs`: `CACHE_FILE`, `LEGACY_DB_FILE`, `AUTHORITY_FILE`, `PRE_TSV_BACKUP_FILE`; `MERMAID_FILE` and `BACKUP_FILE` removed.

**Verification:**

> Run: `yarn nx run artisyn-implementation-harness:og-test --skip-nx-cache`
> Expected: cache missing/stale/corrupt, duplicate-ID and input-byte cases pass. Depends on Step 2.

### Step 4 — OG: CLI commands on the new store

**Changes:**

- `canonical/docs/.og/cli.mjs` — `openStore` loads the graph (no `node:sqlite`). `index --edge`, `unedge` and the `reindex` prune write `edges.tsv` under the lock. `build` rebuilds the cache and writes no `graph.mmd`. `check` adds edge-file and endpoint validation and writes no cache. OKF `migrate` no longer retypes edges. The legacy gate refuses every command when SQLite exists without the authority record.
- `canonical/docs/.og/cli.mjs` — new `resolve-edges --dir <root>` command: a three-way merge of stages 1, 2 and 3 by edge identity. It writes canonical TSV only when the merge is safe; otherwise it lists the conflicting records and exits 1.

**Verification:**

> Run: `yarn nx run artisyn-implementation-harness:og-test --skip-nx-cache`, then `grep -n "node:sqlite\|graph.mmd" skills/implementation-harness/canonical/docs/.og/cli.mjs`
> Expected: every `cli.test.mjs` case passes, including the Git merge fixtures. The grep has no matches. Depends on Step 3.

### Step 5 — OG: one-time `migrate-edges.mjs`

**Changes:**

- `canonical/docs/.og/migrate-edges.mjs` — new, the only non-test `node:sqlite` importer. It first checks the verified OKF baseline: schema v1, a valid `og.config.json`, document IDs and scope, and `migrate --check` not pending. It refuses with nothing written otherwise. It then copies the working SQLite to the protected backup, exports authored rows to staged TSV, and rebuilds the graph from Markdown plus the staged TSV. It compares exact authored identities and node and derived-edge parity with the legacy rows (including `lld-folder:*`). It refuses a divergent existing TSV. Under the lock it installs the TSV and writes `edges-migration.json` (source hash, export hash, counts, time). It is resumable after interruption. `--verify` re-checks the recorded state without writing.

**Verification:**

> Run: `yarn nx run artisyn-implementation-harness:og-test --skip-nx-cache`
> Expected: all `migrate-edges.test.mjs` cases pass. Depends on Step 4.

### Step 6 — Harness package: launch, reindex, patch apply and skill references

**Changes:**

- `canonical/docs/.og/edges.tsv` — new header-only seed (canonical-only; deployed only by launch's first install).
- `canonical/docs/.og/gitignore` — adds `graph-cache.json`, `.edges.lock`, `*.tmp` and the backup. `canonical/docs/.og/gitattributes` — new. `canonical/manifest.json` — `deployRenames` for `gitattributes`.
- `references/reindex-graph.md` — Step 0 detection: legacy SQLite without `edges-migration.json` stops and points to `patch apply` plus `migrate-edges`. Neither `edges.tsv` nor SQLite means a first install, which copies the `edges.tsv` seed and never SQLite. Otherwise it is a refresh that copies modules only. The staleness check and the completion evidence use the cache and TSV, not SQLite or `graph.mmd`. Step 2 scan writes still go through `index`/`unedge`.
- `references/patch/05-patch-apply.md` — when `migrate-edges.mjs` is present without an authority record, say to run it instead of `reindex-graph`. Before a bundle that deletes `migrate-edges.mjs`: require `migrate-edges.mjs --verify` to pass, then remove the deployed SQLite and `graph.mmd` if they are tracked, idempotently.
- `references/launch/*` lines that name the SQLite seed. The `canonical/skills/{dev,design}` references that name the SQLite path (dev 01, 03, 06; design 01, 04, 09) now just say `node docs/.og/cli.mjs query`.

**Verification:**

> Run: `node scripts/ci/check-pack.mjs`, `node scripts/validate-plugin.mjs`, `yarn nx run implementation-harness-e2e:unit`, then `grep -rn "docs-operational-graph.sqlite\|graph.mmd" skills/implementation-harness --include=*.md | grep -v CHANGELOG | grep -v "/patch/"`
> Expected: pack and plugin checks pass. The grep shows only cutover and cleanup instructions. Depends on Step 5.

### Step 7 — Implementation Harness E2E: graders and scenario

**Changes:**

- `apps/implementation-harness-e2e/src/graders/docs-adoption.grader.ts` and its spec — `DOCS_GRAPH_FILES` expects `edges.tsv`, `.gitattributes` and `.gitignore`, not SQLite.
- `apps/implementation-harness-e2e/src/scenarios/reindex-graph.ts` — seeds `edges.tsv` and asserts the reference edge in the TSV. It no longer opens SQLite.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:test --skip-nx-cache`
> Expected: unit and integration pass. `agent-e2e --case=reindex-graph` is guarded; the developer may run it. Depends on Step 6.

### Step 8 — Release: tooling patch bundle

**Changes:**

- `skills/implementation-harness/patch/<ts>-4.5.0-og-edges-tsv-tooling-<uuid>/` — via `/implementation-harness patch prepare` over the canonical edits from Steps 2–6. It holds the modules, `migrate-edges.mjs`, `gitattributes`, `gitignore`, the skill references, the `schema.mjs` delete, and the `edges.tsv` seed as canonical-only. `REGISTRY.md` gets a row.

**Verification:**

> Run: the prepare skill's hash verification, then `node scripts/ci/check-pack.mjs`
> Expected: every payload and result hash verifies; `requires` names `e8639697`. Depends on Steps 6 and 7.

### Step 9 — Repository cutover: apply tooling and migrate

**Changes:**

- This repo's deployed `docs/.og/*`, `.claude/skills/{dev,design}` and `.agents/skills/{dev,design}` — via `/implementation-harness patch apply` of the tooling bundle.
- Run `node docs/.og/migrate-edges.mjs --dir .`, which writes `docs/.og/edges.tsv` and `docs/.og/edges-migration.json`.

**Verification:**

> Run: `node docs/.og/cli.mjs search --term graph --dir .` before migration; `git ls-files docs/.og` before and after `migrate-edges`; its JSON report; then `git diff --stat -- ':(glob)docs/**/*.md'` (with no unstaged `docs/` edits beforehand), `node docs/.og/cli.mjs check --dir .`, `node docs/.og/migrate-edges.mjs --dir . --verify`, and three timed runs each of `search`, `query` and `list`
> Expected: before migration `search` exits 1 and names `migrate-edges` (AC-8 live). The report shows equal authored, node and derived counts with no missing or unexpected records. The Markdown diff is empty (AC-17). `check` is clean. The warm runs are within AC-11. Depends on Step 8.

### Step 10 — Release: cleanup bundle and repository cleanup

**Changes:**

- Canonical: delete the SQLite seed, `migrate-edges.mjs` and `migrate-edges.test.mjs`. `og-test` drops the test file. `gitignore` adds the legacy SQLite name.
- Root `.gitattributes` — the two SQLite `binary` lines are removed, now that neither file is tracked.
- `skills/implementation-harness/patch/<ts>-4.5.0-og-edges-tsv-cleanup-<uuid>/` — via `patch prepare`, requiring the tooling bundle. Then `patch apply` to this repo removes the tracked SQLite, `graph.mmd` and `migrate-edges.mjs`.

**Verification:**

> Run: `git ls-files | grep -E "\.sqlite$|graph\.mmd"`, the AC-7 grep, `yarn nx run artisyn-implementation-harness:og-test --skip-nx-cache`, then re-run the cleanup apply once
> Expected: both greps are empty; og-test passes; the second apply reports nothing to do and leaves `graph-cache.json`, the backup and the TSV untouched. Depends on Step 9.

### Step 11 — Shared site adapter: `scripts/ci/graph-json.mjs`

**Changes:**

- `scripts/ci/graph-json.test.mjs` — new, written first: field allowlist, unique node IDs, `lld-folder:*` placeholders excluded from public edges, unsafe titles, Story and external paths, envelope and revision stability for both views.
- `scripts/ci/graph-json.mjs` — new: calls `calculateGraph` and projects `web-docs` (envelope `schemaVersion`, `revision`, `docs[{id,tier,path,title}]`, `edges[{from_id,to_id,edge_type}]` between published nodes) or `dogfood` (the same envelope around `nodes` and authored `edges` as triples, paths relative to `docs/`). It validates before returning or writing, writes atomically to `--out`, and exports the projection for in-process use. It never writes Markdown, TSV or the cache.
- `apps/web-docs/project.json` — new `test` target running `node --test scripts/ci/graph-json.test.mjs`, so `ci-web.yml` runs it. `{workspaceRoot}/scripts/ci/graph-json*.mjs` joins `namedInputs.default`, so an adapter-only change marks the project affected and resets its cache.

**Verification:**

> Run: `yarn nx run web-docs:test --skip-nx-cache`, `node scripts/ci/graph-json.mjs --view web-docs --out <scratch>/g.json` twice, and `yarn nx show projects --affected --files=scripts/ci/graph-json.mjs`
> Expected: tests pass; both runs give identical bytes and `revision`; `git status` shows no input change. The affected list includes `web-docs`; Step 13 adds the same input to `web-explorer` and re-checks it there. Depends on Step 10.

### Step 12 — Web Docs: JSON graph without SQL

**Changes:**

- `scripts/ci/site-build.sh` — replaces `cli.mjs build` with `cli.mjs check`, which validates the merged `edges.tsv` in CI without writing inputs.
- `apps/web-docs/.vitepress/theme/GraphExplorer/graphExplorer.data.ts` — calls the adapter's projection in-process, not `node:sqlite`. It supplies the document list and the expected revision, and watches the graph inputs.
- `.vitepress/config.ts` — `buildEnd` writes the same projection to `graph.json` in the output, instead of copying SQLite. Drops `'wasm-unsafe-eval'`.
- `GraphExplorer/script.ts` and `template.html` — fetch the JSON from the base, validate the schema, revision and endpoints, and fall back to the document list with a notice. No `sql.js`.
- `GraphExplorer/docUrl.ts` — no link for `docs/Stories/`. `shims-vue.d.ts` — drops the `sql.js` and `.wasm` shims. `apps/web-docs/package.json` — drops `sql.js`. Root `package.json` — drops `sql.js` if nothing else imports it. `apps/web-docs/project.json` — adds the adapter and `docs/.og/*.mjs` to the build inputs.

**Verification:**

> Run: `yarn nx run-many -t lint,typecheck,test -p web-docs`, `rm -rf apps/web-docs/.vitepress/dist && yarn nx run web-docs:build --skip-nx-cache`, then `find apps/web-docs/.vitepress/dist -name "*.sqlite" -o -name "*.wasm"`
> Expected: lint, typecheck, test and build pass; `dist/graph.json` exists; the find prints nothing.
> Then: `yarn nx run web-docs:preview`, open `/docs/Harness/07%20Operational%20Graph/04%20Graph%20Explorer.html` in the browser and confirm the graph and filters work. Block or corrupt `graph.json` and confirm the document list and notice appear (AC-13). Start `yarn nx run web-docs:serve` and confirm the same page renders. Depends on Step 11.

### Step 13 — Web Explorer: build-time Dogfood data

**Changes:**

- `apps/web-explorer/project.json` — `"implicitDependencies": ["docs"]`, and `{workspaceRoot}/scripts/ci/graph-json*.mjs` in `namedInputs.default`. New `graph-data` target (adapter `--view dogfood` into `apps/web-explorer/.generated/dogfood-graph.json`). The graph inputs (in-scope Markdown, `edges.tsv`, `og.config.json`, `docs/.og/*.mjs`, the adapter) are added to `graph-data`, `build`, `typecheck`, `test` and `e2e`. `build`, `typecheck`, `lint`, `test`, `e2e`, `serve` and `dev` depend on `graph-data`.
- `src/views/cookbook/case/dogfood/GraphExplorer.tsx` — imports the generated file, checks its envelope, and passes only `nodes` and `edges` to the view. `graph.json` (committed snapshot) and `scripts/export-dogfood-graph.mjs` are deleted. `.gitignore` ignores `.generated/`. The README refresh section is replaced.

**Verification:**

> Run: `yarn nx run-many -t lint,typecheck,test -p web-explorer`, `yarn nx run web-explorer:build --skip-nx-cache`, `yarn nx run web-explorer:e2e`, and `yarn nx show projects --affected --files=docs/.og/edges.tsv,scripts/ci/graph-json.mjs`
> Expected: all pass, including `check-site` CSP, the bundle budget and the axe baseline for `/cookbook/case/dogfood/`. The generated counts match the authored-only projection. The affected list includes `web-explorer` for both files. Depends on Step 11.

### Step 14 — Web Portal: composed site under its base

**Changes:**

- None expected. Only verification of the composed output.

**Verification:**

> Run: `yarn nx run web-portal:build --skip-nx-cache`, then `find apps/web-portal/dist \( -name "*.sqlite" -o -name "*.wasm" -o -name "graph.mmd" \)`
> Expected: the build passes its 900 MB and asset checks; the find prints nothing; `dist/docs/graph.json` exists.
> Then: serve `apps/web-portal/dist` under the project-site base. In the browser, confirm the `/docs/` Graph Explorer fetches `graph.json` from the same origin and the Dogfood graph renders at the root. Depends on Steps 12 and 13.

### Step 15 — Release: version 4.5.0 and release notes

**Changes:**

- `yarn harness:version` — stamps 4.5.0 across the package and marketplaces, and regenerates `CHANGELOG.md`.
- `CHANGELOG.md` 4.5.0 — also lists the already-merged `f09ea3a` change and bundle `e8639697`. Upgrade notes: the ordered tooling → `migrate-edges` → cleanup path; for pre-4.2 projects, the existing 4.2 path first; the one-time modify/delete conflict on SQLite for branches created before the migration and how to resolve it; the backup is safe to delete once the migration commit is merged.

**Verification:**

> Run: `git log v4.4.0..HEAD --format=%B | grep -E '^[a-z]+(\(.+\))?!:|BREAKING CHANGE'`, `yarn harness:version --check` and `node scripts/release/stamp-harness-version.mjs --check`
> Expected: the grep prints nothing; both checks pass at 4.5.0; the CHANGELOG has the notes. Depends on Step 10.

Permanent docs are the Document stage's job, not a step here. Not all of them were updated at design Publish (RF-19). Document must cover these:

- the 4.6 → 4.5 wording in `docs/Harness/09 Distribution/` (`00 Overview`, `02 Update`, `03 Versioning and Releases`, `index`);
- the `reindex-graph` and Documents Flow text;
- HLD `System Overview`, `System Sizing`, and the `Web Docs` and `Web Explorer` containers;
- LLD `Web Docs/00. Overview`, `Web Explorer/01. Build and Gates`, `Web Explorer/03. Pages and Design System`, and `Web Portal/00. Overview`.
