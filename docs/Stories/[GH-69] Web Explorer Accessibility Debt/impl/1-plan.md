---
type: Implementation Plan
title: 'GH-69: Web Explorer Accessibility Debt — Plan'
description: How GH-69 clears the Web Explorer WCAG baseline, the Lighthouse failures and the Known limitations, and adds text versions to every diagram
tags: [dev, plan, web-explorer, web-docs, accessibility]
generated: { by: process:dev-plan, at: 2026-12-30T16:10:00Z }
updated: { by: process:dev-plan, at: 2026-12-30T16:16:45Z }
---

# GH-69: Web Explorer Accessibility Debt — Plan

| Field   | Value                                        |
| ------- | -------------------------------------------- |
| Ticket  | GH-69                                        |
| Intent  | [0-intent.md](0-intent.md)                   |
| Branch  | `feat/gh-69-web-explorer-accessibility-debt` |
| Created | 2026-12-30                                   |

## Solution

The work fixes the causes, not the checks. Three containers are touched. **Web
Explorer** gets token-level contrast fixes, a skip-link target, a rebuilt Knowledge Flow
node, a pause control on the hero terminal and text versions of its two React Flow
diagrams. **Analytics** (`libs/site-consent`) gets a compact banner on short viewports
and keeps focus clear of the banner; both sites pick that up. **Web Docs** gets a text
version after each of the 110 Mermaid blocks in the 76 published docs, plus a check that
keeps it that way. Two gates get stricter so that the result stays true. Lighthouse
starts asserting its accessibility category on every route. When the last fix lands,
the WCAG ratchet and its baseline file are removed, so the axe spec demands zero
serious or critical violations. Data flow and container boundaries do not change.

```mermaid
flowchart LR
    TOK["styles.css :root\naccent / text / button tokens"]:::changed --> WID["Shared widgets\nterminal, copy, hero, landing"]:::changed
    TOK --> PAL["Page palettes\nTeam Adoption Path, comic, Knowledge Flow"]:::changed
    LIB["libs/site-consent\ncompact banner, focus clear"]:::changed --> WE["Web Explorer pages"]:::existing
    LIB --> WD["Web Docs pages"]:::existing
    WID --> WE
    PAL --> WE
    MD["docs/**/*.md\nMermaid + ::: details Text version"]:::changed --> WD
    CHK["check-diagram-text\n(web-docs:test)"]:::gate -.-> MD
    AXE["agent-accessibility spec\nzero violations, no baseline"]:::gate -.-> WE
    LH["lighthouse.mjs\n+ accessibility category"]:::gate -.-> WE

    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
    classDef existing fill:#2C3E50,stroke:#1A252F,color:#fff
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
```

Decisions taken while planning:

- **Accent hue stays.** `--accent` `#7C6CF0` stays as the fill and border colour. A new
  `--accent-ink` token (accent-coloured text; a lighter shade of the same hue, at least
  4.5:1 on its rendered background; `#A99FF7` is the known-good candidate) replaces the
  accent wherever it is text. The name keeps it apart from `--accentText`, which means
  text _on_ the accent (RF-002). `--harness-tone` becomes `var(--accent-ink)`, so the
  value lives once (RF-003). White-on-accent buttons move to `--accent-strong` `#6A59E8` (4.99:1). `--subtle`
  gets lighter until it reaches 4.5:1 on `--surface2` (it measures 4.46:1 today).
- **Skip link target.** Every `<main>` (29 of them) gets `id="main"` and `tabIndex={-1}`,
  so the `#main` href resolves without JavaScript. Nothing links to the landing page's
  `#top`, so it is replaced (RF-020).
- **Mermaid text version format.** A VitePress `::: details Text version` container
  directly after each Mermaid block. It is collapsible (NFR-A2 allows that) and plain
  Markdown, so it needs no plugin. A Node check in `web-docs:test` fails on a published
  Mermaid block with no text version after it.
- **Ratchet removal.** AC-1 allows "empty or removed". Removing `wcag-baseline.json` and
  the ratchet code is the stricter choice: any new violation fails at once.
- **Conformance record and doc updates** (part E and the doc AC) are written in the
  Document stage, from the Test stage's results, because they describe the finished state.
  The Document stage also adds the text-version rule to `docs/Engineering Guide/Documentation/01 Principles.md`
  and exempts those blocks from the line budget. The shipped canonical copy of that file
  and the canonical template docs are harness scope; they stay unedited here, with a
  follow-up (RF-018).
- **Lighthouse pass rule.** An accessibility audit fails when its score is 0 and its
  display mode is not `manual`, `notApplicable` or `informative`, the same rule the SEO
  and agent checks use (RF-014).
- **Banner height variable.** `--artisyn-consent-height` is a runtime measurement the
  lib publishes, not a design token; no new `--consent-*` input is added, so both apps'
  token maps stay as they are (RF-004, RF-006).

## Acceptance Criteria

- [ ] `AC-1` — `apps/web-explorer/e2e/wcag-baseline.json` and its ratchet code are gone; `yarn nx run web-explorer:e2e` passes, and the WCAG 2.2 AA axe case asserts zero serious or critical violations on all 48 routes and the 404 page
- [ ] `AC-2` — `yarn nx run web-explorer:lighthouse` runs the accessibility category under the pass rule above and passes on every route, with no `color-contrast` and no `skip-link` failure on `/`; any audit deferred at Step 2 is named in `2-report.md` with the developer's decision
- [ ] `AC-3` — `e2e/skip-link.spec.ts` passes on every route, and `#main` resolves to the page's `<main>` with JavaScript off
- [ ] `AC-4` — the landing hero terminal has a visible, keyboard-operable Pause/Play control; a paused terminal reveals no new lines (e2e)
- [ ] `AC-5` — `/harness/knowledge-flow/` has no `nested-interactive`, `target-size` or `label-content-name-mismatch` violation, and every node and chip still selects its artifact by mouse and keyboard (e2e)
- [ ] `AC-6` — the Knowledge Flow and Team Adoption Path React Flow diagrams each have an adjacent text version that lists their nodes and connections, present in the exported HTML with JavaScript off (e2e)
- [ ] `AC-7` — `yarn nx run web-docs:test` includes the diagram-text check and it passes: each of the 110 Mermaid blocks in published docs has a `::: details Text version` after it, and the Web Docs build renders them
- [ ] `AC-8` — at 320×256 px the consent banner takes at most 40% of the viewport height and its buttons stay reachable: on Web Explorer by e2e, on Web Docs by a recorded manual check in the preview (RF-010)
- [ ] `AC-9` — with the banner shown, a focused element at the bottom of an open Web Explorer modal is not covered by the banner (e2e, rect check)
- [ ] `AC-10` — the accent hue is unchanged, and the developer approved before/after screenshots of every changed page palette (recorded in `2-report.md`)
- [ ] `AC-11` — the Web Docs palette is unchanged (`apps/web-docs/.vitepress/theme/` has no colour diff)
- [ ] `AC-12` — these match the new state (Document stage, RF-015): `ACCESSIBILITY.md` Known limitations; in `Accessibility.md` the intro, the A1, A2, A7, A8, A10, A12, A17, A18 and A22 rows, the Flows diagram and the `wcag-baseline` tag; the Web Explorer HLD guarantee and Lighthouse gate rows and NFR-18's verification; the Design System consent row (the height output and the new raw values in the DS3 gap); the Analytics HLD and LLD; the Web Docs HLD key paths; the Web Explorer LLD notes and `04. Test Targets.md`; `apps/web-explorer/README.md`; `07 Terminology.md`; `01 Principles.md` (the text-version rule and its line-budget exemption); the `web-explorer` agent files for Claude, Codex and Pi
- [ ] `AC-13` — a dated WCAG 2.2 AA conformance record exists and lists any remaining known failures (Document stage)
- [ ] `AC-14` — `web-explorer` and `web-docs` `build`, `typecheck`, `lint` and `test` pass, and so do `site-consent` `test`, `typecheck` and `lint`
- [ ] `AC-15` — a VoiceOver spot check of the changed interactive parts (Knowledge Flow nodes, hero Pause, banner on a short viewport) passes, recorded by the developer (NFR-A20)

## Steps

```mermaid
flowchart LR
    S1["1 Tests"] --> S2["2 Lighthouse gate"]
    S1 --> S3["3 Skip link"]
    S1 --> S4["4 Tokens + widgets"]
    S4 --> S5["5 Page palettes"]
    S5 --> S6["6 Knowledge Flow nodes"]
    S4 --> S7["7 Hero pause"]
    S6 --> S8["8 React Flow text"]
    S7 --> S9["9 Banner (lib)"]
    S10["10 Mermaid check"] --> S11["11 Mermaid text HLD"]
    S10 --> S12["12 Mermaid text LLD"]
    S10 --> S13["13 Mermaid text Harness"]
    S10 --> S14["14 Mermaid text Eng Guide"]
    S2 --> S15["15 Remove ratchet"]
    S3 --> S15
    S7 --> S15
    S8 --> S15
    S9 --> S15
```

Shared files make some independent steps run in sequence. Steps 3, 4, 5 and 6 each
rewrite `wcag-baseline.json`. Steps 4 and 7 share `src/styles.css`. Steps 5, 6 and 8
share the Knowledge Flow files. Step 9 also edits `src/styles.css`
(`.modal-backdrop`), so it runs after Step 7. Steps 10 to 14 share no file with the Web
Explorer steps or with each other, so they can run beside them.

**Mid-step stop (decision):** the colour review for AC-10 is at the end of Step 5. It
shows before/after screenshots of every changed page for Steps 4 and 5 together.

### Step 1 — Tests: red cases for the Web Explorer outcomes

**Changes:**

- `apps/web-explorer/e2e/skip-link.spec.ts` — a case per route that `#main` resolves to `<main>` with JavaScript off (AC-3); type e2e, Playwright
- `apps/web-explorer/e2e/agent-accessibility.spec.ts` — add the axe `skip-link` rule to the checked rules (AC-2, AC-3)
- `apps/web-explorer/e2e/hero-pause.spec.ts` — new: a Pause/Play control exists on `/`, is keyboard operable, and a paused terminal adds no lines (AC-4)
- `apps/web-explorer/e2e/knowledge-flow.spec.ts` — new: every node and chip selects its artifact by click and by Enter/Space (AC-5), and a text version lists the nodes (AC-6); the same text-version case for the Team Adoption Path hub map
- `apps/web-explorer/e2e/consent.spec.ts` — at 320×256 the banner is at most 40% of the viewport height (AC-8); a focused element at the bottom of an open modal does not intersect the banner (AC-9)
- `apps/web-explorer/scripts/lighthouse.test.mjs` — `evaluate()` reports a failed accessibility audit as a violation (AC-2); type unit, `node --test`

**Verification:**

> Run: `yarn nx run web-explorer:test` and `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: the suites run; the new cases fail for the expected reasons (no `#main`, no pause control, nested chips or no text version, banner too tall or covering focus, accessibility audits not evaluated); every existing case still passes

### Step 2 — Web Explorer: Lighthouse accessibility gate

**Depends on:** Step 1

**Changes:**

- `apps/web-explorer/scripts/lighthouse.mjs` — add `accessibility` to `onlyCategories`; `evaluate()` fails on each failed accessibility audit; the summary prints the accessibility score

**Verification:**

> Run: `yarn nx run web-explorer:test`
> Expected: the Step 1 Lighthouse unit case passes
>
> Run: `yarn nx run web-explorer:lighthouse` (all routes)
> Expected: it runs the accessibility category; every failing accessibility audit per route is listed in `2-report.md`. Failures the ticket's parts cover (contrast, skip link, Knowledge Flow) turn green in later steps
>
> Mid-step stop (decision), only when other audits fail: fix them inside this ticket, or defer each named audit as a TD row (RF-014)

### Step 3 — Web Explorer: skip link target

**Depends on:** Step 1

**Changes:**

- Every route's `<main>` (29 under `src/`, including `not-found.tsx` and the Team Adoption Path layout) — `id="main"` and `tabIndex={-1}`; `Landing.tsx` replaces the unused `id="top"`
- `src/components/SkipLink.tsx` — target `#main` by id; keep the focus-and-scroll handler
- `e2e/wcag-baseline.json` — regenerated

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e -- skip-link agent-accessibility`
> Expected: the skip-link cases pass on every route, including the new no-JavaScript case
>
> Run: `yarn nx run web-explorer:lighthouse -- --routes /`
> Expected: no `skip-link` failure

### Step 4 — Web Explorer: contrast tokens and shared widgets

**Depends on:** Step 1

**Changes:**

- `src/styles.css` `:root` — add `--accent-ink`, point `--harness-tone` at it, lighten `--subtle`, use `--accent-strong` for primary buttons; replace accent-as-text uses with `--accent-ink`, and the raw `#A99FF7` / `#6A59E8` literals in the rules this step touches with the tokens. Leftover literals are listed as NFR-DS3 debt (RF-003)
- Each changed pair is measured on its composited background (selected and active states included), not only on the four surface tokens (RF-005)
- `src/components/TerminalScenarios.tsx`, `src/components/CopyCommand.tsx`, `src/views/landing/HeroPreview.tsx`, `src/views/landing/Landing.tsx` and their styles — the 10 Lighthouse elements in the ticket (`.demo-mode-tag`, `.demo-topline`, `.terminal-input`, `.scenario-terminal`, `.mode-btn.is-active`, `.step-bullet.current`, `.step-row.selected`, `.button-primary`, `.model-num` and its card, `.copy-btn`)
- `e2e/wcag-baseline.json` — regenerated
- Screenshots of `/`, `/agents/`, `/get-started/` and `/harness/operational-graph/` before and after, saved to the scratchpad for the Step 5 review

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e -- agent-accessibility`
> Expected: no `color-contrast` entry left for `/`, `/agents/`, `/get-started/` or `/harness/operational-graph/` in the regenerated baseline, and the ratchet passes
>
> Run: `yarn nx run web-explorer:lighthouse -- --routes /`
> Expected: no `color-contrast` failure on `/`

### Step 5 — Web Explorer: page palettes and colour review

**Depends on:** Step 4

**Changes:**

- `src/views/cookbook/team-adoption-path/team-adoption-path.css` and the topic pages' colours — the Team Adoption Path hub and its 10 topics
- The comic page palette, the Knowledge Flow page palette (`knowledgeFlow.css`) and the 404 page
- `e2e/wcag-baseline.json` — regenerated; no `color-contrast` entry left on any page
- Before/after screenshots of every changed page

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e -- agent-accessibility`
> Expected: the regenerated baseline holds no `color-contrast` entry, and the ratchet passes
>
> If the final `--accent-ink` shade differs from `#A99FF7`, the screenshot set also covers the pages that use `--harness-tone` (article, concept, rings and adoption-journey styles; RF-024)
>
> Developer decision (AC-10): review the before/after screenshots of Steps 4 and 5 and approve the colours, or name the changes

### Step 6 — Web Explorer: Knowledge Flow nodes

**Depends on:** Step 5

**Changes:**

- `src/views/harness/knowledge-flow/ArtifactNode.tsx` — the node becomes a non-interactive container that holds one title button plus sibling chip buttons (real `<button>`s, not `role="button"` spans nested inside the node button); accessible names start with the visible text
- `src/views/harness/knowledge-flow/knowledgeFlow.css` — every chip and tour segment at least 24×24 px
- `src/views/harness/knowledge-flow/KnowledgeFlow.tsx` — keyboard selection and focus order for the new structure
- `e2e/wcag-baseline.json` — regenerated; no entry left for `/harness/knowledge-flow/`

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e -- knowledge-flow agent-accessibility`
> Expected: the Step 1 selection cases pass; no baseline entry left for the page

### Step 7 — Web Explorer: hero terminal pause

**Depends on:** Step 4

**Changes:**

- `src/views/landing/HeroPreview.tsx` — a Pause/Play button in the top line (`aria-pressed`, visible label), which stops the timer; reduced motion still shows the full run
- `src/styles.css` — the button's style, from tokens, at least 24×24 px

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e -- hero-pause agent-accessibility`
> Expected: the hero-pause cases pass, with no new axe violation, and the build's bundle-budget line for `/` stays under 300 KB gzip

### Step 8 — Web Explorer: text versions of the React Flow diagrams

**Depends on:** Step 6

**Changes:**

- `src/views/harness/knowledge-flow/KnowledgeFlow.tsx` — a collapsible "Text version" after the diagram, generated from `scene.json`: each artifact, its stage and its connections
- `src/views/cookbook/team-adoption-path/TeamAdoptionPathHub.tsx` — the same, generated from its `nodes` data and rendered outside the `ssr: false` map import, so it is in the exported HTML (RF-001)
- `e2e/knowledge-flow.spec.ts` — the text-version cases also run with JavaScript off

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e -- knowledge-flow agent-accessibility`
> Expected: the text-version cases pass on both pages, with JavaScript on and off

### Step 9 — Analytics: banner on short viewports and focus clear

**Depends on:** Step 7 (it shares `src/styles.css` with Steps 4 and 7; RF-021)

**Changes:**

- `libs/site-consent/src/banner.css.ts` — under a short-viewport media query, a compact layout capped at 40vh that scrolls inside
- `libs/site-consent/src/banner.ts` — beside the existing `reserve()` (which already sets scroll padding and body padding) also set `--artisyn-consent-height` on `<html>`, and remove it in `hide()`; no second scroll-padding writer (RF-007). No new `--consent-*` input token (RF-004)
- `apps/web-explorer/src/styles.css` (`.modal-backdrop`) — `padding-bottom: calc(40px + var(--artisyn-consent-height, 0px))`, so the modal box ends above the banner (RF-006, RF-008)
- `libs/site-consent/src/consent.test.ts` — cases for the height variable and its removal on choice

**Verification:**

> Run: `yarn nx run site-consent:test && yarn nx run site-consent:typecheck && yarn nx run site-consent:lint`
> Expected: passes, including the new cases
>
> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e -- consent`
> Expected: the AC-8 and AC-9 cases pass
>
> Manual check (AC-8, Web Docs half): `yarn nx run web-docs:build`, open a docs page at 320×256 in the preview, and record the result
> Expected: the banner is at most 40% of the height and its buttons are reachable

### Step 10 — Web Docs: diagram text check

**Depends on:** none

**Changes:**

- `scripts/ci/check-diagram-text.mjs` — scans the published docs (`docs/`, minus `Stories/**`, the same as `srcExclude`); fails on a Mermaid block with no `::: details Text version` container directly after it; prints file and line
- `scripts/ci/check-diagram-text.test.mjs` — unit cases: pass, missing, a container that is not directly after, an excluded path, a Mermaid fence inside a four-backtick fence (not counted), an indented fence; plus a case that fails when the exclude list differs from `srcExclude` in `apps/web-docs/.vitepress/config.ts` (RF-012)
- `apps/web-docs/project.json` — add the test and the check to the `test` target, and `{workspaceRoot}/scripts/ci/check-diagram-text*.mjs` to `namedInputs.default`, so the cache sees edits (RF-011)

**Verification:**

> Run: `node --test scripts/ci/check-diagram-text.test.mjs`
> Expected: passes
>
> Run: `yarn nx run web-docs:test`
> Expected: fails and lists the 110 blocks that have no text version (red until Steps 11 to 14)

### Step 11 — Docs: Mermaid text versions in Target Architecture (HLD)

**Depends on:** Step 10

**Changes:**

- `docs/Target Architecture (HLD)/` (22 files) — a `::: details Text version` after each Mermaid block, written by `@docs-writer` under the plain-language rules. It gives the diagram's content in short sentences or a list (nodes, how they connect, what the colours mean), not a description of the picture

**Verification:**

> Run: `node scripts/ci/check-diagram-text.mjs --dir "docs/Target Architecture (HLD)"`
> Expected: zero findings for that folder
>
> Reviewer check: spot-read three text versions against their diagrams
>
> Each edited doc gets its `updated` frontmatter bumped, then `node docs/.og/cli.mjs index --dir . --doc <path>` (RF-019)

### Step 12 — Docs: Mermaid text versions in System Architecture (LLD)

**Depends on:** Step 10

**Changes:**

- `docs/System Architecture (LLD)/` (18 files) — a `::: details Text version` after each Mermaid block, written by `@docs-writer` under the plain-language rules. It gives the diagram's content in short sentences or a list (nodes, how they connect, what the colours mean), not a description of the picture

**Verification:**

> Run: `node scripts/ci/check-diagram-text.mjs --dir "docs/System Architecture (LLD)"`
> Expected: zero findings for that folder
>
> Reviewer check: spot-read three text versions against their diagrams
>
> Each edited doc gets its `updated` frontmatter bumped, then `node docs/.og/cli.mjs index --dir . --doc <path>` (RF-019)

### Step 13 — Docs: Mermaid text versions in Harness

**Depends on:** Step 10

**Changes:**

- `docs/Harness/` (25 files) — a `::: details Text version` after each Mermaid block, written by `@docs-writer` under the plain-language rules. It gives the diagram's content in short sentences or a list (nodes, how they connect, what the colours mean), not a description of the picture

**Verification:**

> Run: `node scripts/ci/check-diagram-text.mjs --dir "docs/Harness"`
> Expected: zero findings for that folder
>
> Reviewer check: spot-read three text versions against their diagrams
>
> Each edited doc gets its `updated` frontmatter bumped, then `node docs/.og/cli.mjs index --dir . --doc <path>` (RF-019)

### Step 14 — Docs: Mermaid text versions in Engineering Guide

**Depends on:** Step 10

**Changes:**

- `docs/Engineering Guide/` and any root-level docs (11 files) — a `::: details Text version` after each Mermaid block, written by `@docs-writer` under the plain-language rules. It gives the diagram's content in short sentences or a list (nodes, how they connect, what the colours mean), not a description of the picture

**Verification:**

> Run: `node scripts/ci/check-diagram-text.mjs --dir "docs/Engineering Guide"` (and the root-level docs)
> Expected: zero findings for that folder
>
> Reviewer check: spot-read three text versions against their diagrams
>
> Each edited doc gets its `updated` frontmatter bumped, then `node docs/.og/cli.mjs index --dir . --doc <path>` (RF-019)
>
> Run: `yarn nx run web-docs:test && yarn nx run web-docs:build`
> Expected: zero findings across the published docs, and the build renders the containers as `<details>`

### Step 15 — Web Explorer: remove the WCAG ratchet

**Depends on:** Steps 2, 3, 7, 8, 9

**Changes:**

- `apps/web-explorer/e2e/wcag-baseline.json` — deleted
- `apps/web-explorer/e2e/agent-accessibility.spec.ts` — remove the baseline read, update mode and ratchet; assert zero serious or critical WCAG violations per route. The `AGENT_RULES` case stays as it is (RF-017)

**Verification:**

> Run: `yarn nx run web-explorer:build && yarn nx run web-explorer:e2e`
> Expected: every case passes on all 48 routes and the 404 page
>
> Run: `yarn nx run web-explorer:lighthouse`
> Expected: every route passes, including the accessibility category
>
> Run: `yarn nx run web-explorer:typecheck && yarn nx run web-explorer:lint && yarn nx run web-explorer:test`
> Expected: passes
