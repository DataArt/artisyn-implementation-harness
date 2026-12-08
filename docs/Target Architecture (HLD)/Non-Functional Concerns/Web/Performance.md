---
id: ff1c63d7
type: NFR Interface
title: Performance — NFR Interface
description: NFR interface — what a Web Performance concern doc must answer about load speed, responsiveness and visual stability, with sourced default targets
tags: [NFR interface, non-functional concerns, Web, Performance]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Performance — NFR Interface

## Purpose

How fast the web front end loads, responds and stays visually stable for real users.
It follows the shared contract in [NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>). Server-side
latency belongs to `Well Architected/Performance Efficiency.md`.

## Must answer

- Which pages matter most, and on which devices and networks are they used?
- What are the field targets for LCP, INP and CLS, and at which percentile?
- What is the lab target for TBT, and under which test profile?
- Where does field data come from (real-user monitoring, a public dataset)?
- Is there a size budget for scripts, styles, images and fonts?
- How does CI catch a regression before release?

## Applies when

The project has a web front end and the team confirmed the Web group at launch.

## Default targets

Every default is a proposal. Confirm or edit each one for the front end before
publishing. The Core Web Vitals thresholds are Google's "good" bands. They are
widely used, not a legal standard.

| Target                          | Default  | Unit / conditions                                        | Source                                                                                                     |
| ------------------------------- | -------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Largest Contentful Paint (LCP)  | ≤ 2.5 s  | Field, p75 of page loads, mobile and desktop apart       | [web.dev: LCP](https://web.dev/articles/lcp), [Core Web Vitals](https://web.dev/articles/vitals)           |
| Interaction to Next Paint (INP) | ≤ 200 ms | Field, p75 of page visits, mobile and desktop apart      | [web.dev: INP](https://web.dev/articles/inp)                                                               |
| Cumulative Layout Shift (CLS)   | ≤ 0.1    | Field, p75 of page visits, mobile and desktop apart      | [web.dev: CLS](https://web.dev/articles/cls)                                                               |
| Total Blocking Time (TBT)       | ≤ 200 ms | Lab, Lighthouse default mobile profile, median of 3 runs | [Lighthouse: TBT](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time) |
| Script budget                   | ≤ 200 KB | Compressed JavaScript on first load of a key page        | [web.dev: Performance budgets](https://web.dev/articles/performance-budgets-101)                           |

TBT is a lab stand-in for INP. It helps catch regressions in CI, where there are no
real users. The script budget is a starting point. Set it from the current size and
the LCP and TBT results.

## Verification

- Collect LCP, INP and CLS from real users with a real-user monitoring library or
  a public field dataset. Report p75 per page group and device class.
- Run Lighthouse in CI on the key pages with a fixed profile. Fail on TBT or budget
  regressions.
- Before field data exists, report lab results as lab results. They are not proof
  of the field targets.

## Tradeoffs

- Rich client features add script weight and can hurt INP and TBT.
- Pre-rendering helps LCP but adds build time and cache rules.
- Third-party tags (analytics, chat, ads) often break the budget. Each one needs an
  owner.
