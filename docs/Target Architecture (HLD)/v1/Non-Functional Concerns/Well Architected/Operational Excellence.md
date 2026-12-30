---
id: 18e6a601
type: Non-Functional Requirements
title: Operational Excellence
description: 'Delivery targets for the site and harness release: deploy on merge, DORA metrics, revert rollback, incident review, and the Tag Manager container exception'
tags:
  [
    nfr,
    operational excellence,
    well architected,
    dora,
    deploy-web,
    rollback,
    dead links,
    ci,
    google-tag-manager,
  ]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Operational Excellence

Every merge to `main` deploys the site, and a bad change is undone by reverting it and letting the same pipeline redeploy. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These targets govern how changes reach the public site and the harness package. The site is Web Explorer and Web Docs, composed by Web Portal and deployed to GitHub Pages by `deploy-web.yml`. The harness ships through the Harness Release Pipeline (`deploy-harness.yml`). Its release approval is a security control, stated as NFR-14 in [Pipeline Security](<../Deployment/Pipeline Security.md>).

| Question                        | Answer                                                                                                                                                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| How a change reaches production | Pull request → required `build-and-test` check in `ci-web.yml` → review → merge to `main` → `deploy-web.yml` builds the affected projects and deploys the site. Documented exception (decided 2026-12-29, GH-64): a Tag Manager container change is published in the GTM console, with no pull request, CI run or review |
| Who approves                    | A reviewer approves the pull request. A required reviewer of the `release` environment approves each harness release                                                                                                                                                                                                     |
| How a bad change is caught      | CI gates on the pull request: audit, lint, typecheck, test, build gates (NFR-5, NFR-16, NFR-17, NFR-18, NFR-19) and e2e                                                                                                                                                                                                  |
| How it is rolled back           | Revert the change on `main`. The revert is a new push, so `deploy-web.yml` rebuilds and redeploys (NFR-OE5). A Tag Manager container change is rolled back by publishing the previous version in GTM; a git revert does not touch it                                                                                     |
| Logs, metrics, alerts           | Not applicable. The site has no availability SLO (see [Reliability](Reliability.md)) and no server to log or alert from. GA4 page views after consent are product analytics, not logs or operational metrics                                                                                                             |
| Runbooks                        | [09 CI-CD](<../../../../Engineering Guide/09 CI-CD.md>) reproduces every gate locally. [08 Harness Release Runbook](<../../../../Engineering Guide/08 Harness Release Runbook.md>) covers the release                                                                                                                    |
| Automated vs manual             | Build, gates and deploy are automated. Release approval, ruleset and environment settings, and incident review are manual                                                                                                                                                                                                |

## Requirements

Carried targets keep their original IDs and wording.

| ID    | Category   | Requirement                                                                                                                                                                                                | Priority | Verification                                                                                                                                                                                                                                      |
| ----- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-4 | Operations | **Retired.** "All infrastructure as CDK" no longer applies — the Infrastructure container is retired; nothing is provisioned for this site anymore, so there is no infrastructure left to require as code. | —        | Retired — no replacement.                                                                                                                                                                                                                         |
| NFR-5 | Operations | VitePress build must fail on any dead internal link — `ignoreDeadLinks` must not be set in `config.ts`                                                                                                     | P1       | CI gate: `nx affected --target=build` runs on every pull request (`ci-web.yml`, job `build-and-test`); `apps/web-docs/.vitepress/config.ts` does not set `ignoreDeadLinks`, so VitePress's default dead-link failure is active on every CI build. |

Delivery targets, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md). The DORA rows follow DORA's high-performer band.

| ID      | Target               | Value                                                 | Unit / conditions                                                                                                                                                                                                          | Source                                                                                                                      |
| ------- | -------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| NFR-OE1 | Deployment frequency | Deploy on every merge to `main` that changes the site | Every push to `main`; a push that does not touch the site deploys nothing. Changing `NEXT_PUBLIC_GTM_ID` in the `web` environment deploys nothing by itself, so analytics turns on or off with the next site-touching push | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| NFR-OE2 | Change lead time     | Under 1 week                                          | Commit to running on GitHub Pages, median, rolling 30 days                                                                                                                                                                 | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| NFR-OE3 | Change failure rate  | 20% or lower                                          | Deploys that need a fix or revert, rolling 90 days                                                                                                                                                                         | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| NFR-OE4 | Time to restore      | Under 1 day                                           | Detection to site restored, median per incident                                                                                                                                                                            | [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/)                                                             |
| NFR-OE5 | Rollback             | One step: revert on `main` and redeploy               | Per deployable unit. Exception: the Tag Manager container rolls back by publishing its previous version in GTM                                                                                                             | [AWS Operational Excellence](https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/welcome.html) |
| NFR-OE6 | Incident review      | Blameless review for each major incident              | Actions tracked to closure as GitHub Issues                                                                                                                                                                                | [Google SRE: Postmortem culture](https://sre.google/sre-book/postmortem-culture/)                                           |

Alerting is not applicable: the site has no SLO for an alert to guard.

## Verification

| ID          | Method                                                                                                      | Pass criteria                                                                   |
| ----------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| NFR-OE1     | Configuration inspection: `deploy-web.yml` runs on every push to `main`                                     | The trigger is `push` on `main` and the deploy job runs when the site was built |
| NFR-OE2–OE4 | Compute from `deploy-web.yml` run history, merged pull requests and incident issues, over the stated window | Each metric is within its target                                                |
| NFR-OE5     | Revert a change on `main` and watch `deploy-web.yml` redeploy                                               | The site serves the earlier content after one run                               |
| NFR-OE6     | Sample incident issues                                                                                      | Each major incident links a review and its tracked actions                      |

## Current evidence

| ID      | Evidence                                                                                                  |
| ------- | --------------------------------------------------------------------------------------------------------- |
| NFR-OE1 | Met by configuration: `deploy-web.yml` triggers on `push` to `main` and deploys when Web Portal was built |
| NFR-OE5 | `deploy-web.yml` has no manual trigger, so a revert pushed to `main` is the redeploy path                 |

## Flows

No critical ordered process (recovery, access-control sequence, deployment sequence) is required to interpret these requirements beyond what is already documented per-container. The GitHub Pages deploy sequence (`deploy-web.yml`, workflow `Deploy web`: build, gates, Web Portal assembly, upload, deploy) is in `docs/Engineering Guide/09 CI-CD.md`; it replaced the CDK-based sequence retired with the Infrastructure container.

```mermaid
flowchart LR
    PR["Pull request\nci-web.yml build-and-test"]:::gate
    MERGE["Merge to main"]:::source
    BUILD["deploy-web.yml build\n(environment web)\nbuild, gates, Web Portal assembly, upload"]:::pipe
    DEPLOY["deploy-web.yml deploy\n(environment github-pages)"]:::pipe
    SITE["GitHub Pages site"]:::pages
    REVERT["Revert on main\n(NFR-OE5)"]:::fail
    GTM["GTM console\npublish a Tag Manager\ncontainer version (outside the pipeline)"]:::ext
    PREV["Publish the previous\nTag Manager container version"]:::fail

    PR --> MERGE --> BUILD --> DEPLOY --> SITE
    SITE -- "bad change found" --> REVERT --> BUILD
    GTM -. "runs on the site after consent" .-> SITE
    SITE -. "bad Tag Manager\ncontainer change" .-> PREV --> GTM

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef fail fill:#FFE4E6,stroke:#E11D48,color:#881337
    classDef ext fill:#F1F5F9,stroke:#64748B,stroke-dasharray:5 3,color:#334155
```

::: details Text version

1. A pull request runs `ci-web.yml` build-and-test.
2. The change merges to `main`.
3. The `deploy-web.yml` build job (environment `web`) runs the build, the gates, Web Portal assembly and the upload.
4. The `deploy-web.yml` deploy job (environment `github-pages`) publishes the GitHub Pages site.

When a bad change is found on the site, revert it on `main` (NFR-OE5). The revert runs the build job again.

The GTM console publishes Tag Manager container versions outside the pipeline. They run on the site after consent. A bad Tag Manager container change is undone by publishing the previous Tag Manager container version in the GTM console.

:::
