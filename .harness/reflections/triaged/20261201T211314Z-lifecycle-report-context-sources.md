---
status: triaged
triaged: 2026-12-01T23:10:00Z
candidate: .harness/evolve/20261201T230700Z-dev-report-context-sources/
triage_note: design part archived; Design Report Evidence table already records sources
timestamp: 2026-12-01T21:13:14Z
ticket: GH-43
---

## Observation

While reviewing GH-43, the developer asked for the implementation report and possibly the design report to record which documents were gathered or consulted during Context Gathering. GH-43 lists sources in its separate intent and records a few context facts in Implementation Notes. The implementation report template has no section for those sources. The design report already has Context and Evidence sections. Its Context section records resolved settings.

## Suggested direction

Record the source links consulted during Context Gathering and what each supplied. Capture gaps, unavailable sources, and the graph or search path when they affect what was found. Check whether Design can reuse its Evidence section, and link from the report to sources already captured in the intent.

- [GH-43 intent sources](<../../docs/Stories/[GH-43] Plain English in Generated Docs/impl/0-intent.md#sources>)
- [Implementation report template](../../.agents/skills/dev/templates/report.md)
- [Design report template](../../.agents/skills/design/templates/report.md)
