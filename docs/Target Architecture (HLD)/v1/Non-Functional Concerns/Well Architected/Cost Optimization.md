---
id: 369e6687
type: Non-Functional Requirements
title: Cost Optimization
description: Why budget and spend targets do not apply, and the engagement's cost constraints
tags:
  [
    nfr,
    cost optimization,
    well architected,
    not applicable,
    github-pages,
    github-actions,
    engagement,
  ]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Cost Optimization

The site runs on free GitHub Pages and GitHub Actions, so it has no budget to set or track. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

The running costs are hosting on GitHub Pages and CI on GitHub Actions. Both are free for this public repository. Nothing else is provisioned for the site.

```mermaid
flowchart LR
    REPO["Public repository"]:::source
    ACTIONS["GitHub Actions\nCI and deploy"]:::pipe
    PAGES["GitHub Pages\nhosting"]:::pages
    COST["No charge"]:::gate

    REPO --> ACTIONS --> PAGES
    ACTIONS --> COST
    PAGES --> COST

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
```

::: details Text version

- The public repository runs GitHub Actions for CI and deploy.
- GitHub Actions deploys to GitHub Pages hosting.
- GitHub Actions and GitHub Pages are both at no charge.

:::

## Requirements

No cost target applies. Each interface target is not applicable, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md):

| Interface target | Reason                                        |
| ---------------- | --------------------------------------------- |
| Budget           | GitHub Pages and GitHub Actions are free here |
| Spend alerts     | No spend to alert on                          |
| Allocation       | No spend to allocate                          |
| Unit cost        | No spend per user or request                  |
| Waste review     | No paid or held resources to review           |

## Constraints

- No cost ceiling defined for this engagement
- Fixed-duration engagement scope

## Verification

Not applicable while the site uses only free GitHub Pages and GitHub Actions.
