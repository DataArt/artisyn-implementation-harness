---
status: pending-triage
timestamp: 2026-12-30T19:45:00Z
ticket: GH-69
---

# Operational graph: HLD and LLD docs have almost no direct edges

## Observation

The developer, looking at the operational graph during the GH-69 Document stage: "for some
reason hld and lld has no tight edges... that is suspicious... as each HLD might have logically
several representations in lld".

Checked on 2026-12-30 (`docs/.og/edges.tsv`, `docs/.og/graph-cache.json`, `docs/.og/constants.mjs`):

- **No HLD↔LLD edge type exists.** The authored types are `story-to-product`, `story-to-hld`,
  `impl-to-hld`, `impl-to-lld`, `impl-to-engineering-guide` and the scan type `references`. Every
  graduation edge starts at a Story report. An HLD doc and the LLD docs that implement it are
  connected only through the Stories that touched both.
- **6 of 304 authored edges link HLD and LLD.** All 6 are generic `references`, for example LLD
  `Discuss/00. Overview.md` → HLD `Containers/Discuss.md`. Web Explorer's 6 LLD docs have none to
  `Containers/Web Explorer.md`.
- **The container mirror points at a folder, not docs.** The 8 derived `mirrors-consistent` edges
  go from an HLD container doc to a placeholder node such as `lld-folder:Web Explorer`, not to the
  LLD docs in that folder. One HLD container usually has several LLD docs (Web Explorer has 6),
  and the graph cannot say which one covers which part.
- **NFR concern docs have no LLD edges at all.** For example `Non-Functional Concerns/Web/Accessibility.md`
  (NFR-A17, the WCAG check) has no edge to `System Architecture (LLD)/Web Explorer/04. Test Targets.md`,
  which describes how that check is built. The only path between them is through a Story.
- **Derived `keyword-match` edges dominate.** 915 of them sit in the cache next to about 300
  authored ones, so a related-docs query surfaces keyword overlap more than design-to-build links.
- **Query gap seen in this run.** Context Step 3.7, Plan Step 1 and Document Step 3 all call
  `node docs/.og/cli.mjs query --related-to <doc>`. For `Accessibility.md`, `04. Test Targets.md`
  and `Analytics/00. Overview.md` it returned nothing useful. Each time the stage fell back to grep.
- In GH-69's Document stage, 14 docs graduated with `impl-to-hld` / `impl-to-lld` /
  `impl-to-engineering-guide` edges from the report. No edge records that, for example, LLD
  `Analytics/00. Overview.md` implements HLD `Containers/Analytics.md`.

## Impact

- The graph can't answer "which LLD docs implement this HLD container or NFR", which is exactly
  the question the deviation audit, the doc-impact list and `/where-we-are` need.
- Stages fall back to grep, so the graph's value as a shortcut is lost for design↔build questions.
- Once Stories are archived and dropped by `.ogignore`, the only HLD↔LLD path can disappear.

## Evidence

- Counts above, computed from `edges.tsv` joined with doc `id:` frontmatter, and from `graph-cache.json`
- `docs/.og/constants.mjs` `EDGE_TYPES`, `DERIVED_EDGE_TYPES`; `docs/.og/graph.mjs` `computeMirrors()` (~l.97, 267)
- Developer message in the GH-69 session, quoted above

## Suggested direction (uncertain, for triage)

- Add an authored type such as `lld-implements-hld` (LLD → HLD container or NFR doc, many-to-one),
  written by the Document stage when an LLD row and an HLD row change for the same Solution part,
  and by `reindex-graph`'s scan when an LLD doc names its HLD container or NFR IDs.
- Or make `computeMirrors()` emit a derived edge from the HLD container to each LLD doc in the
  matching folder, not to the folder placeholder; and derive NFR↔LLD edges from `NFR-*` IDs cited
  in LLD docs.
- Consider down-weighting or capping `keyword-match` in `query --related-to`.
- Harness scope: `docs/.og/` ships in the canonical package, so this needs a harness change and a
  version stamp. Related to [[20261230T175336Z-diagram-text-version-rule-canonical]] only in that
  both came up in GH-69.
