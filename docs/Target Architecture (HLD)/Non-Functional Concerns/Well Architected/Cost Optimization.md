---
id: a824c961
type: NFR Interface
title: Cost Optimization — NFR Interface
description: NFR interface — what a Cost Optimization concern doc must answer about run cost, ownership and value, with sourced default targets
tags: [NFR interface, non-functional concerns, Well Architected, Cost Optimization]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Cost Optimization — NFR Interface

## Purpose

How much the system may cost to run, who owns that cost, and how spending is kept
in line with the value it delivers. It follows the shared contract in
[NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- What is the approved budget, for which scope and period?
- Which costs count: compute, storage, network, licences, support, hardware, people?
- How is each cost allocated to a team, product or environment?
- Who gets told when spend goes over a threshold, and what do they do?
- Which costs grow with load, and at what unit cost (per user, per request)?
- How are idle and oversized resources found and removed?
- Which amounts are estimates, which are budgets and which are measured?

## Applies when

Always. Every system, cloud or on-prem, spends money on capacity, licences and
operations.

## Default targets

Every default is a proposal. Confirm or edit each one with the budget owner before
publishing. Keep estimated, budgeted and measured amounts apart.

| Target       | Default                                                 | Unit / conditions                                 | Source                                                                                                            |
| ------------ | ------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Budget       | A named monthly budget per environment                  | Currency and scope stated, owner named            | [FinOps Foundation: Budgeting](https://www.finops.org/framework/capabilities/budgeting/)                          |
| Spend alerts | Alerts at 80% and 100% of budget, plus forecast overrun | Sent to the budget owner within one day           | [AWS Cost Optimization](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html) |
| Allocation   | At least 95% of spend tagged or mapped to an owner      | By team, product and environment                  | [FinOps Foundation: Allocation](https://www.finops.org/framework/capabilities/allocation/)                        |
| Unit cost    | A tracked cost per business unit (user, order, request) | Reported monthly with its trend                   | [FinOps Foundation: Unit Economics](https://www.finops.org/framework/capabilities/unit-economics/)                |
| Waste review | Idle or oversized resources reviewed monthly            | Below 10% average use over 30 days counts as idle | [Azure Cost Optimization](https://learn.microsoft.com/en-us/azure/well-architected/cost-optimization/)            |

On-prem projects map the same targets to hardware, licences, power and hosting
charges. Tags become an asset register or chargeback codes.

Framework vocabulary:
[Google Cloud Cost optimization](https://cloud.google.com/architecture/framework/cost-optimization).

## Verification

- Compare the monthly bill or ledger with the budget for each scope.
- Trigger a test alert, or show a past one, and confirm the owner received it.
- Report the share of spend with no owner. Anything above the threshold is a gap.
- Plot unit cost over time against load.
- Keep the waste review record with the actions taken.

## Tradeoffs

- Lower cost often means less headroom, which can hurt reliability and performance.
- Commitments and reserved capacity save money but reduce flexibility.
- Tagging and reviews take team time. Keep them light enough to keep doing.
