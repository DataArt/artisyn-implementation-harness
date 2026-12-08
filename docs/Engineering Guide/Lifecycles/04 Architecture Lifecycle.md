---
id: ec3e9fe7
type: Guide
title: Architecture Lifecycle — Audit Commands
description: The periodic audit commands that surface gaps between design, implementation, and documentation
tags: [architecture lifecycle, where-we-are, WAR audit, gap report]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:22Z }
updated: { by: artisyn-harness/4.8, at: 2026-12-08T01:32:40Z }
---

# Architecture Lifecycle — Audit Commands

_Periodic health checks that surface gaps between design, implementation, and documentation._

---

## Intent

The architecture lifecycle runs outside individual tickets. Its job is to keep the team's view of the system accurate: Is the Target Architecture sound? Is the codebase aligned with it? Are the gaps documented?

The output is a dated snapshot that becomes the project's health record over time.

---

## When to use it

| Command               | When                                                                       |
| --------------------- | -------------------------------------------------------------------------- |
| `/where-we-are`       | After a sprint; before a planning session; when "where are we?" is unclear |
| `/war design`         | After major HLD updates; before a design gate for a large feature          |
| `/war implementation` | Quarterly; before a major release; when architectural drift is suspected   |

---

## Commands

| Command                         | What it does                                                                      | Output                                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `/where-we-are [VERSION]`       | Delivery gap report: designed vs implemented vs documented, per container         | `docs/System Architecture (LLD)/where-we-are/<YYYY-MM-DD>-gap-report.md`                   |
| `/war design [VERSION]`         | WAF assessment of the Target Architecture documents — is the design itself sound? | `docs/Target Architecture (HLD)/WAR/<active version>/<YYYY-MM-DD>-design-audit.md`         |
| `/war implementation [VERSION]` | WAF code audit — does the implementation match the Target Architecture?           | `docs/Target Architecture (HLD)/WAR/<active version>/<YYYY-MM-DD>-implementation-audit.md` |

---

## Invariants

**`/where-we-are`:**

- Read `docs/Target Architecture (HLD)/README.md` first to find the active version. Do not hardcode a version name.
- Read the active version's `Non-Functional Concerns/index.md`. Without an index, read every file in the folder, subfolders included.
- Assess three dimensions per container: Designed (exists in HLD), Implemented (code exists), Documented (LLD folder populated). All three checked independently.
- Do not judge LLD quality — only presence. A folder with one file counts as "present".
- Delegate the code scan to the Architect agent — do not scan inline.
- Present the full gap matrix before asking to save. Never auto-save.

**`/war design`:**

- Assess HLD documents only — not the codebase.
- Assess all six WAF pillars, or the one pillar the run is scoped to. Grade each pillar against the targets in its `Well Architected/<Pillar>.md` concern doc. A missing concern doc, or one with no targets, is a finding.
- Grade the Web and Deployment concern docs in their own "Web and Deployment concerns" section. They are not pillars.
- Present findings before saving.
- Save to `WAR/<active version>/` — create the folder if it does not exist. Never overwrite a previous report.

**`/war implementation`:**

- Delegate code scan to the Architect agent.
- Assess all six WAF pillars, or the one pillar the run is scoped to. Grade each pillar against the targets in its `Well Architected/<Pillar>.md` concern doc. A missing concern doc, or one with no targets, is a finding.
- Grade the Web and Deployment concern docs in their own "Web and Deployment concerns" section. They are not pillars.
- Flag any implementation patterns that deviate from HLD without a recorded justification.
- Present findings before saving. Save to `WAR/<active version>/` — create the folder if it does not exist. Never overwrite a previous report.

---

## The audit loop

```
/where-we-are → gap tickets → /dev (fill gaps) → /war implementation → verify alignment
```

Gap tickets produced by audit commands feed back into the Dev lifecycle as regular tickets.
