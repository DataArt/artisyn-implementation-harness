---
id: 454a29a5
type: Implementation Plan Addendum
title: 'GH-42: Plan addendum 01 — shipped .ogignore defaults and a one-bundle upgrade'
description: Ships a default docs/.ogignore that excludes every index.md and log.md, and collapses the 4.5.0 upgrade into one patch bundle plus one package command.
tags: [operational graph, scope, ogignore, patch, migration, implementation-plan, addendum]
generated: { by: process:dev-implement, at: 2026-12-03T00:40:00Z }
updated: { by: process:dev-implement, at: 2026-12-03T01:05:00Z }
---

# GH-42: Plan addendum 01 — shipped .ogignore defaults and a one-bundle upgrade

| Field     | Value                                                                                                                                                                                                                                                                                                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Plan      | [1-plan.md](1-plan.md) (approved, unchanged)                                                                                                                                                                                                                                                                                                                                   |
| Requested | Developer, 2026-12-03, during Implement: "lets keep ogignore... just lets add it to canonical docs with defaulted index, logs patterns as part of distribution... also lets review the patch if there makes sense to have 1 patch for this change". Decisions: the shipped `.ogignore` is the only source of the defaults (the built-in reserved rule goes); one patch bundle. |
| Findings  | RF-33 (extension: shipped `.ogignore`), RF-34 (deviation: one bundle instead of the design's tooling + cleanup pair)                                                                                                                                                                                                                                                           |

## Change

**Shipped ignore defaults.** `.ogignore` stays the project's scope file. It now also accepts glob lines: `**` matches any folders (none included), `*` stays within one path segment. Lines without `*` keep today's meaning, a project-relative path prefix. The package ships `canonical/docs/ogignore`, deployed as `docs/.ogignore` through `deployRenames`, with two defaults:

```text
docs/**/index.md
docs/**/log.md
```

The hard-coded reserved-basename rule in `utils.mjs` is removed, so the shipped file is the one place these defaults live, and a project can edit them. `docs/index.md` matches `docs/**/index.md`, so the VitePress home leaves the graph. An ignored file is skipped silently, even when it still carries an `id`. `check` keeps treating every `index.md` as a navigation page by its name, not by a scope rule. The project owns `docs/.ogignore` after it is created: a patch adds it when it is absent, and when one exists it appends only the default lines the file lacks.

**One bundle.** `migrate-edges` moves out of the deployed graph tool into the package, `skills/implementation-harness/scripts/migrate-edges.mjs`, run as `node <package>/scripts/migrate-edges.mjs --dir .`. It loads the project's deployed `docs/.og` modules from `--dir`. After it verifies parity and records `edges-migration.json`, it removes the legacy SQLite and `graph.mmd` itself: `git rm --cached --ignore-unmatch` when the project is a Git repository, then deletes both files. It keeps the protected backup, the JSON cache and `edges.tsv`. A rerun with the authority record present verifies, finishes any interrupted removal, and changes nothing else. One tooling bundle then carries the modules, the `.ogignore` default and the canonical SQLite seed deletion. There is no cleanup bundle, no apply-time `--verify` rule, and nothing to delete from `docs/.og` later. The legacy gate stays: while SQLite exists without the authority record, graph commands refuse and name the package command.

This repository already ran the two-bundle flow, so its state already matches the one-bundle end state. Its records are re-recorded against the single bundle; the new modules and `docs/.ogignore` are deployed, then `reindex` prunes authored edges to the `index.md` nodes that leave the graph and lists them in `orphanedAuthored`.

```mermaid
flowchart LR
    PKG["package scripts/migrate-edges.mjs"]:::changed -->|"verify, record authority"| AUTH[("edges-migration.json")]:::existing
    PKG -->|"then untrack and delete"| LEG[("legacy SQLite, graph.mmd")]:::existing
    BUNDLE["one 4.5.0 tooling bundle"]:::changed --> OG[("docs/.og modules")]:::existing
    BUNDLE --> IGN[("docs/.ogignore<br/>docs/**/index.md, docs/**/log.md")]:::changed
    IGN --> SCOPE["inScope(): prefixes and globs"]:::changed
    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
    classDef existing fill:#2C3E50,stroke:#1A252F,color:#fff
```

## Acceptance Criteria

- [ ] `AC-19` — `.ogignore` glob lines (`**`, `*`) and prefix lines both exclude matching docs from `index`, `reindex`, the graph calculation and `check` (og-test).
- [ ] `AC-20` — `canonical/docs/ogignore` holds exactly `docs/**/index.md` and `docs/**/log.md` (plus comments); `canonical/manifest.json` `deployRenames` maps it to `docs/.ogignore`; `utils.mjs` has no built-in reserved-basename rule.
- [ ] `AC-21` — With the shipped defaults, no `index.md` or `log.md` (`docs/index.md` included) is indexed, stamped with an `id`, or a node; without them, an `index.md` is an ordinary doc (og-test).
- [ ] `AC-22` — `node <package>/scripts/migrate-edges.mjs --dir .` migrates, records authority, then untracks and deletes the legacy SQLite and `graph.mmd`, keeping the backup, cache and `edges.tsv`; a rerun finishes an interrupted removal and is otherwise a no-op; every refusal writes nothing (tests in the package, run by `og-test`).
- [ ] `AC-23` — Exactly one 4.5.0 bundle exists for GH-42 (package-relative headers, verified reconstruction); `05-patch-apply.md` has no cleanup-bundle rule and tells the developer to run the package command after the tooling bundle; `.ogignore` is added when absent and only missing default lines are appended when present.
- [ ] `AC-24` — On this repository: `docs/.ogignore` exists with the defaults; after `reindex`, no `index.md` is a node, the pruned authored edges are listed in `orphanedAuthored`, `check` reports `edgeErrors: 0`; both site builds pass.

## Steps

### Step 16 — Tests: `.ogignore` globs and defaults, package `migrate-edges`

Depends on Step 14. Runs before Step 15.

**Changes:**

- `skills/implementation-harness/canonical/docs/.og/cli.test.mjs` — cases for AC-19 and AC-21; existing reserved-file cases move onto the shipped defaults.
- `skills/implementation-harness/scripts/migrate-edges.test.mjs` — the migration cases move here and gain AC-22's removal, rerun and interrupted-removal cases.

**Verification:**

> Run: `yarn nx run artisyn-implementation-harness:og-test --skip-nx-cache`
> Expected: the new cases fail for the expected reason (no glob support, built-in rule still present, script not in the package, no removal); every other case passes.

### Step 17 — OG and package: scope from `.ogignore`, `migrate-edges` in the package

Depends on Step 16.

**Changes:**

- `canonical/docs/.og/utils.mjs` — `readIgnoreList` returns prefix and glob entries; `inScope` matches both and drops the reserved-basename rule. `cli.mjs` `check` and OKF `migrate` detect `index.md` by name.
- `canonical/docs/ogignore` (new) and `canonical/manifest.json` `deployRenames`.
- `skills/implementation-harness/scripts/migrate-edges.mjs` (moved from canonical, now importing the project's `docs/.og` modules) with the removal step; `canonical/docs/.og/migrate-edges*.mjs` and `scripts/test-tooling-bundle.mjs` are removed; `og-test` runs the package test; the graph gate message names the package command.

**Verification:**

> Run: `og-test`, then `grep -rn "RESERVED_BASENAMES\|reserved-basename" skills/implementation-harness/canonical/docs/.og --include=*.mjs --exclude=*.test.mjs`
> Expected: all pass; the grep finds nothing.

### Step 18 — Harness package: references and the single bundle

Depends on Step 17.

**Changes:**

- `references/reindex-graph.md` — `.ogignore` section with globs and the shipped defaults; Step 0's legacy stop names the package command.
- `references/patch/05-patch-apply.md` — one storage-switch rule set: pre-build before the tooling bundle (unchanged), then run the package command; the `.ogignore` add-or-append rule; the cleanup-bundle rules are removed.
- Delete the unshipped bundles `b535ccff` and `8ca3e004` with their records; prepare one tooling bundle (package-relative headers) and re-record this repository's apply.

**Verification:**

> Run: `og-test`, `implementation-harness-e2e:test`, `node scripts/ci/check-pack.mjs`, `node scripts/validate-plugin.mjs`; reconstruct every diff from its base.
> Expected: all pass; one GH-42 bundle in `REGISTRY.md`.

### Step 19 — Repository: deploy, reindex and sites

Depends on Step 18.

**Changes:**

- Deploy the changed `docs/.og` modules and `docs/.ogignore`; run `node docs/.og/cli.mjs reindex --dir .`.

**Verification:**

> Run: the `reindex` JSON, `node docs/.og/cli.mjs check --dir .`, `node docs/.og/cli.mjs list --dir .`, `git diff -- 'docs/**/index.md'`, `yarn nx run-many -t build -p web-docs,web-explorer --skip-nx-cache`
> Expected: AC-24 holds; no `index.md` byte changed; both builds pass.

Step 15 (version 4.5.0 and release notes) runs last, after these steps and the Implement commits. The release notes describe the single upgrade command and the shipped `.ogignore` defaults.
