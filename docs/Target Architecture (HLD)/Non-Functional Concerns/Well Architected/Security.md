---
id: 1119638c
type: NFR Interface
title: Security — NFR Interface
description: NFR interface — what a Security concern doc must answer about data, identities, trust boundaries and audit, with sourced default targets
tags: [NFR interface, non-functional concerns, Well Architected, Security]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Security — NFR Interface

## Purpose

How the system protects its data, identities and trust boundaries, and how access
can be audited. It follows the shared contract in
[NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>). Secrets and pipeline controls have their own
interfaces under `Deployment/`.

## Must answer

- Which identities (people, services, agents) act on which resources, and with which
  permissions?
- How is least privilege applied and reviewed?
- Which data is sensitive, where does it live, and how is it protected in transit
  and at rest?
- Where are the trust boundaries, and what is checked when a request crosses one?
- Which actions are logged for audit, how long are the logs kept, and who can change
  them?
- How are vulnerabilities found, rated and fixed, and in what time?
- How does the team respond to a security incident?

## Applies when

Always. Every system, cloud or on-prem, has identities, data and trust boundaries.

## Default targets

Every default is a proposal. Confirm or edit each one for the workload and its
compliance duties before publishing.

| Target                 | Default                                                 | Unit / conditions                                   | Source                                                                                                               |
| ---------------------- | ------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Least privilege        | No wildcard permissions on production resources         | Every role and service identity, reviewed quarterly | [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)                              |
| Encryption in transit  | TLS 1.2 or later on every external and internal hop     | All network traffic that carries data               | [NIST SP 800-52 Rev. 2](https://csrc.nist.gov/pubs/sp/800/52/r2/final)                                               |
| Encryption at rest     | All stored sensitive data encrypted, keys managed apart | Databases, files, backups and logs                  | [OWASP Cryptographic Storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html) |
| Strong authentication  | MFA for every human with production access              | Admin consoles, source control, deploy tooling      | [OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)               |
| Auditable access       | Access to sensitive data and admin actions logged       | Tamper-evident, kept at least one year              | [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)                             |
| Vulnerability fix time | Critical within 7 days, high within 30 days             | From disclosure, CVSS severity                      | [CVSS v3.1 severity scale](https://www.first.org/cvss/v3.1/specification-document#Qualitative-Severity-Rating-Scale) |
| Application baseline   | OWASP ASVS Level 2                                      | Apps that handle personal or business data          | [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)                              |

The fix times are common practice, not set by CVSS. Replace them with any
contractual or regulatory deadline the project has.

Framework vocabulary:
[AWS Security](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html),
[Azure Security](https://learn.microsoft.com/en-us/azure/well-architected/security/),
[Google Cloud Security](https://cloud.google.com/architecture/framework/security).

## Verification

- Export roles and policies and check them for wildcards and unused permissions.
- Scan external and internal endpoints for TLS version and cipher suites.
- Inspect storage configuration for encryption and key ownership. This proves the
  setting, not the absence of plain-text copies elsewhere.
- Check the identity provider for MFA on every production-access account.
- Sample the audit log for a known admin action, and confirm it is kept and
  protected from change.
- Track open vulnerabilities by age and severity against the fix times.
- Assess against the chosen ASVS level, and record each failed control.

## Tradeoffs

- Tighter permissions mean more access requests and slower setup for new work.
- Longer log retention costs storage and raises privacy duties.
- Short fix times need automated dependency updates and fast, trusted releases.
