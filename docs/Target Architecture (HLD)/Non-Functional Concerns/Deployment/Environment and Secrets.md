---
id: d4b55ee3
type: NFR Interface
title: Environment and Secrets — NFR Interface
description: NFR interface — what an Environment and Secrets concern doc must answer about configuration and secrets per environment, with sourced default targets
tags: [NFR interface, non-functional concerns, Deployment, Environment and Secrets]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Environment and Secrets — NFR Interface

## Purpose

How the system gets its configuration and secrets in each environment, and how
secrets stay out of source control. It follows the shared contract in
[NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- Which environments exist (for example dev, staging, production), and what keeps them apart?
- Where does each secret live, and who or what can read it?
- How does the code get configuration: from the environment, a config service or files?
- What stops a secret from reaching the repository, a log or a build artifact?
- How are secrets rotated, and how fast can a leaked secret be revoked?
- Which identities do deploys and running services use, and with what access?

## Applies when

The project deploys anywhere, cloud or on-prem, and the team confirmed the
Deployment group at launch.

## Default targets

Every default is a proposal. Confirm or edit each one for the system before
publishing.

| Target                | Default                                                | Unit / conditions                                  | Source                                                                                                                     |
| --------------------- | ------------------------------------------------------ | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Secrets in the repo   | Zero secrets committed                                 | Every branch, including history                    | [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) |
| Secret scanning       | Scan on every push and block a detected secret         | All repositories that hold the system's code       | [GitHub secret scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning)                   |
| Config source         | Configuration read from the environment, not from code | Every deployable service                           | [The Twelve-Factor App: Config](https://12factor.net/config)                                                               |
| Secret store          | One managed secret store per environment               | Secrets never shared between production and others | [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) |
| Environment isolation | Separate accounts, projects or networks for production | No production data or credentials in lower stages  | [The Twelve-Factor App: Dev/prod parity](https://12factor.net/dev-prod-parity)                                             |
| Rotation              | Rotate each long-lived secret at least every 90 days   | Revoke within 1 hour of a confirmed leak           | [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) |

Prefer short-lived credentials (workload identity, OIDC federation) over stored
keys. A short-lived credential needs no rotation target.

## Verification

- Run a secret scanner on every push and in CI. Fail the build on a finding.
- Scan the full history once when adopting the scanner. Rotate anything it finds.
- Check that each service starts with configuration from its environment only.
- List who can read each secret store. Review the list on a set schedule.
- Record each rotation and each revoke with its date.

## Tradeoffs

- A managed secret store adds a runtime dependency and some cost.
- Strict environment isolation makes debugging with production data harder.
- Frequent rotation needs automation, or it becomes manual toil.
