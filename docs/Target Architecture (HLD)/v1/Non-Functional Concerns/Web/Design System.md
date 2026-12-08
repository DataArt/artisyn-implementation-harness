---
id: ba2f9114
type: Non-Functional Requirements
title: Design System
description: 'Design-token targets for Web Explorer and Web Docs: token source, theme parity, raw-value lint'
tags: [nfr, design system, design tokens, css custom properties, theme, web-explorer, web-docs]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
---

# Design System

Each web container keeps its colours, type and spacing in one token source, and component styles must use tokens, not raw values.

## Scope

These targets govern the styles of Web Explorer and Web Docs.

| Question                     | Answer                                                                                                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where tokens live            | Web Explorer: CSS custom properties in the `:root` block of `apps/web-explorer/src/styles.css`. Web Docs: the VitePress default theme variables, with overrides in `apps/web-docs/.vitepress/theme/` |
| Token format                 | CSS custom properties. The W3C Design Tokens format is optional                                                                                                                                      |
| Themes                       | Web Explorer has one dark theme. Web Docs has the VitePress light and dark themes                                                                                                                    |
| Contrast of token pairs      | Required by NFR-A1 in [Accessibility](Accessibility.md)                                                                                                                                              |
| Shared components and owners | Web Explorer components live in `apps/web-explorer/src/components/`; `.github/CODEOWNERS` names the owner                                                                                            |
| How a raw value is caught    | A lint rule in CI (NFR-DS3)                                                                                                                                                                          |

```mermaid
flowchart LR
    TOKENS["Token source\nCSS custom properties"]:::source
    COMP["Component styles"]:::pages
    LINT["Raw-value lint rule\n(NFR-DS3)"]:::fail
    CONTRAST["Contrast check\n(NFR-A1)"]:::gate

    TOKENS --> COMP
    TOKENS --> CONTRAST
    COMP --> LINT

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef fail fill:#FFE4E6,stroke:#E11D48,color:#881337
```

## Requirements

Targets confirmed 2026-12-08. Contrast-checked tokens are covered by NFR-A1 and not repeated here.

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

| ID      | Evidence (checked 2026-12-08)                                                                                                     |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| NFR-DS1 | Web Explorer declares its tokens in the `:root` block of `apps/web-explorer/src/styles.css`                                       |
| NFR-DS3 | Not yet met. No lint rule checks for raw values, and 50 lines of `styles.css` outside the `:root` block carry hex colour literals |
