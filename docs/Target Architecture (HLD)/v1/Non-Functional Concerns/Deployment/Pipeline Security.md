---
id: 2a08a9aa
type: Non-Functional Requirements
title: Pipeline Security
description: 'CI and release targets: analysis and dependency gates, action pinning, Scorecard and SLSA provenance'
tags:
  [nfr, pipeline security, deployment, codeql, npm audit, slsa, attestations, scorecard, release]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Pipeline Security

Untrusted code and dependencies are stopped at the pull request, and every released harness artifact carries provenance that a consumer can verify. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These targets govern the GitHub Actions workflows (`ci-web.yml`, `ci-harness.yml`, `deploy-web.yml`, `deploy-harness.yml`), the setup composite action, and the Harness Release Pipeline's artifacts.

| Question                               | Answer                                                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Checks on every pull request           | `yarn npm audit` (NFR-PS2), lint, typecheck, test, build gates and Gitleaks; CodeQL is a target (NFR-PS1)        |
| How actions are pinned                 | Third-party actions by full commit SHA; first-party `actions/*` may use a version tag (NFR-PS3)                  |
| Pipeline token access                  | Read by default, write per job only (NFR-S1 in [Security](<../Well Architected/Security.md>), NFR-14)            |
| Who changes the pipeline, who releases | Workflow changes go through pull request review; a required reviewer of `release` approves each release (NFR-14) |
| How a consumer verifies an artifact    | `.sha256` and build provenance attestations (NFR-15, NFR-PS5)                                                    |
| How posture is measured                | Target: OpenSSF Scorecard (NFR-PS4). No Scorecard run is configured today                                        |

```mermaid
flowchart LR
    PR["Pull request"]:::source
    GATES["ci-web.yml / ci-harness.yml\naudit, lint, test, build"]:::gate
    CODEQL["CodeQL\ntarget, not in place\n(NFR-PS1)"]:::target
    MAIN["Merge to main"]:::source
    BUILD["deploy-harness.yml build\nattest provenance (NFR-15)"]:::pipe
    APPROVE["release environment\nrequired reviewer (NFR-14)"]:::gate
    PUBLISH["Tag, GitHub Release,\nGitHub Packages"]:::pkg

    PR --> GATES --> MAIN --> BUILD --> APPROVE --> PUBLISH
    PR -.-> CODEQL

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef pkg fill:#FCE7F3,stroke:#DB2777,color:#831843
    classDef target fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
```

::: details Text version

1. A pull request runs `ci-web.yml` / `ci-harness.yml`: audit, lint, test and build.
2. The change merges to `main`.
3. The `deploy-harness.yml` build attests provenance (NFR-15).
4. The `release` environment needs a required reviewer (NFR-14).
5. After approval, the pipeline publishes the tag, the GitHub Release and GitHub Packages.

CodeQL on pull requests (NFR-PS1) is a target, not in place.

:::

## Requirements

Carried targets keep their original IDs and wording.

| ID     | Category | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                            | Priority | Verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-8  | Security | **Retired.** The PR-triggered-CI/deploy-credentials boundary no longer applies — the Infrastructure container is retired; no AWS OIDC or deploy roles remain for this site.                                                                                                                                                                                                                                                                            | —        | Retired — no replacement.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| NFR-14 | Security | The harness release, the repository's only release lane, holds no long-lived credential and needs no ruleset bypass: no workflow commits or pushes to `main`, every step runs with the default `GITHUB_TOKEN`, scoped per job, and checkout does not persist it; write access to tags, packages and releases exists only in the jobs that run after a required reviewer of the `release` environment approves; the `main` ruleset has no bypass actors | P1       | `deploy-harness.yml` sets top-level `permissions: {}`, gives the `build` job read access plus `id-token`/`attestations` write, the `release` job `contents: write` with `environment: release`, `publish-github-packages` `contents: read` + `packages: write` and `publish-github` `contents: write` (both need `release`), sets `persist-credentials: false` on checkout, references no secret besides `GITHUB_TOKEN`, and creates the release tag through the API only in the `release` job; `workflows.spec.ts` in Implementation Harness E2E asserts the job split, the environment, the per-job permissions, no push to `main` and no release token. The ruleset's empty bypass list and the environment's required reviewers are set by hand (runbook steps 1 and 2); no automated check asserts them — gap. Accepted deviation, decided 2026-11-17: the `main` ruleset keeps one bypass actor, the repository owner, with bypass mode "always", so the owner can push straight to `main`; such a push skips the PR checks, and the push-to-main `gitleaks` scan only detects a secret after the fact. The release pipeline itself uses no bypass. The same person is the only required reviewer of `release`, with self-review allowed (checked 2026-11-17). |
| NFR-15 | Security | Every released harness artifact is integrity-verifiable: the ZIP ships with a `.sha256` (the install CLI checks it on `update`; on a first install from the ZIP the user verifies it by hand), npm installs rely on registry integrity, the marketplace and `gh skill` channels pin a tag and skills.sh records the commit it resolved, and the tarball and ZIP carry build provenance attestations created before publish                             | P1       | `deploy-harness.yml` runs `actions/attest-build-provenance` on both artifacts in the `build` job, before the `release` and publish jobs can start, and uploads the `.sha256` with the ZIP; `publish-github-packages` packs the workspace again, fails before publish unless that pack is byte-identical (`cmp`) to the attested tarball, publishes, then fails unless the registry's `dist.integrity` is the attested tarball's sha512, so the package on GitHub Packages is the attested tarball; the install CLI's `update` verifies the downloaded ZIP bytes against the checksum before extraction and swap (`skills/implementation-harness/bin/artisyn-implementation-harness.mjs`); attestations are verifiable with `gh attestation verify` for both the ZIP and the GitHub Packages tarball; the manual first-install check has no automated enforcement — gap.                                                                                                                                                                                                                                                                                                                                                                                              |

NFR-14's text says the `main` ruleset has no bypass actors. Its own verification and NFR-11's record an accepted owner bypass, decided 2026-11-17. The text is carried word for word; its wording is a separate decision, tracked as RF-44 in the [GH-28 report](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md).

Group targets, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md). Token permissions are NFR-S1 in [Security](<../Well Architected/Security.md>).

| ID      | Target              | Value                                                                                              | Unit / conditions                        | Source                                                                                                                                                    |
| ------- | ------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-PS1 | Static analysis     | CodeQL runs on every pull request; high or critical findings block merge                           | Every language in the repository         | [OWASP Source Code Analysis Tools](https://owasp.org/www-community/Source_Code_Analysis_Tools)                                                            |
| NFR-PS2 | Dependency scanning | Runs on every pull request; high or critical known flaws block merge                               | Direct and transitive dependencies       | [OWASP Dependency-Check](https://owasp.org/www-project-dependency-check/)                                                                                 |
| NFR-PS3 | Pinned actions      | Third-party actions pinned to a full commit SHA; first-party `actions/*` may stay on a version tag | Every workflow and composite action file | [GitHub Actions security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) |
| NFR-PS4 | Scorecard           | OpenSSF Scorecard score of at least 7.0                                                            | Measured on `main`, weekly               | [OpenSSF Scorecard](https://github.com/ossf/scorecard)                                                                                                    |
| NFR-PS5 | Provenance          | SLSA Build Level 2 provenance for every released artifact                                          | Signed, generated by the hosted build    | [SLSA Build Levels](https://slsa.dev/spec/v1.0/levels)                                                                                                    |

## Verification

| ID      | Method                                                                | Pass criteria                                              |
| ------- | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| NFR-PS1 | Read the code scanning setup and the `main` ruleset's required checks | CodeQL runs on pull requests and its check is required     |
| NFR-PS2 | Read the audit step and its job's required status                     | The step fails at high or critical and its job is required |
| NFR-PS3 | Review every `uses:` line in `.github/`                               | Every third-party action uses a 40-character commit SHA    |
| NFR-PS4 | Run OpenSSF Scorecard on a schedule and keep the score history        | Score is 7.0 or higher                                     |
| NFR-PS5 | `gh attestation verify` on the ZIP and the GitHub Packages tarball    | Both verify against this repository's workflow             |

## Current evidence

| ID      | Evidence (checked 2026-12-08)                                                                                                                                                                                                                |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-PS1 | Not yet met. No CodeQL workflow exists, and code scanning default setup is not configured                                                                                                                                                    |
| NFR-PS2 | Met: `ci-web.yml`'s required `build-and-test` job runs `yarn npm audit --all --severity moderate`, which fails at moderate and above                                                                                                         |
| NFR-PS3 | No workflow or composite action uses a third-party action today; every `uses:` is a first-party `actions/*` tag or a local action. Gitleaks runs as a pinned binary checked against its SHA-256. No check enforces the rule for a new action |
| NFR-PS4 | Not yet met. No Scorecard run is configured, so no score exists                                                                                                                                                                              |
| NFR-PS5 | Met: `deploy-harness.yml` runs `actions/attest-build-provenance` on the ZIP and the tarball in the `build` job (NFR-15)                                                                                                                      |
