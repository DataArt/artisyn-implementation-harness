---
id: f66ef230
type: Non-Functional Requirements
title: Performance Efficiency
description: Why server-side performance targets do not apply to this static site
tags: [nfr, performance efficiency, well architected, not applicable, static site, github-pages]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Performance Efficiency

The site runs no server and no request-time code, so no server-side target applies. Its speed targets are browser-side. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

GitHub Pages serves the site as static files. No code of this project runs when a page is requested. Browser-side speed is set in [Web Performance](../Web/Performance.md). The hosting ceiling (size, deploy time, bandwidth) is NFR-17 in [Reliability](Reliability.md).

```mermaid
flowchart LR
    BROWSER["Browser"]:::source
    PAGES["GitHub Pages\nstatic files, no request-time code"]:::pages
    WEBPERF["Web Performance\nLCP, INP, CLS, TBT, NFR-19"]:::gate
    LIMITS["Reliability NFR-17\nsize, deploy time, bandwidth"]:::gate

    BROWSER --> PAGES
    WEBPERF -. "browser-side targets" .-> BROWSER
    LIMITS -. "hosting ceiling" .-> PAGES

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
```

::: details Text version

- The Browser loads static files from GitHub Pages. No code runs at request time.
- Web Performance sets the browser-side targets: LCP, INP, CLS, TBT and NFR-19.
- Reliability NFR-17 sets the hosting ceiling on GitHub Pages: size, deploy time and bandwidth.

:::

## Requirements

No server-side performance target applies. Each interface target is not applicable, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md):

| Interface target    | Reason                                                                       |
| ------------------- | ---------------------------------------------------------------------------- |
| Interactive latency | No server and no request-time code; browser-side speed is in Web Performance |
| Batch latency       | No batch jobs run for the site                                               |
| Design load         | GitHub Pages serves the files; this project holds no capacity to size        |
| Scaling             | No held capacity to scale                                                    |
| Regression gate     | No server load test exists to gate; the browser-side gate is NFR-19          |

## Verification

Not applicable. Browser-side verification is in [Web Performance](../Web/Performance.md).
