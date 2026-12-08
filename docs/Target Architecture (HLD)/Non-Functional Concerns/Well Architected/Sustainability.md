---
id: b8ec6948
type: NFR Interface
title: Sustainability — NFR Interface
description: NFR interface — what a Sustainability concern doc must answer about energy, hardware and emissions, with sourced default targets
tags: [NFR interface, non-functional concerns, Well Architected, Sustainability]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Sustainability — NFR Interface

## Purpose

How the system limits the energy, hardware and emissions it needs to deliver its
value. It follows the shared contract in [NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- How busy are the resources the system holds? What share sits idle?
- Are resources sized to the real load, and resized when load changes?
- Which work can move to off-peak hours or be dropped when demand is low?
- How long is data kept, and how is unused data deleted or archived?
- What does the system send to clients (page weight, polling), and can it send less?
- How is the footprint estimated, and who reviews it?

## Applies when

Always. Every workload, cloud or on-prem, uses energy and hardware. Azure frames this
pillar as sustainability workload guidance rather than a core pillar. The questions
are the same.

## Default targets

Every default is a proposal. Confirm or edit each one for the workload before
publishing. A carbon estimate depends on the data the host or data centre provides.
State its method.

| Target             | Default                                                     | Unit / conditions                                     | Source                                                                                                                               |
| ------------------ | ----------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Utilization        | Average use of held compute at 40% or more                  | CPU or memory, whichever limits, over 30 days         | [AWS Sustainability](https://docs.aws.amazon.com/wellarchitected/latest/sustainability-pillar/sustainability-pillar.html)            |
| Right-sizing       | Sizes reviewed each quarter and after major load change     | Every long-running service and database               | [Google Cloud Sustainability](https://cloud.google.com/architecture/framework/sustainability)                                        |
| Idle environments  | Non-production stopped or scaled down outside working hours | Where the environment allows it                       | [Azure sustainability workloads](https://learn.microsoft.com/en-us/azure/well-architected/sustainability/sustainability-get-started) |
| Data lifecycle     | A retention period for every data store                     | Data past retention deleted or archived automatically | [AWS Sustainability](https://docs.aws.amazon.com/wellarchitected/latest/sustainability-pillar/sustainability-pillar.html)            |
| Footprint estimate | A yearly Software Carbon Intensity (SCI) estimate           | Per functional unit (user, request), method stated    | [Green Software Foundation: SCI](https://sci.greensoftware.foundation/)                                                              |

## Verification

- Report average utilization for held resources from host or platform metrics.
- Keep the right-sizing review record with the changes made.
- Show the schedule or policy that stops idle environments, and a log of it running.
- Inspect each data store's retention setting and a sample of expired records.
- Publish the SCI estimate with its inputs and the method used.

## Tradeoffs

- Higher utilization leaves less headroom for spikes. Balance it against Reliability
  and Performance Efficiency.
- Shorter retention saves storage but can break audit or legal duties. Check those first.
- Shifting work to off-peak hours delays results.
