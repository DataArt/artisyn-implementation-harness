---
status: pending-triage
timestamp: 2026-12-30T17:53:36Z
ticket: GH-69
---

# Diagram text-version rule should ship in the canonical harness

## Observation

During GH-69, every Mermaid block in the published docs (110 blocks in 76 files) got a
`::: details Text version` container directly after it. The container gives the diagram's
content as short sentences or a list: nodes, connections, and what colours or dashed lines
mean. A new check, `scripts/ci/check-diagram-text.mjs`, runs in `web-docs:test` and fails
when a published Mermaid block has no text version after it. The two React Flow diagrams in
Web Explorer got the same kind of text version, generated from their data (Step 8).

The developer: "I love the rule to have a description under each diagram... we need to
introduce this rule for the canonical harness... mb docs-writer or docs principles...".

Today the rule exists only in this project:

- GH-69 plans to add it to the project's `docs/Engineering Guide/Documentation/01 Principles.md`
  in the Document stage (RF-018, RF-022). TD-1 records that the shipped canonical copy is out
  of scope for GH-69.
- The canonical `skills/implementation-harness/canonical/docs/Engineering Guide/Documentation/01 Principles.md`
  requires diagrams first ("Every architecture doc needs at least one Mermaid diagram", l.41,
  l.200). Its length budget (l.31) excludes Mermaid blocks and tables, but it says nothing
  about text equivalents.
- The canonical docs-writer agent (`skills/implementation-harness/canonical/agents/docs-writer/TEMPLATE.md`,
  `INTENT.md`) and `canonical/skills/design/patterns/docs-writer-authoring.md` carry no such
  rule. So every installed project's docs-writer keeps producing diagrams with no text
  equivalent.
- 9 canonical files contain Mermaid blocks, some of them template docs that installed projects
  receive. Those blocks would ship with no text version.

## Impact

Projects that install the harness produce diagram-first docs that fail WCAG 1.1.1 / NFR-A2
for screen-reader users, unless they rediscover this rule. The rule also keeps diagrams honest:
writing the text version exposes diagram errors. GH-69 found two this way, a release runbook
that skips step 7 and a "imported by" edge drawn in the wrong direction.

## Evidence

- GH-69 Steps 10–14 in `docs/Stories/[GH-69] Web Explorer Accessibility Debt/impl/2-report.md`
  (Implementation Notes, RF-018, RF-022, TD-1)
- `scripts/ci/check-diagram-text.mjs` and its tests
- Developer message in the GH-69 session, quoted above

## Suggested direction (uncertain, for triage)

- Canonical `01 Principles.md`, "Diagram and format standards": every Mermaid block is followed
  directly by a `::: details Text version` container (format and content rules as used in
  GH-69). Text-version blocks are exempt from the length budget, like the diagram itself.
- Canonical docs-writer `TEMPLATE.md` / `INTENT.md`: write the text version in the same edit as
  the diagram; describe content, not the picture.
- Decide whether the check script ships with the harness. It is generic: it reads `srcExclude`
  from the docs site config. If it ships, decide how a project without VitePress spells the
  container.
- Add text versions to the 9 canonical files with Mermaid.
- This is a harness change, so it needs a version stamp (`yarn harness:version`) and goes out
  through the release pipeline. Closes TD-1 of GH-69.
