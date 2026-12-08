---
id: cdc81e3b
type: NFR Interface
title: Performance Efficiency — NFR Interface
description: NFR interface — what a Performance Efficiency concern doc must answer about latency under load and resource use, with sourced default targets
tags: [NFR interface, non-functional concerns, Well Architected, Performance Efficiency]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Performance Efficiency — NFR Interface

## Purpose

How fast the system answers under a stated load, and how well it uses its resources
to do so. It follows the shared contract in
[NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>). Browser-side speed has its own interface,
`Web/Performance.md`.

## Must answer

- Which operations matter most to users, and what latency do they need?
- Under what load: requests per second, concurrent users, data size?
- Which percentile is the target (p95, p99), and over which window?
- How does the system scale when load grows, and what is its known ceiling?
- Which resources limit throughput first: CPU, memory, I/O, a dependency?
- How is performance tested before release, and watched in production?

## Applies when

Always. Every workload, cloud or on-prem, has a load it must serve in time.

## Default targets

Every default is a proposal. Confirm or edit each one for the workload before
publishing. Latency targets are meaningless without the load they hold under, so
state both.

| Target              | Default                                          | Unit / conditions                                         | Source                                                                                                                      |
| ------------------- | ------------------------------------------------ | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Interactive latency | p95 ≤ 300 ms, p99 ≤ 1 s                          | Server time for user-facing API calls, at the design load | [Google SRE: Service Level Objectives](https://sre.google/sre-book/service-level-objectives/)                               |
| Batch latency       | Each job finishes within its stated window       | Per job, at the expected data size                        | [Google SRE: Service Level Objectives](https://sre.google/sre-book/service-level-objectives/)                               |
| Design load         | Peak expected load × 2 with targets held         | Load from `System Sizing.md`, sustained for 15 minutes    | [AWS Performance Efficiency](https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/welcome.html) |
| Scaling             | Add capacity before saturation, by a tested step | Act at 70% use of the limiting resource                   | [Azure Performance Efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)            |
| Regression gate     | No more than 10% slower than the baseline        | p95 of the same load test, per release                    | [Google Cloud Performance optimization](https://cloud.google.com/architecture/framework/performance-optimization)           |

The latency numbers are common starting points for interactive services, not
universal limits. Use percentiles, not averages. Averages hide the slow tail that
users feel.

## Verification

- Run a load test at the design load. Report p50, p95 and p99, the error rate and
  the test duration.
- Measure production latency at the same percentiles from server metrics or traces.
- Record the resource that saturates first and the load at which it does.
- Compare each release's load test with the stored baseline, and block a regression
  beyond the gate.

## Tradeoffs

- Headroom for twice the peak costs idle capacity most of the time.
- Caching cuts latency but adds staleness and invalidation work.
- Tight p99 targets often need more capacity than the p95 target alone.
