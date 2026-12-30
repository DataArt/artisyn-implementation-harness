---
id: 4971a0b5
type: Non-Functional Requirements
title: Environment and Secrets
description: Configuration and secrets per GitHub environment, and how secrets stay out of git
tags:
  [nfr, environment and secrets, deployment, gitleaks, secret scanning, github environments, region]
generated: { by: process:dev-implement, at: 2026-12-08T00:39:46Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Environment and Secrets

No secret may be committed, and each GitHub environment holds only its own configuration and secrets. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These targets govern the repository, its GitHub Actions workflows and environments, and local dev tooling (Log Hub) used in Claude Code sessions.

| Question                               | Answer                                                                                                                              |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Environments                           | `web` holds the site's build variables. `github-pages` publishes the site. `release` gates the harness release (NFR-ES3)            |
| Where secrets live                     | GitHub environment secrets, per environment (NFR-ES2). Today no workflow reads a secret besides `GITHUB_TOKEN`                      |
| How code gets configuration            | Build variables come from the `web` environment's `vars`. Region is deployment configuration only (NFR-3)                           |
| What keeps secrets out of git and logs | Gitleaks in CI (NFR-11) and Claude Code deny rules (NFR-12). Target, disabled today: secret scanning with push protection (NFR-ES1) |
| Rotation and revoke                    | Not applicable: no long-lived secret exists. Jobs use the per-job `GITHUB_TOKEN` and OIDC (NFR-14)                                  |
| Deploy identities                      | The per-job `GITHUB_TOKEN`; the Pages deploy job uses `id-token: write` for OIDC                                                    |

```mermaid
flowchart LR
    subgraph ENVS ["GitHub environments"]
        WEB["web\nbuild variables"]:::pipe
        PAGES["github-pages\nbranch policy"]:::pages
        REL["release\nrequired reviewers\n+ branch policy"]:::gate
    end
    GL["Gitleaks in CI\n(NFR-11)"]:::gate
    SS["Secret scanning\n+ push protection\ntarget, disabled today\n(NFR-ES1)"]:::target
    REPO["Repository"]:::source

    REPO --> GL
    REPO -.-> SS
    REPO --> WEB --> PAGES
    REPO --> REL

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef target fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
    style ENVS fill:#F8FAFC,stroke:#CBD5E1,color:#1E293B
```

::: details Text version

- Gitleaks in CI scans the Repository (NFR-11).
- The Repository has three GitHub environments: `web` (build variables), `github-pages` (branch policy) and `release` (required reviewers and branch policy).
- The `web` environment leads to `github-pages`.
- Secret scanning with push protection (NFR-ES1) is a target. It is disabled today.

:::

## Requirements

Carried targets keep their original IDs and wording.

| ID     | Category   | Requirement                                                                                                                                                                                            | Priority | Verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-2  | Security   | **Retired.** Credential loading from Secrets Manager no longer applies — the Auth container it supported is retired; there is no credential to load.                                                   | —        | Retired — no replacement.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| NFR-3  | Operations | Region is deployment configuration — never hardcoded in source or documentation                                                                                                                        | P1       | No automated lint rule or CI check enforces this today; currently a manual code-review convention (see `docs/Engineering Guide/01 Conventions.md`) — gap.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| NFR-11 | Security   | Secrets (API keys, tokens, credentials) must not be committed to the repository                                                                                                                        | P1       | CI gate: Gitleaks scans the full git history on every pull request and on every push to `main` (job `gitleaks` in `.github/workflows/ci-web.yml`, the only job of that workflow that runs on push; pinned binary + checksum, config in `.gitleaks.toml` — no `gitleaks-action` license/account required; matches `DataArt/artisyn-log-hub`'s pattern); the job fails on any detected secret. On PRs the `gitleaks` check is advisory, not required. The push run is the after-the-fact check on `main`: it catches a secret that reached `main` without a clean PR scan, either a bypass push or a merge past a red PR scan. The repository is public, so a secret pushed to `main` is exposed at once; the push scan detects it after the fact, it does not prevent it. The `main` ruleset keeps one bypass actor, the repository owner with mode "always" (accepted exception, see NFR-14), whose direct push skips the PR scan. GitHub native secret scanning and push protection, which would block such a push and are free on public repositories, are disabled (checked 2026-11-17); the push scan detects these cases after the fact. Enabling them is an open developer item in `docs/Engineering Guide/08 Harness Release Runbook.md` step 1. The scan uses `--log-opts="--all"`, so a secret on any fetched branch fails every scan until it is removed or allowlisted in `.gitleaks.toml`. Dependency vulnerability scanning stays on `yarn npm audit` in `ci-web.yml`'s `build-and-test` job — out of scope for this gate. For the Log Hub container, `.gitignore` lists `apps/log-hub/.local/` and `.artisyn/`; no automated check asserts they stay gitignored and untracked — gap. |
| NFR-12 | Security   | A Claude Code session running in this repo must never capture secret-bearing local paths introduced by dev tooling (Log Hub's server `.env`, hook's `apiKey`/`serverUrl` config) in its own transcript | P2       | `.claude/settings.json`'s `permissions.deny` carries `Read(./apps/log-hub/.local/**)` and `Read(./.artisyn/**)`; no automated check asserts both entries stay present — gap.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

Group targets, [confirmed 2026-12-08](https://github.com/DataArt/artisyn-implementation-harness/blob/main/docs/Stories/archive/%5BGH-28%5D%20Structured%20Non-Functional%20Concerns%20with%20best-practice%20defaults/impl/2-report.md).

| ID      | Target                | Value                                                                        | Unit / conditions                         | Source                                                                                                                     |
| ------- | --------------------- | ---------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| NFR-ES1 | Secret scanning       | GitHub secret scanning with push protection blocks a detected secret         | Every push to the repository              | [GitHub secret scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning)                   |
| NFR-ES2 | Secret store          | GitHub environment secrets, one set per environment                          | Secrets never shared between environments | [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) |
| NFR-ES3 | Environment isolation | `github-pages` and `release` environments, with a reviewer gate on `release` | Every deploy and release job              | [The Twelve-Factor App: Dev/prod parity](https://12factor.net/dev-prod-parity)                                             |

Not applicable:

| Interface target | Reason                                                              |
| ---------------- | ------------------------------------------------------------------- |
| Rotation         | No long-lived secrets; jobs use OIDC and the per-job token (NFR-14) |

## Verification

| ID      | Method                                                           | Pass criteria                                                        |
| ------- | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| NFR-ES1 | Read the repository's security and analysis settings             | Secret scanning and push protection are enabled                      |
| NFR-ES2 | List each environment's secrets and the workflows that read them | Each secret belongs to one environment and is read only there        |
| NFR-ES3 | Read each environment's protection rules                         | `release` has required reviewers; deploy jobs name their environment |

## Current evidence

| ID      | Evidence (checked 2026-12-08)                                                                 |
| ------- | --------------------------------------------------------------------------------------------- |
| NFR-ES1 | Not yet met. Secret scanning and push protection are disabled on the repository               |
| NFR-ES3 | Met: `release` has required reviewers and a branch policy; `github-pages` has a branch policy |
