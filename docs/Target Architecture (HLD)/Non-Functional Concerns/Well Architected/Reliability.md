---
id: eccc18a2
type: NFR Interface
title: Reliability — NFR Interface
description: NFR interface — what a Reliability concern doc must answer about availability, failure behaviour and data loss, with sourced default targets
tags: [NFR interface, non-functional concerns, Well Architected, Reliability]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Reliability — NFR Interface

## Purpose

How available the system must be, how it behaves when parts fail, and how much data
it may lose. It follows the shared contract in
[NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- Which user journeys are critical, and what availability do they need?
- How is availability measured: which requests count as good, over which window?
- What error budget follows from the objective, and what happens when it runs out?
- How much data may be lost (RPO), and how fast must service return (RTO)?
- Which failures does the design survive: a process, a host, a site, a dependency?
- How are backups taken, kept apart and restored? When was a restore last tested?
- How does the system degrade when a dependency is slow or down?

## Applies when

Always. Every system, cloud or on-prem, can fail and has users who notice.

## Default targets

Every default is a proposal. Confirm or edit each one for the workload before
publishing. A platform SLA is not the application SLO. The application objective
covers the whole request path.

| Target               | Default                                                 | Unit / conditions                                        | Source                                                                                                                                             |
| -------------------- | ------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Availability SLO     | 99.9% of good requests                                  | Critical journeys, rolling 30 days, measured at the edge | [Google SRE: Service Level Objectives](https://sre.google/sre-book/service-level-objectives/)                                                      |
| Error budget         | 0.1% of requests (about 43 minutes of full outage)      | Same window, with a written policy for when it runs out  | [Google SRE: Embracing Risk](https://sre.google/sre-book/embracing-risk/), [Error budget policy](https://sre.google/workbook/error-budget-policy/) |
| Recovery time (RTO)  | 4 hours                                                 | From declared outage to service restored                 | [Azure reliability metrics](https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics)                                          |
| Recovery point (RPO) | 1 hour                                                  | Maximum data loss, measured from the last good backup    | [Azure reliability metrics](https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics)                                          |
| Restore test         | A full restore at least every quarter                   | Into an isolated environment, timed against RTO          | [AWS Reliability](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html)                                              |
| Failure isolation    | No single host or site failure stops a critical journey | Within the stated availability target                    | [AWS Reliability](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html)                                              |

RTO and RPO here are starting points for a business system. A team with an internal
tool may relax them. A team handling payments may tighten them.

Framework vocabulary:
[Azure Reliability](https://learn.microsoft.com/en-us/azure/well-architected/reliability/),
[Google Cloud Reliability](https://cloud.google.com/architecture/framework/reliability).

## Verification

- Measure the SLO from request logs or synthetic checks at the user's edge. State the
  good-request rule, the window and the journeys included.
- Report the remaining error budget each period. Show the policy step that applies.
- Run a timed restore from backup. Compare elapsed time to RTO and the restored data
  point to RPO.
- Exercise each declared failure (stop a host, block a dependency) in a test
  environment. Record whether the critical journeys stayed within target.

## Tradeoffs

- Each extra nine costs more redundancy, testing and on-call effort.
- Shorter RPO needs more frequent backups or replication, which costs storage and
  write latency.
- Graceful degradation adds code paths that also need testing.
