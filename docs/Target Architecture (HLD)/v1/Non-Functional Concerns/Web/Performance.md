---
id: c9db56e5
type: Non-Functional Requirements
title: Web Performance
description: 'Browser-side speed targets for Web Explorer: lab Core Web Vitals and the 300 KB gzip budget'
tags:
  [nfr, web performance, core web vitals, lighthouse, bundle budget, web-explorer, lcp, tbt, ga4]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Web Performance

The landing page's first-load JavaScript and CSS must stay within 300 KB gzip. The key pages must meet Core Web Vitals "good" bands in Lighthouse lab runs. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These targets govern Web Explorer pages served from GitHub Pages. The key pages are `/`, `/get-started/` and one Team Adoption Path topic page. There is no field data. After consent, GA4 records page views and engagement, but that is not real-user performance monitoring: GA4 does not collect Core Web Vitals by default. So every Core Web Vitals target is measured in the lab with Lighthouse. Server-side speed does not apply (see [Performance Efficiency](<../Well Architected/Performance Efficiency.md>)).

```mermaid
flowchart LR
    BUILD["web-explorer:build"]:::pipe
    BUDGET["check-bundle-budget.mjs\n≤ 300 KB gzip on / (NFR-19)"]:::gate
    LH["Lighthouse, mobile profile\nLCP, INP, CLS, TBT\nmanual lab run, not a CI gate\n(NFR-WP1 to WP4)"]:::target
    OUT["out/ ready to deploy"]:::pages
    FAIL["Build fails"]:::fail

    BUILD --> BUDGET --> OUT
    BUDGET -- "over budget" --> FAIL
    OUT -. "measured by hand" .-> LH

    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef fail fill:#FFE4E6,stroke:#E11D48,color:#881337
    classDef target fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
```

::: details Text version

1. `web-explorer:build` runs `check-bundle-budget.mjs`: at most 300 KB gzip on `/` (NFR-19).
2. Within budget, `out/` is ready to deploy. Over budget, the build fails.
3. Lighthouse, mobile profile, measures LCP, INP, CLS and TBT on `out/` by hand (NFR-WP1 to WP4). It is a manual lab run, not a CI gate.

:::

## Requirements

Carried target keeps its original ID and wording. It is the script budget: the interface's 200 KB default is not used.

| ID     | Category    | Requirement                                                                                                                                                                                                                                                     | Priority | Verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NFR-19 | Performance | The JavaScript and CSS the landing page `/` references for first load total ≤ 300 KB gzip. Measurement: the sum of the gzip sizes of every `_next/static/` JS and CSS file referenced by `out/index.html`, on every production build. **Target:** ≤ 300 KB gzip | P1       | CI gate: `apps/web-explorer/scripts/check-bundle-budget.mjs`, run inside `web-explorer:build`, fails the build above 300 KB gzip. The `BUNDLE_BUDGET_BYTES` override may only tighten the gate: a value that is not an integer from 1 to 300 KB fails the build, and the variable is a `web-explorer:build` input. Evidence (measurement, 2026-12-29): 246,797 bytes gzip on `/`. The consent manager added 1,263 bytes; the consent library is its own chunk, which `out/index.html` does not reference. Supporting evidence, not a target: Lighthouse (mobile, simulated throttling) LCP, CLS and TBT on `/`, `/get-started/` and one Team Adoption Path topic page, recorded when the build changes materially. `web-explorer:lighthouse` reports performance for every route but asserts it only when run with `--min-performance`; CI does not pass it. |

Core Web Vitals targets, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md) and measured in the lab.

| ID      | Target                          | Value    | Unit / conditions                                                            | Source                                                                                                     |
| ------- | ------------------------------- | -------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| NFR-WP1 | Largest Contentful Paint (LCP)  | ≤ 2.5 s  | Lab, Lighthouse default mobile profile, median of 3 runs, each key page      | [web.dev: LCP](https://web.dev/articles/lcp), [Core Web Vitals](https://web.dev/articles/vitals)           |
| NFR-WP2 | Interaction to Next Paint (INP) | ≤ 200 ms | Lab, Lighthouse timespan run over the page's main interaction, each key page | [web.dev: INP](https://web.dev/articles/inp)                                                               |
| NFR-WP3 | Cumulative Layout Shift (CLS)   | ≤ 0.1    | Lab, Lighthouse default mobile profile, median of 3 runs, each key page      | [web.dev: CLS](https://web.dev/articles/cls)                                                               |
| NFR-WP4 | Total Blocking Time (TBT)       | ≤ 200 ms | Lab, Lighthouse default mobile profile, median of 3 runs, each key page      | [Lighthouse: TBT](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time) |

## Verification

| ID          | Method                                                                           | Pass criteria                          |
| ----------- | -------------------------------------------------------------------------------- | -------------------------------------- |
| NFR-WP1–WP4 | Run Lighthouse on each key page under the stated conditions and keep the reports | Every metric is at or below its target |

Lab results are lab results. They do not prove field performance.

## Current evidence

| ID          | Evidence                                                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-19      | Met: 246,797 bytes gzip on `/`, measured 2026-12-29 (see the NFR-19 row)                                                                     |
| NFR-WP1–WP4 | `web-explorer:lighthouse` reports performance for every route, but CI does not pass `--min-performance`, so no CI step asserts these targets |
