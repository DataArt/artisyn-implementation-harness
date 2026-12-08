---
id: 9b5b6d5e
type: Dev Intent
title: 'GH-28: Structured Non-Functional Concerns with best-practice defaults — Intent'
description: What GH-28 asks for, who it affects, its edges and what is still open
tags: [harness, nfr, non-functional-concerns, launch, intent]
generated: { by: process:dev-context, at: 2026-12-07T23:05:00Z }
updated: { by: process:dev-context, at: 2026-12-08T00:10:00Z }
---

# GH-28: Structured Non-Functional Concerns with best-practice defaults — Intent

Ticket [GH-28](https://github.com/DataArt/artisyn-implementation-harness/issues/28) · 2026-12-07 · Sources: [2-report.md § Context Sources](2-report.md#context-sources)

## Problem

A project that installs the harness gets thin Non-Functional Concerns. Launch writes
one `Non-Functional Concerns/<Pillar>.md` per Well-Architected pillar, and only when
a framework is chosen (Q11). If Q11 is None, nothing is written. Concerns that are
not cloud pillars have no home: accessibility, web performance, agent readiness,
design system, environment variable handling, pipeline security. In the ticket's
words, a project gets "a single requirements list" instead of a structure.

This repo shows the gap: its own folder is one long `Requirements.md` that mixes
security, operations, performance and discoverability, plus `Accessibility.md`
added by hand.

## What better looks like

The canonical harness defines a structured set of concerns, and launch creates and
populates it in the new project. The ticket proposes three groups:

- **Cloud**: one Well-Architected page per pillar.
- **Web Vitals**: accessibility, performance (LCP, TBT), agents, design system, and so on.
- **Deployment**: environment variable management, pipeline security (static analysers and similar).

Each concern starts with best-practice target values, so a new project has sensible
targets on day one instead of an empty page.

Done, per the ticket: the structure and its defaults are agreed, and launch creates
and populates it.

## Who and what is affected

- **Teams adopting the harness**: they get the structure at launch.
- **Harness package** `skills/implementation-harness/`: launch docs step
  (`references/launch/01c-launch-docs.md` D.4), launch questions Q8/Q11, the
  canonical `Documentation/05 NFR Intent.md` and `02 Structure.md`, and any skill
  that reads NFR docs (`war`, `where-we-are`, `design` frame, `dev` document).
- **HLD containers**: Implementation Harness E2E (its tests cover launch and the
  canonical templates) and Harness Release Pipeline (version stamp). The canonical
  package itself has no HLD container of its own; it is product-track content
  (`docs/Harness/`).

## Out of scope

- Restructuring this repo's own `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/`
  content (`Requirements.md`, `Accessibility.md`). GH-28 changes the canonical harness
  only; migrating this repo's folder is a follow-up ticket (developer, 2026-12-08).
- A separate `/design` run: the developer judged there is not much to design and closed
  the open questions in the sign-off.

## Constraints

- Projects with no web front end or no cloud must still get a sensible result, with no
  irrelevant groups forced on them (ticket edge case).
- The installed `05 NFR Intent.md` today says never invent budgets, and launch D.4
  says "never adopt arbitrary default numbers". Any defaults must fit with that, or
  that rule changes on purpose (decision 2).
- Harness conventions: harness branches run `yarn harness:version` before the PR, and
  canonical changes are tested in Implementation Harness E2E.

## Decisions from the sign-off

The developer closed the open questions on 2026-12-08. These settle the first
acceptance criterion ("structure and defaults agreed").

1. **No design run.** Settle the structure here and plan against it.
2. **Defaults are proposals.** Each best-practice default ships with its source (for
   example web.dev, WCAG 2.2, OWASP). Launch shows them, and the team confirms or edits
   them before they become requirements. This keeps the "no silent targets" rule in
   `05 NFR Intent.md` and replaces "never adopt arbitrary default numbers".
3. **Three groups.**
   - **Cloud**: one page per Well-Architected pillar of the selected framework.
   - **Web**: Accessibility, Performance (Core Web Vitals LCP/INP/CLS, plus TBT in the
     lab), Agent Readiness (WebMCP, `llms.txt`, crawlability), Design System (tokens,
     theming).
   - **Deployment**: Environment and Secrets, Pipeline Security (static analysis,
     dependency and secret scanning, provenance).
4. **Detect, then confirm.** Launch detects whether the repo has a web front end and
   cloud infrastructure, proposes the group set, and the developer confirms it in the
   existing question flow (Q11 extended). Cloud is skipped when Q11 is None.
5. **Canonical only, then roll out.** The last steps of the ticket are: `patch prepare`,
   `patch apply` into this repo, then a version bump with `yarn harness:version` once
   tests pass, then the release. The release runs through the existing lane, after
   merge and reviewer approval of the `release` environment; the developer triggers it.

## Open questions

None.

## Addendum — Plan, 2026-12-08

During Plan the developer changed decisions 3 and 4. The original answers above stay
as the record; these supersede them.

- **"Cloud" becomes "Well Architected".** Its six pillars apply to any system, cloud
  or on-prem: Operational Excellence, Security, Reliability, Performance Efficiency,
  Cost Optimization, Sustainability. Launch writes them for every project.
- **Q11 only picks the vocabulary.** The framework (AWS, Azure, GCP or generic) sets
  names and reference links. Q11 = None means generic pillars, never a skip. Q11b
  confirms only the Web and Deployment groups.
- **Concern docs are defined upfront as interfaces.** Each concern has its own
  installed interface under `Engineering Guide/Documentation/NFR Interfaces/<Group>/`.
  The interface says what the doc must answer and gives the sourced defaults. This
  replaces the single defaults catalog.
- **`war` and `where-we-are` install whenever the Architecture lifecycle is on**,
  no longer only when Q11 is not None.
