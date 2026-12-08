---
id: a092d146
type: NFR Interface
title: Design System — NFR Interface
description: NFR interface — what a Design System concern doc must answer about consistent colours, type, spacing and components, with sourced default targets
tags: [NFR interface, non-functional concerns, Web, Design System]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Design System — NFR Interface

## Purpose

How the web front end keeps colours, type, spacing and components consistent across
pages and themes. It follows the shared contract in
[NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- Where do design tokens live, and is there one source of truth?
- Which format do tokens use, and how do they reach the code?
- Which themes exist (light, dark, high contrast), and do they cover the same tokens?
- Are colour token pairs checked for contrast?
- Which components are shared, and who owns changes to them?
- How is a raw value (a hard-coded colour or size) caught before it ships?

## Applies when

The project has a web front end and the team confirmed the Web group at launch.

## Default targets

Every default is a proposal. Confirm or edit each one for the front end before
publishing.

| Target                  | Default                                              | Unit / conditions                                    | Source                                                                                                                                                                                     |
| ----------------------- | ---------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Single token source     | One token file set, in the W3C Design Tokens format  | All colours, type, spacing and radius values         | [W3C Design Tokens Community Group](https://www.designtokens.org/)                                                                                                                         |
| Theme parity            | Every theme defines every semantic token             | Checked on each change to the token source           | [W3C Design Tokens Community Group](https://www.designtokens.org/)                                                                                                                         |
| Contrast-checked tokens | Text pairs at least 4.5:1, UI pairs at least 3:1     | Every foreground and background pair, in every theme | [WCAG 2.2: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |
| No raw values           | Zero hard-coded colours or sizes in component styles | Enforced by a lint rule in CI                        | [W3C Design Tokens Community Group](https://www.designtokens.org/)                                                                                                                         |

## Verification

- Show the single token source and the build step that turns it into code.
- Run a script that compares the token names in each theme. Any missing token fails.
- Run a contrast check over every declared pair in every theme. Record the lowest
  ratio per theme.
- Run the raw-value lint rule in CI and report the count, which should be zero.

## Tradeoffs

- One token source adds a build step and some up-front naming work.
- A strict no-raw-values rule slows one-off experiments. Allow a marked exception
  that expires.
- Extra themes multiply the contrast and parity checks.
