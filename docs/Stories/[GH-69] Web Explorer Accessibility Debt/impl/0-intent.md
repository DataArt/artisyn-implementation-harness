---
type: Dev Intent
title: 'GH-69: Web Explorer Accessibility Debt — Intent'
description: What GH-69 asks for — clear the Web Explorer WCAG 2.2 AA baseline and the Known limitations, then produce the conformance record
tags: [dev, intent, web-explorer, accessibility]
generated: { by: process:dev-context, at: 2026-12-30T16:01:02Z }
updated: { by: process:dev-context, at: 2026-12-30T16:01:02Z }
---

# GH-69: Web Explorer Accessibility Debt — Intent

Ticket [GH-69](https://github.com/DataArt/artisyn-implementation-harness/issues/69) · 2026-12-30 · Sources: [2-report.md → Context Sources](2-report.md#context-sources)

## The problem

Web Explorer does not meet WCAG 2.2 AA today, and we know it. The axe check in
`web-explorer:e2e` passes only because a ratchet baseline holds the known serious
violations: 153 `color-contrast` entries on 18 of 49 pages, plus 4 `nested-interactive`,
17 `target-size` and 7 `label-content-name-mismatch` entries on the Knowledge Flow page.
A Lighthouse run on the landing page (2026-12-30) also reports contrast failures and a
skip link that is "not focusable", even though `e2e/skip-link.spec.ts` passes.
`ACCESSIBILITY.md` lists Known limitations that no ticket covers. Because of all this,
the dated conformance record NFR-A22 asks for cannot be produced. GH-69 supersedes GH-25.

## What better looks like

- The WCAG baseline is empty (or gone with the ratchet code) and the axe spec passes on
  every route and the 404 page.
- Lighthouse on the landing page reports no contrast failure and no skip-link failure.
- The landing terminal animation can be paused.
- Every React Flow and Mermaid diagram has a text equivalent.
- The consent banner leaves a usable reading area on short viewports and never covers
  a focused element in a modal.
- `ACCESSIBILITY.md`, the HLD NFR status rows (A1, A2, A7, A10, A17, A18, A22) and the
  LLD notes that mention baseline entries say what is now true.
- A dated WCAG 2.2 AA conformance record exists.

The ticket groups this into five parts: A contrast, B skip link, C Knowledge Flow
diagram, D Known limitations, E conformance record. After each part the baseline is
regenerated and the smaller file committed.

## Who and what is affected

- Visitors using keyboard, screen readers, low vision or high zoom; anyone on a short
  viewport.
- **Web Explorer** (`apps/web-explorer/`): colour tokens and page palettes, shared
  widgets (terminal scenarios, copy command, hero preview, landing), skip link, Knowledge
  Flow diagram, the Team Adoption Path map, consent banner placement.
- **Web Docs** (`apps/web-docs/`, `docs/`): the Mermaid text equivalents in part D, and
  possibly the palette (see open questions). So the ticket spans two containers.
- **Analytics** (`libs/site-consent`): the consent banner lives in the shared lib that
  both sites bundle, so the banner fix may reach Web Docs too.

Two page names in `ACCESSIBILITY.md` and the old design report are out of date. "Docs
flow" (`/docs-flow/`) is now Knowledge Flow at `/harness/knowledge-flow/`. "Inside the
loop" (`/inside-the-loop/`) is now the Team Adoption Path at
`/cookbook/team-adoption-path/`. Both old paths are retired.

## Out of scope

Nothing stated in the ticket. Web Docs palette changes are an open question, not
assumed in scope.

## Constraints

- Keep the accent hue. The colour change shows on every page.
- Brand colour changes need the developer's review of before/after screenshots before
  they are accepted.
- A fixed rule must leave the baseline in the same change, or the ratchet test fails.
- A green `skip-link.spec.ts` alone does not prove the skip link is fixed; Lighthouse
  must pass too.
- Shared widgets appear on several pages; check every page that reuses them.
- The site is public; no access gate. Region never appears in source or docs.
- The passing shades already used on the Migration and Context Topology pages
  (`#A99FF7` text, `#6A59E8` buttons) are known-good and may be reused.

## Open questions

1. **Web Docs palette.** Should the contrast pass also adjust the palette Web Docs uses,
   or stay within Web Explorer? (The ticket's own open question. Web Docs banner and
   footer already measure at least 5.6:1, checked 2026-12-29.)
2. **Mermaid scope.** About 77 permanent docs under `docs/` (outside Stories) contain
   Mermaid diagrams. Is a text equivalent for every one of them in scope for this
   ticket, or only the diagrams on the published docs site, or a follow-up ticket?
3. **Banner in Web Docs.** The consent banner fix lives in `libs/site-consent`. Is it
   fine that the fix also changes the banner on Web Docs?

### Answers (developer, 2026-12-30, after the intent sign-off)

1. **Web Docs palette:** Web Explorer only. The Web Docs palette stays as it is.
2. **Mermaid scope:** all in this ticket. Every Mermaid diagram in the published docs
   gets a text equivalent in GH-69.
3. **Banner on Web Docs:** yes. One fix in `libs/site-consent`, and the banner behaves
   the same on both sites.
