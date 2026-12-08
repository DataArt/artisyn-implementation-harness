---
id: 41912efe
type: NFR Interface
title: Accessibility — NFR Interface
description: NFR interface — what an Accessibility concern doc must answer for the web front end, with sourced default targets
tags: [NFR interface, non-functional concerns, Web, Accessibility]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Accessibility — NFR Interface

## Purpose

How people with disabilities can perceive, operate and understand the web front
end. It follows the shared contract in [NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- Which conformance level does the front end meet, and which pages are in scope?
- Which legal or contract duties apply (for example a public-sector rule)?
- Can every task be done with a keyboard only, with visible focus?
- Do screen readers get names, roles and states for every control?
- Do text and controls meet contrast minimums in every theme?
- Does the layout still work at 200% zoom and on a narrow screen?
- How are accessibility checks run in CI, and how is manual testing done?

## Applies when

The project has a web front end and the team confirmed the Web group at launch.

## Default targets

Every default is a proposal. Confirm or edit each one for the front end before
publishing. A legal duty may set a different level. Use the stricter one.

| Target            | Default                                      | Unit / conditions                                   | Source                                                                                                  |
| ----------------- | -------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Conformance       | WCAG 2.2 Level AA                            | Every public page and every authenticated task      | [WCAG 2.2](https://www.w3.org/TR/WCAG22/)                                                               |
| Automated checks  | Zero serious or critical axe-core violations | Every page template, in CI, in each supported theme | [axe-core](https://github.com/dequelabs/axe-core)                                                       |
| Text contrast     | At least 4.5:1, or 3:1 for large text        | All text against its background                     | [WCAG 2.2: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)       |
| Non-text contrast | At least 3:1                                 | Control borders, focus indicators, meaningful icons | [WCAG 2.2: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)       |
| Keyboard access   | Every task completes with a keyboard only    | No keyboard traps, focus always visible             | [WCAG 2.2: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)                         |
| Target size       | At least 24 × 24 CSS pixels                  | Pointer targets, with the WCAG exceptions           | [WCAG 2.2: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |

Automated tools find only part of the issues. A zero-violation scan does not prove
WCAG conformance on its own.

## Verification

- Run axe-core (directly or through a test runner) on every page template in CI.
  Fail the build on serious or critical violations.
- Do a manual keyboard pass and a screen reader pass on the key tasks each release.
  Record the browser and assistive technology used.
- Check theme tokens for contrast ratios. The Design System interface covers this
  at the token level.
- Keep a dated conformance record that lists any known failures.

## Tradeoffs

- Manual testing takes time each release. Focus it on the key tasks.
- Some visual styles (low-contrast brand colours, tiny icons) need to change.
- Custom controls cost more to make accessible than native HTML elements.
