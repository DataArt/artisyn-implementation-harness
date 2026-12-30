---
id: c4e17a02
type: Product Concept
title: Distribution
description: How the Artisyn Implementation Harness is distributed — package identity, the five pinned channels, the install contract, the inbound improvement path and host support status
tags:
  [
    distribution,
    channels,
    implementation-harness,
    artisyn-implementation-harness,
    plugin marketplace,
    github packages,
    skills.sh,
    gh skill,
    release zip,
    pinning,
    install contract,
    harness state,
    hosts,
    pi,
  ]
generated: { by: process:okf-migration, at: 2026-11-16T21:31:28Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Distribution

> Applies from release 4.0.0, the first release cut by the release pipeline.

Every approved harness release ships to five channels at once, and every project installs a pinned version of the same read-only package.

```mermaid
flowchart LR
    subgraph REPO["Source repo: DataArt/artisyn-implementation-harness"]
        SRC["Harness source"]
    end

    subgraph PIPE["Release (build on merge, publish after approval)"]
        REL["Version in PR · build · approve · tag · publish"]
    end

    subgraph CH["Channels (pinned)"]
        C1["Plugin marketplace dataart"]
        C2["GitHub Packages npm + install CLI"]
        C3["skills.sh"]
        C4["gh skill"]
        C5["GitHub Release ZIP"]
    end

    subgraph CONS["Consumer project"]
        PKG["Installed package (read-only)"]
        L["launch · patch apply · reindex-graph"]
        ST[".harness/state/"]
        PF["Permanent project files"]
    end

    SRC --> REL
    REL --> C1
    REL --> C2
    REL -->|"default branch, commit recorded"| C3
    REL -->|"tag"| C4
    REL --> C5
    C1 --> PKG
    C2 --> PKG
    C3 --> PKG
    C4 --> PKG
    C5 --> PKG
    PKG --> L
    L --> ST
    L --> PF

    classDef source fill:#dbeafe,stroke:#1d4ed8,color:#172554
    classDef pipeline fill:#fef3c7,stroke:#b45309,color:#78350f
    classDef channel fill:#dcfce7,stroke:#15803d,color:#14532d
    classDef consumer fill:#ede9fe,stroke:#6d28d9,color:#3b0764
    classDef state fill:#fce7f3,stroke:#be185d,color:#831843
    class SRC source
    class REL pipeline
    class C1,C2,C3,C4,C5 channel
    class PKG,L consumer
    class ST,PF state
    style REPO fill:#eff6ff,stroke:#1d4ed8
    style PIPE fill:#fffbeb,stroke:#b45309
    style CH fill:#f0fdf4,stroke:#15803d
    style CONS fill:#f5f3ff,stroke:#6d28d9
```

::: details Text version

- Source repo `DataArt/artisyn-implementation-harness` holds the harness source.
- The release builds on merge and publishes after approval: version in the PR, build, approve, tag, publish.
- The release publishes to five pinned channels:
  - Plugin marketplace `dataart`.
  - GitHub Packages npm and the install CLI.
  - skills.sh, from the default branch with the commit recorded.
  - `gh skill`, from the tag.
  - GitHub Release ZIP.
- Every channel delivers the installed package (read-only) into the consumer project.
- The package runs `launch`, `patch apply` and `reindex-graph`, which write `.harness/state/` and the permanent project files.

:::

## What is distributed

One package carries one name per role.

| Thing                    | Name                                                                                                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source repository        | `DataArt/artisyn-implementation-harness`                                                                                                                                               |
| npm package              | `@dataart/artisyn-implementation-harness`                                                                                                                                              |
| Release tag              | `v{version}`, e.g. `v4.1.0`; releases up to 4.0.2 keep the long tag `artisyn-implementation-harness-v{version}`                                                                        |
| Release ZIP              | `artisyn-implementation-harness-v{version}.zip`, attached to the `v{version}` release                                                                                                  |
| Skill                    | `implementation-harness`                                                                                                                                                               |
| Plugin                   | `artisyn` in marketplace `dataart`                                                                                                                                                     |
| Command, plugin installs | `/artisyn:implementation-harness launch` (Codex `$artisyn:implementation-harness launch`; where Codex lists plugin skills without the plugin prefix, `$implementation-harness launch`) |
| Command, direct installs | `/implementation-harness launch` (Codex `$implementation-harness launch`, pi `/skill:implementation-harness launch`) — npm CLI, ZIP, skills.sh, `gh skill`                             |

## Channels

The harness ships through five channels; only the npm channel needs a token.

| #   | Channel                                                                                     | Access                |
| --- | ------------------------------------------------------------------------------------------- | --------------------- |
| 1   | Plugin marketplace `dataart` in the harness repo — Claude Code, Codex, Copilot CLI (not pi) | No token              |
| 2   | GitHub Packages npm `@dataart/artisyn-implementation-harness`, with the install CLI         | `read:packages` token |
| 3   | skills.sh                                                                                   | No token              |
| 4   | `gh skill`                                                                                  | No token              |
| 5   | GitHub Release ZIP, with `.sha256` and a build attestation                                  | No token              |

The marketplace and `gh skill` channels read the repository at the release tag. skills.sh installs from the default branch and records the commit it resolved at install time. npm and the ZIP are artifacts the release workflow publishes. Codex and Copilot CLI marketplace values follow the official host documentation.

Curated third-party directories are not a channel.

## Hosts

The package supports four coding-agent hosts, all installed from the same package through the same channels.

| Host        | Status                                           | Launch command, direct install         |
| ----------- | ------------------------------------------------ | -------------------------------------- |
| Claude Code | Supported                                        | `/implementation-harness launch`       |
| Codex       | Supported                                        | `$implementation-harness launch`       |
| Copilot CLI | Supported                                        | `/implementation-harness launch`       |
| pi (pi.dev) | Supported from harness 4.6.0, tested on pi 1.8.0 | `/skill:implementation-harness launch` |

Pi has its own provider entry in the canonical manifest and its own runtime procedures.

- Pi resources live under `.pi/` in the consumer project. Its instructions file is `AGENTS.md`, shared with Codex when both hosts are installed. Claude Code keeps `CLAUDE.md`.
- Pi installs through every channel except the plugin marketplace. Channel count, attestation, release lane and install contract do not change.
- Pi loads `.pi/` and `.agents/skills` only in a trusted project. Nothing the harness ships bypasses that trust.
- The package ships no pi extensions. Each pi procedure detects the tools the session exposes and falls back when one is missing.
- Model credentials never live in the project.
- The pi claim rests on deterministic tests and a live smoke on pi 1.8.0. It is re-checked on each pi minor release.

The full pi rules are in [AI Coding Tool Compatibility](<../../Engineering Guide/04 AI Coding Tool Compatibility.md#pi>).

## Pinning

Every install pins a version: a release tag, a semver version, or (skills.sh) the default-branch commit recorded at install time.

- Marketplace entries and `gh skill` installs pin a release tag, never `main`.
- ZIP links point at the tag's Release page, never at `/releases/latest`.
- The harness tag is the only release tag the repository creates; the repository itself is not versioned.

## Install contract

The installed package is read-only and replaceable; everything a project owns lives in the project.

| Rule             | Contract                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| Package          | Read-only and replaceable. It can be removed after launch.                                             |
| Consumer project | Runs `launch`, `patch apply` and `reindex-graph`.                                                      |
| Source repo      | `patch harvest` and `patch prepare` run only in the harness source repository.                         |
| Update           | Refresh the package through its channel, then run `patch apply`, then `reindex-graph` when OG changed. |
| Runtime state    | Lives in the project at `.harness/state/`.                                                             |

Each project tracks its own authored edges in `docs/.og/edges.tsv`. The package ships an empty seed file for fresh installs and the `docs/.ogignore` defaults. Generated graph data stays out of Git. A project on 4.2–4.4 switches with one bundle and one package command, `scripts/migrate-edges.mjs`. An earlier project finishes the 4.2 path first ([Update → Prerequisite](<02 Update.md#prerequisite>)). [Update → Updating to 4.5.0](<02 Update.md#updating-to-4-5-0-authored-edges-in-tsv>)

## Improvements from projects

Downstream teams send improvements to the source repository; they come back to every project with the next release.

1. A team reports a problem or proposes an improvement as an issue or PR on `DataArt/artisyn-implementation-harness`, using the existing issue forms.
2. Maintainers harvest it in the source repository.
3. It reaches projects in the next harness release through `patch apply`.

## In this section

| Page                                                            | Contents                                                                                                                                                     |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [01 Install](<./01 Install.md>)                                 | Install checklist per channel, launch per host including pi, checking and verifying an install, `init` options, project state                                |
| [02 Update](<./02 Update.md>)                                   | Pinned update commands, CLI update rules, `doctor` and per-provider hints, baselines in `patch apply`, the `reindex-graph` step, the 4.2.0 and 4.5.0 updates |
| [03 Versioning and Releases](<./03 Versioning and Releases.md>) | One version, the release workflow and re-runs, integrity, rollback                                                                                           |
