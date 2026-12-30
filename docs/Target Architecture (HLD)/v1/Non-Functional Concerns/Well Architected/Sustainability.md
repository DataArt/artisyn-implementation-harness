---
id: fb7dd8de
type: Non-Functional Requirements
title: Sustainability
description: 'Sustainability targets for the static site: 90-day artifact retention; compute and footprint targets do not apply'
tags: [nfr, sustainability, well architected, artifact retention, github-actions, static site]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Sustainability

The site holds no compute of its own, so its one sustainability target is to keep workflow artifacts no longer than 90 days. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

GitHub Pages serves static files, and CI runs on GitHub-hosted runners that exist only for a job. The data this project keeps outside git is workflow artifacts and logs. What the site sends to browsers is limited by NFR-19 in [Web Performance](../Web/Performance.md).

```mermaid
flowchart LR
    JOB["GitHub Actions job\n(runner exists only for the job)"]:::pipe
    ART["Workflow artifacts and logs"]:::store
    GONE["Deleted after 90 days\n(NFR-SU1)"]:::gate

    JOB --> ART --> GONE

    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
```

::: details Text version

- A GitHub Actions job runs on a runner that exists only for the job.
- The job writes workflow artifacts and logs.
- GitHub deletes them after 90 days (NFR-SU1).

:::

## Requirements

Pillar target, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md).

| ID      | Target         | Value                                   | Unit / conditions                | Source                                                                                                                    |
| ------- | -------------- | --------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| NFR-SU1 | Data lifecycle | Workflow artifacts kept at most 90 days | Every workflow in the repository | [AWS Sustainability](https://docs.aws.amazon.com/wellarchitected/latest/sustainability-pillar/sustainability-pillar.html) |

Not applicable:

| Interface target   | Reason                                                                                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Utilization        | No held compute; runners exist only for a job                                                                                                                                                   |
| Right-sizing       | No long-running service or database to size                                                                                                                                                     |
| Idle environments  | No environment runs between jobs                                                                                                                                                                |
| Footprint estimate | No held compute to measure. GitHub does not report energy or carbon for Pages or hosted runners per page view or per job, so a Software Carbon Intensity per functional unit cannot be measured |

## Verification

| ID      | Method                                                                                               | Pass criteria                           |
| ------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------- |
| NFR-SU1 | Read the repository's artifact and log retention setting, and any `retention-days` in workflow files | Retention is 90 days or less everywhere |

## Current evidence

| ID      | Evidence (checked 2026-12-08)                                                                     |
| ------- | ------------------------------------------------------------------------------------------------- |
| NFR-SU1 | Met: repository artifact and log retention is 90 days; no workflow sets a longer `retention-days` |
