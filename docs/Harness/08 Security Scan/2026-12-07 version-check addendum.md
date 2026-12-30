---
id: 5358a4c9
type: Product Concept
title: 'Security Scan Addendum: version check'
description: Declares the GitHub releases request, git subprocess and developer-chosen update command that the dev and design version check adds
tags:
  [security-scan, addendum, version check, network, subprocess, implementation-harness, dev, design]
generated: { by: process:dev-document, at: 2026-12-07T19:58:17Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:13Z }
---

# Security Scan Addendum: version check

The `dev` and `design` version check adds one outbound request, one subprocess and one developer-chosen command to the harness. This addendum declares them. It supersedes three statements of the [2026-11-03 scan](<./2026-11-03 harness-bootstrap.md>) for this feature only. It records changed facts; it is not a new InfoSec scan.

```mermaid
flowchart LR
    VC["dev / design\nscripts/version-check.mjs"]:::skill
    GIT["git rev-parse --show-toplevel\n1 s timeout, no shell"]:::proc
    GH["api.github.com\nreleases/latest"]:::remote
    OUT["Message: semver values only"]:::skill
    DEV{"Developer picks\nUpdate now?"}:::gate
    CMD["Chosen channel update command,\nthen the patch apply route"]:::proc

    VC --> GIT
    VC -->|"GET, no token, no project data\n2 s timeout, redirects refused"| GH
    VC --> OUT --> DEV
    DEV -->|"yes"| CMD

    classDef skill fill:#ede9fe,stroke:#6d28d9,color:#3b0764
    classDef proc fill:#fef3c7,stroke:#b45309,color:#78350f
    classDef remote fill:#dcfce7,stroke:#15803d,color:#14532d
    classDef gate fill:#fce7f3,stroke:#be185d,color:#831843
```

::: details Text version

- The dev and design skills run `scripts/version-check.mjs`.
- The script runs `git rev-parse --show-toplevel` with a 1 s timeout and no shell.
- The script sends one GET to `api.github.com` `releases/latest`: no token, no project data, a 2 s timeout, redirects refused.
- The script prints a message with semver values only.
- The developer picks whether to update now. On yes, the chosen channel's update command runs, then the `patch apply` route.

:::

## Superseded statements

| 2026-11-03 statement                              | Now, for the version check                                                                                                                                                                                                   |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| External Connections: None; no network calls      | One HTTPS GET to `api.github.com/repos/DataArt/artisyn-implementation-harness/releases/latest` per `dev` or `design` start. It sends no token, no `Authorization` header and no project data. On by default, with an opt-out |
| One pinned local subprocess (`check-mermaid.mjs`) | A second subprocess: `git rev-parse --show-toplevel`, with a 1-second timeout and no shell, to find the project root                                                                                                         |
| No fetch-then-execute pattern                     | The script never executes remote content. When the developer picks **Update now**, the agent runs only the channel update command the developer chose, then the `patch apply` route. Nothing runs without that choice        |

## Controls

| Control           | Detail                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| Remote text       | Output carries only versions that match a strict semver pattern. Release names and bodies never reach the agent  |
| Request           | 2-second timeout, `redirect: error`, no cache. Every failure prints nothing                                      |
| Endpoint override | `ARTISYN_HARNESS_RELEASES_API` accepts `https:` or loopback `http:` only, as the install CLI's release base does |
| Files             | The script writes no files. Launch and full `patch apply` write `.harness/state/VERSION`, one semver line        |
| Opt-out           | `CHECK_ARTISYN_HARNESS_VERSION=false` (also `0`, `off`, `no`) skips the check and the request                    |
| Commands          | The agent runs no printed command unless the developer picks **Update now**. It never commits or pushes          |
| Dependencies      | `node:` built-ins only. The package gains no dependency                                                          |

## Package metadata

`skills/implementation-harness/SKILL.md` "External Connections" names the GitHub releases request. Its "Capabilities" field still says network access is limited to the declared version check. It does not yet name the developer-chosen update command; that rewording is TD-4 of GH-31 and ships with the next harness change.

Behaviour and message formats: [Update → Version check at start](<../09 Distribution/02 Update.md#version-check-at-start>).
