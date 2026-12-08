---
id: 53d6aeee
type: NFR Interface
title: Operational Excellence — NFR Interface
description: NFR interface — what an Operational Excellence concern doc must answer about shipping, observing and recovering, with sourced default targets
tags: [NFR interface, non-functional concerns, Well Architected, Operational Excellence]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Operational Excellence — NFR Interface

## Purpose

How the team ships changes, sees problems and recovers from them. The concern doc
sets delivery and operations targets the team can measure. It follows the shared
contract in [NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- How does a change reach production, and who approves it?
- How often does the team deploy, and how long does a change take to get there?
- How is a bad change detected, and how is it rolled back?
- What does the system log, measure and alert on? Who receives the alerts?
- Which runbooks exist for the most likely failures, and who owns them?
- How does the team learn from incidents (blameless reviews, tracked actions)?
- Which operating tasks are automated, and which still need a person?

## Applies when

Always. Every project, cloud or on-prem, ships changes and has to operate them.

## Default targets

Every default is a proposal. Confirm or edit each one for the workload before
publishing. The delivery rows follow DORA's high-performer band. Check the current
[DORA report](https://dora.dev/research/) for the latest bands. They describe what
strong teams reach, not a contract.

| Target               | Default                                    | Unit / conditions                                           | Source                                                                                                                      |
| -------------------- | ------------------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Deployment frequency | On demand, at least weekly                 | Production deploys per service, over a rolling 30 days      | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| Change lead time     | Under one week                             | Commit to running in production, median                     | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| Change failure rate  | 20% or lower                               | Deploys that need a fix or rollback, over a rolling 90 days | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| Time to restore      | Under one day                              | From detection to service restored, median per incident     | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| Rollback             | One documented step, tested before release | Per deployable unit                                         | [AWS Operational Excellence](https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/welcome.html) |
| Alerting             | Every SLO has an alert with a named owner  | Alerts fire on user-facing symptoms, not only causes        | [Google SRE: Monitoring](https://sre.google/sre-book/monitoring-distributed-systems/)                                       |
| Incident review      | Blameless review for each major incident   | Actions tracked to closure                                  | [Google SRE: Postmortem culture](https://sre.google/sre-book/postmortem-culture/)                                           |

Framework vocabulary:
[Azure Operational Excellence](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/),
[Google Cloud Operational excellence](https://cloud.google.com/architecture/framework/operational-excellence).

## Verification

- Compute the four DORA metrics from the pipeline and incident records. State the
  window and the services included.
- Run the rollback step in a non-production environment before each release that
  changes it. Keep the result.
- List every SLO and match it to an alert and an owner. A missing alert is a gap.
- Sample the incident log. Each major incident links a review and its tracked actions.

## Tradeoffs

- More frequent deploys need more test and pipeline automation first.
- A strict change failure target can slow delivery if the team adds manual gates to
  meet it. Prefer smaller changes and faster rollback.
- Each alert costs attention. Too many alerts hide the ones that matter.
