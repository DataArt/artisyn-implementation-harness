---
id: 4a1592db
type: Non-Functional Requirements
title: Reliability
description: 'Reliability targets for the static site: best-effort availability, 1-hour RTO, zero RPO and GitHub Pages limits'
tags: [nfr, reliability, well architected, rto, rpo, github-pages, limits, restore]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
---

# Reliability

The site is best effort on GitHub Pages, and all of its content lives in git, so recovery is a redeploy with no data loss.

## Scope

These targets govern the public site that Web Portal assembles and `deploy-web.yml` deploys to GitHub Pages. The critical journey is reading a page. Pages are static files. Only the Discuss widget calls giscus.app when a page is viewed.

| Question                | Answer                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| Availability objective  | None. The site is best effort; GitHub Pages offers no SLA for it                                       |
| Error budget            | None, because there is no SLO                                                                          |
| Data loss allowed (RPO) | None. Every page is built from git (NFR-R2)                                                            |
| Time to restore (RTO)   | 1 hour (NFR-R1)                                                                                        |
| Failures survived       | A failed build or deploy leaves the last deployed site in place. A GitHub Pages outage is not survived |
| Backups                 | The git repository is the backup. A restore is a redeploy                                              |
| Degraded dependency     | If giscus.app is down, comments do not load; the page content still renders                            |

## Requirements

Carried targets keep their original IDs and wording.

| ID     | Category   | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Priority | Verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-17 | Operations | The deployed site stays within GitHub Pages limits and terms: published site ≤ 1 GB; each Pages deployment finishes within 10 minutes; bandwidth within 100 GB/month (soft limit); no requirement relies on custom response headers or request-time code; HTTP 429 rate-limit responses are tolerated; use stays within GitHub Pages' permitted use (no commercial or SaaS hosting, no sensitive transactions). Source: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). **Target:** published size ≤ 1 GB, enforced at a 900 MB threshold; deployment ≤ 10 min; bandwidth ≤ 100 GB/month | P1       | CI gate: `scripts/ci/portal-assemble.ts` fails `web-portal:build` when `apps/web-portal/dist` exceeds 900 MB. The `PORTAL_MAX_BYTES` override may only tighten the gate: a value that is not an integer from 1 to the 900 MB limit fails the build, and the variable is a `web-portal:build` input, so a cached result never ignores it. Evidence (measurement, 2026-11-22): 92 MB published (91,999,453 bytes, both agent indexes included), about 75 s per `deploy-web.yml` run. Deployment duration, bandwidth and permitted use have no automated check; they are reviewed from `deploy-web.yml` run durations and by use review. |

Pillar targets, confirmed 2026-12-08.

| ID     | Target               | Value                                | Unit / conditions                                                                 | Source                                                                                                    |
| ------ | -------------------- | ------------------------------------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| NFR-R1 | Recovery time (RTO)  | 1 hour                               | From declared outage to site restored, by re-running `deploy-web.yml` from `main` | [Azure reliability metrics](https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics) |
| NFR-R2 | Recovery point (RPO) | 0                                    | All content is in git                                                             | [Azure reliability metrics](https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics) |
| NFR-R3 | Restore test         | Redeploy from a tag once per release | Timed against NFR-R1                                                              | [AWS Reliability](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html)     |

Not applicable:

| Interface target  | Reason                                                        |
| ----------------- | ------------------------------------------------------------- |
| Availability SLO  | Static site on GitHub Pages with no platform SLA; best effort |
| Error budget      | Follows from the SLO, which does not exist                    |
| Failure isolation | Single hosting platform; the risk is accepted                 |

## Constraints

- Hosting is a GitHub Pages project site with no custom domain: no custom response headers and no request-time code.

## Verification

| ID     | Method                                                      | Pass criteria                                       |
| ------ | ----------------------------------------------------------- | --------------------------------------------------- |
| NFR-R1 | Time a redeploy during an outage or a restore test          | The site serves again within 1 hour                 |
| NFR-R2 | Compare the restored site with the commit it was built from | Every page matches the commit                       |
| NFR-R3 | Record one timed redeploy per release                       | The record exists for each release and meets NFR-R1 |

## Current evidence

| ID     | Evidence                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------- |
| NFR-R1 | `deploy-web.yml` runs on push to `main` only; it has no manual or tag trigger                     |
| NFR-17 | 92 MB published and about 75 s per `deploy-web.yml` run, measured 2026-11-22 (see the NFR-17 row) |

## Flows

A restore rebuilds the site from git and publishes it again.

```mermaid
flowchart LR
    OUTAGE["Site down or wrong"]:::fail
    GIT["main in git\n(RPO 0)"]:::source
    RUN["deploy-web.yml\nbuild and deploy"]:::pipe
    SITE["GitHub Pages site\nrestored within 1 hour"]:::pages

    OUTAGE --> RUN
    GIT --> RUN --> SITE

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef fail fill:#FFE4E6,stroke:#E11D48,color:#881337
```
