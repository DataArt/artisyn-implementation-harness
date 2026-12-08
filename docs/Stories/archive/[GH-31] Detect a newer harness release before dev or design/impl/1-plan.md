---
id: 47ab7a47
type: Implementation Plan
title: GH-31 Detect a newer harness release before dev or design — Plan
description: How dev and design each run their own version-check script at start and show update commands when a newer release exists.
tags: [harness, dev, design, version-check, distribution]
generated: { by: process:dev-plan, at: 2026-12-07T18:08:00Z }
updated: { by: process:dev-plan, at: 2026-12-07T18:08:00Z }
---

# GH-31: Detect a newer harness release before dev or design — Plan

| Field   | Value                                                                        |
| ------- | ---------------------------------------------------------------------------- |
| Ticket  | [GH-31](https://github.com/DataArt/artisyn-implementation-harness/issues/31) |
| Intent  | [0-intent.md](0-intent.md)                                                   |
| Branch  | `feat/GH-31-harness-version-check`                                           |
| Created | 2026-12-07                                                                   |

## Solution

Each of the `dev` and `design` canonical skills gets its own dependency-free script,
`scripts/version-check.mjs`. The two files are identical, so each skill stays
self-contained wherever it is installed. Both `TEMPLATE.md` files run the script as
their first action, before the entry check or resume detection. When it prints
something, the agent shows that text once and carries on. The script reads the local
version from a new committed file, `.harness/state/VERSION`. Launch and every full
`patch apply` write it, so it always names the harness version the project's
installed files come from (RF-001). The channel still comes from
`.harness/state/launch/package.json` when that record exists. It reads the remote
version from the GitHub releases API (`releases/latest`), with a 2-second timeout, on
every start (no cache). If local is older, it prints both versions and the update command
for the recorded channel. It then prints `patch apply` in the host's syntax. For the
`source` channel it suggests updating the source checkout instead. In every other
case it prints nothing and exits 0. The work sits in the product-context layer
(`docs/Harness/`). Tests run in **Implementation Harness E2E**. The release lane
(**Harness Release Pipeline**) is only read, never changed. The script copies
`compareVersions`, `releaseTag` and `updateCommand` from `bin/lib/reporter.mjs`
because an installed skill cannot import the package's `bin/`. It also copies the
`artisyn:` namespace rule for marketplace installs from the CLI's `hint()`.

```mermaid
flowchart LR
    S["dev / design start"]:::changed --> V["scripts/version-check.mjs"]:::changed
    L["launch / full patch apply"]:::changed -->|"write"| VF[".harness/state/VERSION<br/>deployed version"]:::changed
    V -->|"read"| VF
    V -->|"read, optional"| R[".harness/state/launch/package.json<br/>channel"]:::existing
    V -->|"GET, 2s timeout, every start"| G["GitHub releases API<br/>releases/latest"]:::existing
    V -->|"outdated only"| M["Message: versions,<br/>channel update command, patch apply"]:::changed
    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
    classDef existing fill:#2C3E50,stroke:#1A252F,color:#fff
```

- **Host syntax (RF-009).** The template passes
  `--invoke "{{provider:invoke:implementation-harness}}"`, so the manifest stays
  the source of truth for the `patch apply` prefix. It also passes
  `--skills-root {{provider:skills_root}}`, because Claude and Copilot share the
  `/` prefix but need different marketplace update commands. Marketplace installs
  on Claude, Codex and Copilot get the `artisyn:` form, as the CLI's `hint()` does.
- **Deployed version (RF-001, RF-012, developer decision).** `.harness/state/VERSION`
  holds one line, the plain semver of the package whose files the project last
  received in full, for example `4.6.0`. It is committed, so the whole team
  shares it. Two package helpers write it: `writeDeployedVersion(root, version)`
  in `scripts/lib/state-root.mjs` and a thin CLI,
  `scripts/record-version.mjs --root <project>`, which reads the version with
  `readPackageIdentity` from its own package. Launch writes it only at a
  verified finish (`finalize-launch.mjs --write`, status `verified`), with or
  without `--channel`, so a staged or stopped launch never marks the project
  current. `patch apply` runs the CLI after an `applied` run, or a verified no-op,
  across all installed providers on the current package. Bundle-argument, scoped
  and `partial` runs never write it. CLI `update` does not write it either, because
  the project's files only change with `patch apply`. The message clears on
  every channel once the update and a full `patch apply` have both run.
- **Missing version (developer decision).** There is no fallback to the record's
  `version`. If `.harness/state/VERSION` is missing or invalid, the script makes no
  network call and prints a message whose first line is the fixed marker
  `Harness version unknown`. The message says the file is missing and that
  `patch apply` (in the host's syntax) records it. The template then asks the
  developer once through the host's question tool (for example pi's
  `questionnaire`, or plain conversation when no tool exists), with two choices:
  **Continue without the check** or **Stop, I'll run `patch apply` first**. This
  is the only case where the check stops the flow. It should be rare: the new
  skills reach a project only through launch or a full `patch apply`, and both
  write the file. Scoped applies and hand copies are the exceptions.
- **Outdated (developer decision).** The outdated message starts with the fixed
  marker `Harness update available`. Its update and `patch apply` lines are
  machine-readable (`Update: <command>` and `Then: <command>`). The template has
  the agent ask once through the host's question tool, with three choices:
  - **Update now**: the agent runs the `Update:` command, then the
    `implementation-harness patch apply` route, and reports the result. The
    running skill was loaded before the update, so the agent then stops the
    current `dev`/`design` run. It asks the developer to start it again, in a
    new session for plugin installs. It never pushes or commits; those stay with
    the patch-apply route's own gates.
  - **I'll run it myself**: the agent shows the commands once and stops the
    current flow.
  - **Skip**: the flow continues.

  **Update now** is offered only when the channel is known and its update is a
  single command. With no record, or for ZIP and `source`, the choices are
  **I'll run it myself** and **Skip**. Updating is still never automatic: it
  happens only when the developer picks it.

- **Channel.** The record `.harness/state/launch/package.json` is read only for
  `channel`. With no record, the channel is unknown. The
  message then says to update through the channel the harness was installed
  from, and to run `patch apply`. It does not name a specific command (RF-013,
  documented gap).
- **Never blocks (RF-003, RF-011).** The template tells the agent to run the check
  once and never run the printed commands itself. One exception is allowed: if
  the host sandbox denies network access (Codex's default `workspace-write`), the
  agent asks once for network approval for this one command. If that is denied
  or not possible, it continues silently. With no cache, Codex users who have not
  allowed network access see this request on every start. The section also gives a narrow allowlist hint, as
  `dev/patterns/metrics.md` does.
- **Untrusted remote text (RF-005).** Output contains only versions that match
  `VERSION_PATTERN`, never raw remote strings. The request sends no
  `Authorization` header. `ARTISYN_HARNESS_RELEASES_API` accepts only https, or
  http on loopback, following the CLI's `validateReleaseBase`.
- **This repo (`source`).** `scripts/release/stamp-harness-version.mjs` also writes
  `.harness/state/VERSION` with the stamped version, so this repo's deployed version
  follows each PR's stamp instead of going stale after the next release.
- **Project root (RF-007).** `ARTISYN_HARNESS_PROJECT_ROOT`, then the git top level,
  then cwd, per `references/patch/06-patch-state.md`.
- **No cache (developer decision).** The script runs from the skill's own
  `scripts/` folder on every start and writes nothing. Offline starts pay at most
  the 2-second timeout. That supersedes RF-004.
- **Declared network call (RF-002).** The package `SKILL.md` metadata and the dev
  and design intents declare the call: endpoint, no token, no project data sent,
  opt-out variable. It is on by default, unlike Log Hub, which is opt-in.
- **Opt-out.** Set `ARTISYN_HARNESS_VERSION_CHECK=off` to skip the check, for CI and
  offline runs. Tests can point the API URL elsewhere with
  `ARTISYN_HARNESS_RELEASES_API`.
- **Remote tag.** The script accepts `v<version>` and the long
  `artisyn-implementation-harness-v<version>` tags. Drafts and pre-releases never
  count, because `releases/latest` excludes them.
- **TD-1.** The session-start hook evaluation stays as tech debt TD-1. It is not
  planned here.

## Acceptance Criteria

- [ ] `AC-1` — Rendered `dev` and `design` `SKILL.md` for every host (claude, codex, copilot, pi) run that skill's own `scripts/version-check.mjs` as the first action, before entry check or resume detection. They tell the agent to show the output once, to ask at most once for network approval when the sandbox denies it, and to keep going. Check: the materialized fixture in the unit tests and this repo's installed copies.
- [ ] `AC-2` — When local is older than the latest release, the script prints both versions, the recorded channel's update command (pinned where the channel pins) and `patch apply` in the host's syntax (`artisyn:` form for marketplace on Claude/Codex/Copilot). Check: unit cases per channel and host.
- [ ] `AC-3` — When local equals or is newer than the latest release, the script prints nothing and exits 0. Check: unit cases.
- [ ] `AC-4` — Offline, timeout (≤ 2 s), HTTP 403/429/5xx, malformed JSON, unparseable tag or a tag with extra text, missing or malformed launch record, a non-https/non-loopback API override, and the opt-out env var all give no output and exit 0. No request carries `Authorization`, even with `GITHUB_TOKEN` set. Check: unit cases against a local HTTP server, and timing of the timeout case.
- [ ] `AC-5` — The script writes no files: after a run with each outcome (outdated, current, offline), `git status` and the `.harness/state/` tree are unchanged. Every run calls the API once, with no cache. Check: unit cases and a live run in this repo.
- [ ] `AC-6` — In this repo (channel `source`) the check runs. When outdated, it tells you to update the source checkout and then run `patch apply`. A live run here against the real API exits 0. Check: unit case and a live run.
- [ ] `AC-7` — `dev/scripts/version-check.mjs` and `design/scripts/version-check.mjs` are byte-identical. They import only `node:` built-ins and write no files. The package gains no dependency. For every channel and host, the version comparison and tag match `bin/lib/reporter.mjs` (`compareVersions`, `releaseTag`, `updateCommand`). The `patch apply` line matches `bin/lib/providers.mjs` `command()` plus the `artisyn:` rule for `MARKETPLACE_PROVIDERS` (RF-014). Check: unit cases and a `package.json` diff.
- [ ] `AC-8` — An existing installed project gets the scripts and the template wiring through `patch apply`. Check: patch bundle applied to a disposable installed fixture.
- [ ] `AC-9` — Other lifecycle skills (`evolve`, `war`, `where-we-are`, `x-ray`) are unchanged, and TD-1 is in the report. Check: `git diff --stat`.
- [ ] `AC-10` — `.harness/state/VERSION` holds the package version after a verified launch finish (with and without `--channel`), after a full `applied` `patch apply`, after a verified no-op `patch apply`, and after `stamp-harness-version.mjs` in this repo. Staged or unverified launch runs, scoped, bundle-argument and `partial` patch runs, and CLI `update` leave it unchanged. After a fixture update plus a full `patch apply`, the check prints nothing. Without a record, the message gives the generic update line. Check: unit cases for `writeDeployedVersion`, `record-version.mjs` and the launch write, plus the Step 5 fixture runs (RF-001, RF-012, RF-013).
- [ ] `AC-11` — The package `SKILL.md` metadata no longer says "External Connections: None" or "no network calls". Instead it names the GitHub releases call: endpoint, no token, no project data, opt-out. The dev and design `INTENT.md` say the same. `references/patch/06-patch-state.md` lists `.harness/state/VERSION` as committed state, with who writes it and when. Check: diff (RF-002, RF-008).
- [ ] `AC-12` — A missing or invalid `.harness/state/VERSION` makes no network call. The script prints a message that starts with `Harness version unknown`, names `patch apply` in the host's syntax and exits 0. The record's `version` is never used, even when it is present. Rendered `dev` and `design` templates tell the agent to ask once, through the host's question tool, **Continue without the check** or **Stop, I'll run `patch apply` first**, and to follow the answer. Check: unit cases (script output with no HTTP request; templates per host).
- [ ] `AC-13` — When outdated, the output starts with `Harness update available` and carries `Update: <command>` (when the channel has a single update command) and `Then: <patch apply in host syntax>`. Rendered `dev` and `design` templates tell the agent to ask once, **Update now** / **I'll run it myself** / **Skip**, offering **Update now** only when an `Update:` line exists. **Update now** runs the update and then `patch apply`, then stops the flow and asks for a restart. **I'll run it myself** shows the commands and stops. **Skip** continues. Check: unit cases (script output per channel; templates per host).

## Steps

### Step 1 — Tests: version-check behavior and wiring

**Changes:**

- `apps/implementation-harness-e2e/src/tests/unit/version-check.spec.ts`: new Vitest unit cases for `AC-2`–`AC-7` and the script halves of `AC-12` and `AC-13`. They run the canonical script as a child process against temporary project roots (a launch record fixture) and a local `node:http` server that stands in for the releases API (`ARTISYN_HARNESS_RELEASES_API`). Cases cover outdated per channel and host, current, newer local, offline, timeout, 403/429/500, malformed JSON, the long tag, a tag with extra text, missing or malformed record, opt-out, a rejected URL scheme, no `Authorization` header with `GITHUB_TOKEN` set, no files written, `source` wording, dev/design byte equality, and parity with `bin/lib/reporter.mjs`.
- `apps/implementation-harness-e2e/src/tests/unit/state-root.spec.ts`, the launch finalize spec and `release/stamp-harness-version.spec.ts`: new cases for `AC-10`. They cover `writeDeployedVersion` and `readDeployedVersion` (including a rejected non-semver value) and `scripts/record-version.mjs`. They check that `finalize-launch.mjs --write` writes `.harness/state/VERSION` with and without `--channel`, that `materialize-launch.mjs` alone does not, and that the stamp writes it.
- `version-check.spec.ts` also adds the `AC-1` cases and the template halves of `AC-12` and `AC-13`. They materialize `dev` and `design` for the four hosts with the existing launch helpers, as `pi-provider.spec.ts` does. Then they assert the version-check call is the first action and its path matches the host's skills root.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit`
> Expected: the new cases fail because `version-check.mjs` and the template wiring are missing. Other cases pass.

### Step 2 — Script: `version-check.mjs` in dev and design

Depends on Step 1.

**Changes:**

- `skills/implementation-harness/canonical/skills/dev/scripts/version-check.mjs`: new file. It resolves the project root and reads the record. It fetches `releases/latest` with `AbortSignal.timeout(2000)` and compares versions. Only when local is outdated does it print the message. It always exits 0, and every error path is silent.
  The script takes `--invoke` and `--skills-root`. It resolves the root as
  `ARTISYN_HARNESS_PROJECT_ROOT`, then git, then cwd. It honours
  `ARTISYN_HARNESS_VERSION_CHECK=off` and validates `ARTISYN_HARNESS_RELEASES_API`.
- `skills/implementation-harness/canonical/skills/design/scripts/version-check.mjs`: a byte-identical copy.
- `canonical/skills/dev/INTENT.md` and `canonical/skills/design/INTENT.md`: add `scripts/version-check.mjs` to `companion_templates`.
- `skills/implementation-harness/SKILL.md`: reword metadata lines "External Connections" and "Capabilities". Drop "None" and "no network calls", and declare the releases call (RF-002).

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit`
> Expected: the `AC-2`–`AC-7` cases pass. The `AC-1` wiring cases still fail.
> Run: `node skills/implementation-harness/canonical/skills/dev/scripts/version-check.mjs --skills-root .pi/skills` in this repo, once live and once again straight after.
> Expected: exit 0, and output that matches the live comparison of record 4.5.0 with the latest release. `git status` shows no new files.

### Step 3 — Skill wiring: run the check at start

Depends on Step 2.

**Changes:**

- `canonical/skills/dev/TEMPLATE.md`: a new `## Version check — first action` section before `## Entry check`. It runs `node {{provider:skills_root}}/dev/scripts/version-check.mjs --invoke "{{provider:invoke:implementation-harness}}" --skills-root {{provider:skills_root}}`. If the output starts with `Harness version unknown`, the agent asks once through the host's question tool: **Continue without the check** or **Stop, I'll run `patch apply` first**. It then follows the answer (AC-12). If it starts with `Harness update available`, the agent asks **Update now** / **I'll run it myself** / **Skip** (only the last two when no single `Update:` command is given) and follows the answer (AC-13). Any other output is shown once, and the agent continues. If the host sandbox denies network access (Codex's default), the agent asks once for network approval for this one command. If that is refused or not possible, it continues silently. Apart from these cases, the check never makes the agent stop, ask, request permissions or retry, and the agent never runs the printed commands (RF-003, RF-011). The section includes a narrow allowlist hint.
- `canonical/skills/design/TEMPLATE.md`: the same section before `## Resume Detection`, using the design script path.
- `canonical/skills/dev/INTENT.md` and `canonical/skills/design/INTENT.md`: a Purpose line on the start-up check. It names the endpoint, says no token or project data is sent, and gives the opt-out (RF-002).

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit`
> Expected: all new cases pass, including `AC-1` for the four hosts. Nothing else regresses.
> Run: `yarn nx run implementation-harness-e2e:typecheck` and `yarn nx run implementation-harness-e2e:lint`
> Expected: both pass.

### Step 4 — Deployed version: `.harness/state/VERSION` from launch and patch apply

Depends on Step 1. Step 1 also writes the unit cases for this step: `writeDeployedVersion`, `record-version.mjs`, and the launch write with and without `--channel`.

**Changes:**

- `skills/implementation-harness/scripts/lib/constants.mjs`: move `VERSION_PATTERN` here. `bin/lib/reporter.mjs` re-exports it, so `bin` keeps importing from `scripts/lib` and never the reverse.
- `skills/implementation-harness/scripts/lib/state-root.mjs`: add `DEPLOYED_VERSION_RELATIVE = '.harness/state/VERSION'`, `writeDeployedVersion(root, version)` (which validates `VERSION_PATTERN` and writes atomically) and `readDeployedVersion(root)` (null when the file is missing or invalid).
- `skills/implementation-harness/scripts/record-version.mjs`: a new thin CLI. It reads its own package identity and writes `.harness/state/VERSION` in `--root`.
- `skills/implementation-harness/scripts/finalize-launch.mjs`: call `writeDeployedVersion` with the package identity when `--write` records status `verified`, whether or not `--channel` is given. `materialize-launch.mjs` does not write it.
- `skills/implementation-harness/references/patch/05-patch-apply.md`, section `3 — Verify and record`: run `node <package>/scripts/record-version.mjs --root .` after an `applied` run, or a verified no-op, across all installed providers on the current package. Bundle-argument, scoped and `partial` runs never run it.
- `scripts/release/stamp-harness-version.mjs` (repo tooling): also write `.harness/state/VERSION` with the stamped version.
- `skills/implementation-harness/references/patch/06-patch-state.md`: list `.harness/state/VERSION` as committed project state, who writes it and when.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit`
> Expected: the Step 4 cases pass (helper, CLI, launch write). The full fixture run is in Step 5 (`AC-10`).

### Step 5 — Distribution: patch bundle, installed copies, version stamp

Depends on Steps 3 and 4.

**Changes:**

- Run `implementation-harness patch prepare` for the canonical changes, to produce a new bundle under `skills/implementation-harness/patch/` and its `REGISTRY.md` row.
- Run `patch apply` on a disposable installed fixture (from an earlier package version) to prove the route for existing projects.
- Use the same patch flow to sync this repo's installed copies (`.claude/skills/`, `.agents/skills/`, `.pi/skills/` for dev and design) and reconcile any local drift. The full apply writes this repo's first `.harness/state/VERSION`.
- Run `yarn harness:version` to stamp the harness version for this PR. With Step 4 in place, the stamp also writes `.harness/state/VERSION`, so this repo's file matches the stamped version. That covers the case where the apply above wrote the pre-stamp version.

**Verification:**

> Check: the patch receipt and the changed files on the fixture. The fixture's installed `dev` and `design` contain `version-check.mjs` and the start-up section, and a run there exits 0. After a full apply, the fixture's `.harness/state/VERSION` equals the installed package version and the record is unchanged. After a provider-scoped apply on a second fixture copy, `.harness/state/VERSION` is unchanged (`AC-10`). In this repo, `.harness/state/VERSION` equals `skills/implementation-harness/package.json` `version` after the stamp.
> Run: `node scripts/ci/check-pack.mjs` and `node scripts/release/version-harness.mjs --check`
> Expected: both pass. Then run `/skill:dev` entry in this repo and see the check run first, with no output or with the update message.

## Documentation scope

For the Document stage (RF-010): `docs/Harness/09 Distribution/02 Update.md` gets a section on the start-up check, covering what it compares, the message, the 2-second timeout with no cache, the opt-out variable and the `source` wording. It also gets `.harness/state/VERSION`: what it holds, who writes it, and that the check compares against it, not against the package on disk. The section notes three more things. Per-user marketplace plugins can lag behind a teammate's committed `.harness/state/VERSION` without any message (RF-015). Codex may ask once for network approval (RF-011). With no launch record, the message cannot name the channel's command (RF-013). `docs/Harness/09 Distribution/01 Install.md` gets a line saying that launch writes `.harness/state/VERSION`. The package `CHANGELOG.md` entry comes through `yarn harness:version`.
