---
id: 1e5bab93
type: Solution Design
title: 'DESIGN-20261207-0R8A — Design: Channel for Pi Users'
description: Install CLI pi provider, detection order, first-provider placement, recorded-provider command hints and per-channel install paths for pi users
tags: [implementation-harness, pi, channel, install cli, distribution]
generated: { by: process:design-solution, at: 2026-12-07T13:30:00Z }
updated: { by: process:design-solution, at: 2026-12-07T15:00:00Z }
---

# DESIGN-20261207-0R8A — Design: Channel for Pi Users

Pi users install through the existing five channels (AD-12). Channel count, attestation, release lane and install contract stay as they are.
[Architecture.md](Architecture.md) is the authority for the decisions cited here (AD-n).
Owner: `@implementation-harness`. Files: `bin/lib/providers.mjs`, `bin/artisyn-implementation-harness.mjs` in `skills/implementation-harness/`.

## Install CLI `init` flow

```mermaid
flowchart TD
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000

    INIT[init]
    FLAG{"--provider given?"}
    USE[use the requested providers, in flag order]
    DET[detect in order: claude, pi, codex, copilot]
    ANY{any provider found?}
    ERR["error: names .pi/ and --provider claude|codex|copilot|pi"]
    FIRST[take the first selected provider]
    PLACE[place the package in that provider's skills folder]
    LINE[print that provider's launch line]

    INIT --> FLAG
    FLAG -- yes --> USE --> FIRST
    FLAG -- no --> DET --> ANY
    ANY -- no --> ERR
    ANY -- yes --> FIRST
    FIRST --> PLACE --> LINE

    class INIT primary
    class USE,DET,FIRST,PLACE,LINE secondary
    class FLAG,ANY external
    class ERR problem
```

## Provider entry

`bin/lib/providers.mjs` gains:

```js
pi: { dir: '.pi', skills: '.pi/skills', prefix: '/skill:' }
```

`command()` renders `/skill:implementation-harness launch` for pi.

## Detection and placement

Rules (AD-13):

- Detection order is claude, pi, codex, copilot. `.pi/` is checked before `.agents/`, because `.agents/` is the shared Agent Skills folder, not a Codex-only marker.
- `--provider` flags win. When a flag is given, detection does not run.
- `init` places the package for the first selected provider only. The install contract and the single `path` in `package.local.json` are unchanged.
- Launch renders every selected provider from that one package (`references/host-capabilities.md`: all selected hosts may use one package).
- `doctor` reports `pi` as a provider value.

When no provider is found and no flag is given, the error message names `.pi/` among the detected folders and lists `--provider claude|codex|copilot|pi`.

## Command hints

`update` and `doctor` print the next-step command for every provider in the latest verified launch run's receipt, in that provider's syntax (AD-13).

The latest verified launch run is the run whose `verification.json` has the newest `verified_at` UTC timestamp. `scripts/finalize-launch.mjs` writes that timestamp.

| Source                                                                                                             | When used                    |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| `providers` in `.harness/state/launch/runs/<id>/materialization.json`, written by `scripts/materialize-launch.mjs` | A verified launch run exists |
| Every host that reads the package's folder                                                                         | No launch receipt exists yet |

In the fallback, a package in `.agents/skills/` gets two hints: Codex (`$implementation-harness …`) and pi (`/skill:implementation-harness …`).
A pi user whose package sits in `.agents/skills/` sees `/skill:implementation-harness patch apply` either way.

## Channels for pi

| Channel                                                         | Package lands in                                            | Start launch in pi                                                                        |
| --------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| install CLI from npm, `--provider pi`                           | `.pi/skills/implementation-harness/`                        | `/skill:implementation-harness launch`                                                    |
| install CLI from the Release ZIP, `--channel zip --provider pi` | `.pi/skills/implementation-harness/`                        | `/skill:implementation-harness launch`                                                    |
| Release ZIP unzipped by hand into `.pi/skills/`                 | `.pi/skills/implementation-harness/` (pi finds it directly) | `/skill:implementation-harness launch`                                                    |
| Release ZIP unzipped elsewhere                                  | That folder                                                 | `pi --skill <path-to-package> "/skill:implementation-harness launch"`                     |
| skills.sh                                                       | `.agents/skills/implementation-harness/` (pi reads it)      | `/skill:implementation-harness launch`                                                    |
| `gh skill`                                                      | `.github/skills/implementation-harness/`                    | `pi --skill .github/skills/implementation-harness "/skill:implementation-harness launch"` |
| plugin marketplace                                              | Not available for pi                                        | —                                                                                         |

`pi --skill <path>` loads the package for one run. Launch then renders the `.pi/` outputs described in [Design - Pi Adapter.md](<Design - Pi Adapter.md>).
Launch never excludes the package folder from pi (AD-5), so a package in `.agents/skills/` stays findable after launch.

Pi loads project skills only after project trust (AD-10). The install docs tell the user to trust the project through the interactive prompt or `/trust`.

## Update path

1. Refresh the package through the channel it came from.
2. Run `/skill:implementation-harness patch apply` in pi.

Use `pi --skill <path>` only for folders pi never scans: `.github/skills/` and a ZIP unzipped outside the project's skill folders.

## Verification

| Check                                   | Covers                                                                                                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| install CLI unit tests: detection       | Order claude, pi, codex, copilot; flags win; `.agents/` plus `.pi/` selects pi first                                                                                                        |
| install CLI unit tests: `--provider pi` | Placement in `.pi/skills/implementation-harness/`; launch line `/skill:implementation-harness launch`                                                                                       |
| install CLI unit tests: placement       | Package placed for the first selected provider only; single `path` in `package.local.json`                                                                                                  |
| install CLI unit tests: command hints   | `update` and `doctor` print one hint per provider in the newest verified receipt; without a receipt, one hint per host that reads the package's folder (Codex and pi for `.agents/skills/`) |
| install CLI unit tests: no provider     | Error text names `.pi/` and the four `--provider` values                                                                                                                                    |
| Live smoke (AD-14)                      | One install CLI install and one `pi --skill` start on a recorded pi version                                                                                                                 |

## Downstream docs

Updated at Publish:

- `docs/Harness/09 Distribution/01 Install.md`: Launch table pi row, install CLI `--provider` options and detection order claude, pi, codex, copilot. The `--provider` text says the first given provider decides placement. Add the `pi --skill` start note and the trust note.
- `docs/Harness/09 Distribution/00 Overview.md`: pi command rows.
