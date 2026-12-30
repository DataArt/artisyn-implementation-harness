---
id: ba2f9114
type: Non-Functional Requirements
title: Design System
description: 'Design-token targets for Web Explorer and Web Docs: token source, theme parity, raw-value lint, and the shared consent banner tokens'
tags:
  [
    nfr,
    design system,
    design tokens,
    css custom properties,
    theme,
    web-explorer,
    web-docs,
    consent-banner,
  ]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Design System

Each web container keeps its colours, type and spacing in one token source, and component styles must use tokens, not raw values. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These targets govern the styles of Web Explorer and Web Docs.

| Question                     | Answer                                                                                                                                                                                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where tokens live            | Web Explorer: CSS custom properties in the `:root` block of `apps/web-explorer/src/styles.css`. Web Docs: the VitePress default theme variables, with overrides in `apps/web-docs/.vitepress/theme/`                                                                                    |
| Token format                 | CSS custom properties. The W3C Design Tokens format is optional                                                                                                                                                                                                                         |
| Shared consent banner        | `libs/site-consent` reads `--consent-bg`, `--consent-fg`, `--consent-border`, `--consent-accent` and `--consent-focus`. Each app maps them from its own token source: Web Explorer in its `:root` block, Web Docs in `theme/custom.css` from VitePress tokens, which covers both themes |
| Themes                       | Web Explorer has one dark theme. Web Docs has the VitePress light and dark themes                                                                                                                                                                                                       |
| Contrast of token pairs      | Required by NFR-A1 in [Accessibility](Accessibility.md)                                                                                                                                                                                                                                 |
| Shared components and owners | Web Explorer components live in `apps/web-explorer/src/components/`; `.github/CODEOWNERS` names the owner                                                                                                                                                                               |
| How a raw value is caught    | Target: a lint rule in CI (NFR-DS3). No such rule exists today                                                                                                                                                                                                                          |

```mermaid
flowchart LR
    TOKENS["Token source\nCSS custom properties"]:::source
    COMP["Component styles"]:::pages
    LINT["Raw-value lint rule\ntarget, not in place\n(NFR-DS3)"]:::target
    CONTRAST["Contrast check\n(NFR-A1)"]:::gate

    TOKENS --> COMP
    TOKENS --> CONTRAST
    COMP -.-> LINT

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef target fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
```

::: details Text version

- The token source is CSS custom properties. Component styles use the tokens.
- The contrast check (NFR-A1) checks the tokens.
- A raw-value lint rule on component styles (NFR-DS3) is a target, not in place.

:::

## Requirements

Targets [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md). Contrast-checked tokens are covered by NFR-A1 and not repeated here.

| ID      | Target              | Value                                                        | Unit / conditions                            | Source                                                             |
| ------- | ------------------- | ------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------ |
| NFR-DS1 | Single token source | One token source per web container, as CSS custom properties | All colours, type, spacing and radius values | [W3C Design Tokens Community Group](https://www.designtokens.org/) |
| NFR-DS2 | Theme parity        | Every theme defines every semantic token                     | Checked on each change to the token source   | [W3C Design Tokens Community Group](https://www.designtokens.org/) |
| NFR-DS3 | No raw values       | Zero hard-coded colours or sizes in component styles         | Enforced by a lint rule in CI                | [W3C Design Tokens Community Group](https://www.designtokens.org/) |

## Verification

| ID      | Method                                                  | Pass criteria                                            |
| ------- | ------------------------------------------------------- | -------------------------------------------------------- |
| NFR-DS1 | Inspect each container's token source                   | All token values are declared in one place per container |
| NFR-DS2 | Compare token names across the themes of each container | No theme misses a token                                  |
| NFR-DS3 | Run the raw-value lint rule in CI                       | Zero findings                                            |

## Current evidence

| ID      | Evidence (checked 2026-12-08)                                                                                                                                                                                                                                                                                |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NFR-DS1 | Web Explorer declares its tokens in the `:root` block of `apps/web-explorer/src/styles.css`                                                                                                                                                                                                                  |
| NFR-DS3 | Not yet met. No lint rule checks for raw values, and 50 lines of `styles.css` outside the `:root` block carry hex colour literals                                                                                                                                                                            |
| NFR-DS3 | Known gap, accepted 2026-12-29 (GH-64): `libs/site-consent/src/banner.css.ts` keeps hex fallbacks and raw sizes (15px font, 8px radius, 16px padding, 40px min-height) outside both apps' token sources. The colours in use come from each app's tokens; the hex values apply only where an app maps nothing |
| NFR-DS1 | Web Explorer's footer link colour is the `--footer-link` token, used by `.site-footer a` and `.site-footer button` (2026-12-29)                                                                                                                                                                              |
