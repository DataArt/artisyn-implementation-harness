---
id: 4a1592db
type: Non-Functional Requirements
title: Reliability
description: 'Reliability targets for the static site: best-effort availability, 1-hour RTO, zero RPO and GitHub Pages limits'
tags:
  [nfr, reliability, well architected, rto, rpo, github-pages, limits, restore, google-tag-manager]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Reliability

The site is best effort on GitHub Pages, and all of its content lives in git, so recovery is a redeploy with no data loss. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These targets govern the public site that Web Portal assembles and `deploy-web.yml` deploys to GitHub Pages. The critical journey is reading a page. Pages are static files. Two third parties are called when a page is viewed. The Discuss widget calls giscus.app. After the visitor accepts, the Analytics container loads Google Tag Manager.

| Question                | Answer                                                                                                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Availability objective  | None. The site is best effort; GitHub Pages offers no SLA for it                                                                                   |
| Error budget            | None, because there is no SLO                                                                                                                      |
| Data loss allowed (RPO) | None. Every page is built from git (NFR-R2). The Tag Manager container settings are the one exception: they live in GTM, not git (see Constraints) |
| Time to restore (RTO)   | 1 hour (NFR-R1)                                                                                                                                    |
| Failures survived       | A failed build or deploy leaves the last deployed site in place. A GitHub Pages outage is not survived (accepted risk, see Constraints)            |
| Backups                 | The git repository is the backup. A restore re-runs the last `main` run of `deploy-web.yml`                                                        |
| Degraded dependency     | If giscus.app is down, comments do not load; the page content still renders                                                                        |
| Degraded dependency     | If Google Tag Manager or GA4 is down or blocked, the visit is not measured; the page, the consent banner and the footer controls still work        |

## Requirements

Carried targets keep their original IDs and wording.

| ID     | Category   | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Priority | Verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-17 | Operations | The deployed site stays within GitHub Pages limits and terms: published site ≤ 1 GB; each Pages deployment finishes within 10 minutes; bandwidth within 100 GB/month (soft limit); no requirement relies on custom response headers or request-time code; HTTP 429 rate-limit responses are tolerated; use stays within GitHub Pages' permitted use (no commercial or SaaS hosting, no sensitive transactions). Source: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). **Target:** published size ≤ 1 GB, enforced at a 900 MB threshold; deployment ≤ 10 min; bandwidth ≤ 100 GB/month | P1       | CI gate: `scripts/ci/portal-assemble.ts` fails `web-portal:build` when `apps/web-portal/dist` exceeds 900 MB. The `PORTAL_MAX_BYTES` override may only tighten the gate: a value that is not an integer from 1 to the 900 MB limit fails the build, and the variable is a `web-portal:build` input, so a cached result never ignores it. Evidence (measurement, 2026-11-22): 92 MB published (91,999,453 bytes, both agent indexes included), about 75 s per `deploy-web.yml` run. Deployment duration, bandwidth and permitted use have no automated check; they are reviewed from `deploy-web.yml` run durations and by use review. |

Pillar targets, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md).

| ID     | Target               | Value                                                            | Unit / conditions                                                                 | Source                                                                                                    |
| ------ | -------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| NFR-R1 | Recovery time (RTO)  | 1 hour                                                           | From declared outage to site restored, by re-running `deploy-web.yml` from `main` | [Azure reliability metrics](https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics) |
| NFR-R2 | Recovery point (RPO) | 0                                                                | All content is in git                                                             | [Azure reliability metrics](https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics) |
| NFR-R3 | Restore test         | Re-run the last `main` run of `deploy-web.yml`, once per release | Timed against NFR-R1                                                              | [AWS Reliability](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html)     |

NFR-R3 restated 2026-12-08 (GH-28 review): `deploy-web.yml` has no manual or tag trigger, so a restore re-runs its last `main` run.

Not applicable:

| Interface target | Reason                                                        |
| ---------------- | ------------------------------------------------------------- |
| Availability SLO | Static site on GitHub Pages with no platform SLA; best effort |
| Error budget     | Follows from the SLO, which does not exist                    |

## Constraints

- Hosting is a GitHub Pages project site with no custom domain: no custom response headers and no request-time code.
- Documented exception (decided 2026-12-29, GH-64): the Tag Manager container settings the code relies on are not git-backed. GTM keeps every published version, and a restore publishes the previous one. The settings are listed in [Analytics](../../Containers/Analytics.md#tag-manager-container-rules).
- Accepted risk: the site has a single hosting platform, so a GitHub Pages outage takes down the whole site. No failure-isolation target is set. Decided 2026-12-08 (GH-28 review), recorded in the [GH-28 report](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md).

## Verification

| ID     | Method                                                      | Pass criteria                                       |
| ------ | ----------------------------------------------------------- | --------------------------------------------------- |
| NFR-R1 | Time a redeploy during an outage or a restore test          | The site serves again within 1 hour                 |
| NFR-R2 | Compare the restored site with the commit it was built from | Every page matches the commit                       |
| NFR-R3 | Record one timed re-run per release                         | The record exists for each release and meets NFR-R1 |

## Current evidence

| ID     | Evidence                                                                                                                          |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| NFR-R1 | `deploy-web.yml` runs on push to `main` only. Re-running its last `main` run from the Actions tab rebuilds and redeploys the site |
| NFR-17 | 92 MB published and about 75 s per `deploy-web.yml` run, measured 2026-11-22 (see the NFR-17 row)                                 |

## Flows

A restore rebuilds the site from git and publishes it again.

```mermaid
flowchart LR
    OUTAGE["Site down or wrong"]:::fail
    GIT["main in git\n(RPO 0)"]:::source
    RUN["re-run last main run\nof deploy-web.yml"]:::pipe
    SITE["GitHub Pages site\nrestored within 1 hour"]:::pages

    OUTAGE --> RUN
    GIT --> RUN --> SITE

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef fail fill:#FFE4E6,stroke:#E11D48,color:#881337
```

::: details Text version

- When the site is down or wrong, re-run the last `main` run of `deploy-web.yml`.
- The run builds from `main` in git (RPO 0).
- It restores the GitHub Pages site within 1 hour.

:::
