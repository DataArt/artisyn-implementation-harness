---
id: 20916db3
type: Implementation Plan Addendum
title: 'GH-28 — Plan Addendum 1: Populate NFR Concern Docs'
description: Scope changes agreed during Implement and Test that make the NFR interfaces package-only, have launch and patch apply write populated concern docs, and migrate this repo's v1 NFRs
tags: [harness, nfr, non-functional-concerns, patch apply, plan addendum]
generated: { by: process:dev-test, at: 2026-12-08T01:40:00Z }
updated: { by: process:dev-test, at: 2026-12-08T01:40:00Z }
---

# GH-28 — Plan Addendum 1: Populate NFR Concern Docs

[1-plan.md](1-plan.md) stays as approved. This addendum changes it from the points named
below onwards. Each change has an RF row in [2-report.md](2-report.md).

## Why

- **Interface location (RF-28, during Implement).** The developer asked for the interfaces
  to sit in the same layout as the target: `canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/<Group>/`,
  not `Engineering Guide/Documentation/NFR Interfaces/`.
- **Reviewer briefs (RF-29, during Implement).** The developer asked whether dev and design
  reviewers are briefed with the NFRs. They were not, so Step 7b was added.
- **Populated docs, not copies (RF-30, start of Test).** The developer found that patch apply
  copied the interfaces verbatim into the project and never wrote concern docs: "we need to
  populate empty nfrs", "it was copy-pasted as intent, not as populated document".
- **Review fixes (Test).** The package review and the architecture audit found gaps in the new
  apply step and in this repo's migrated docs.

## Decisions

- Interfaces are package-only templates. They are never installed or mapped.
- Launch D.4 and a fixed patch-apply step, "NFR concern docs (4.8.0)", read the interfaces from
  `package:` and write populated concern docs into the active HLD version.
- Patch apply carries targets from flat NFR docs into the concern docs, then retires the flat
  files once nothing is lost.
- This repo's `v1/Non-Functional Concerns/` is migrated: twelve concern docs and `index.md`,
  with developer-confirmed defaults.
- Reviewer briefs in dev and design point at `Non-Functional Concerns/index.md` and the groups.
  The test-stage audit trigger is unchanged.
- While 4.8.0 is unreleased, the GH-28 bundles are superseded by one clean bundle in which the
  interfaces are canonical-only from the start.
- Targets that a static GitHub Pages project site cannot meet are restated (NFR-AR1, NFR-AR2,
  NFR-R3). System Sizing's latency figure is superseded by Web Performance.

## Changes to the plan

- **Solution:** interfaces live in the package at `canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/<Group>/`.
  Projects get populated concern docs in `<v>/Non-Functional Concerns/<Group>/`, from launch or patch apply.
- **AC-7** becomes: D.1 installs `05 NFR Intent.md` Always and never installs or copies the
  interfaces. `war` and `where-we-are` install when Architecture is enabled.
- **AC-12** becomes: the bundle captures the canonical edits; apply removes any installed
  interface copies and their mappings; this repo's v1 NFRs are migrated with every carried ID
  (NFR-1..19, NFR-A1..A21) present once, word for word, and the flat files retired.
- **AC-8:** unchanged. The extra `NFR Interface` graph type added with RF-28 is removed again.
- **New AC-16:** dev and design reviewer briefs name `Non-Functional Concerns/index.md`, the
  whole-folder fallback and the three groups.
- **New AC-17:** patch apply's "NFR concern docs (4.8.0)" step reads the interfaces from
  `package:`, never copies one, writes each missing concern doc after the defaults are confirmed,
  carries and retires flat docs, and removes HLD-root copies and their mappings.

## New steps

| Step | Title                                                         | Done in   |
| ---- | ------------------------------------------------------------- | --------- |
| 7b   | Reviewer briefs read the NFR concern docs                     | Implement |
| 11   | Tests: interfaces are package-only, apply populates NFR docs  | Implement |
| 12   | Canonical: package-only interfaces, launch and apply populate | Implement |
| 13   | Patch: rebuild bundle and re-apply                            | Implement |
| 14   | This repo: populate v1 NFR concern docs, retire flat docs     | Implement |
| 15   | Release: restamp the harness version                          | Implement |
| 16   | Review fixes and bundle supersede                             | Test      |

Verification for each step is recorded in [2-report.md](2-report.md).
