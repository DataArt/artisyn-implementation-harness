---
id: 8912decf
type: Container
title: Harness Release Pipeline Container
description: 'Design intent for the Harness Release Pipeline container: the PR stamps the harness version, an automatic build on merge attests it, and after a reviewer approves the release environment a release job tags it and two parallel publish jobs open all five channels at once'
tags:
  [
    harness-release-pipeline,
    release,
    version-harness,
    version-gate,
    attestation,
    release environment,
    approval gate,
  ]
generated: { by: process:okf-migration, at: 2026-11-16T21:31:28Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# Harness Release Pipeline Container

The harness is versioned in the PR, built on merge and published after a reviewer approves. The PR stamps the version. After the squash merge, an automatic build produces and attests the npm tarball and the Release ZIP. A `release` job then waits in the `release` environment; on approval it creates the tag, and two parallel publish jobs publish, so every channel opens at the same moment. It is the repository's only release lane, and it never pushes to `main`. Like Implementation Harness E2E, this is CI tooling, with no presence in the deployed site.

## Baseline diagram

```mermaid
flowchart LR
    subgraph PR ["  Feature branch (developer)  "]
        HV["⚙️ yarn harness:version\nNx Release + stamp + changelog"]:::source
        VG["✅ version-gate\nversion-harness.mjs --check"]:::source
    end

    subgraph PIPE ["  deploy-harness.yml — GITHUB_TOKEN only  "]
        BUILD["📦 build (automatic)\ntarball + ZIP + sha256\nattest · run artifact"]:::pipe
        GATE{{"🔒 release (approval)\ntag via API"}}:::gate
        PUB["🚀 publish-github-packages · publish-github\nparallel, each re-runnable"]:::pipe
    end

    subgraph CH ["  Channels  "]
        NPM["GitHub Packages npm\n(token-gated)"]:::channel
        REL["GitHub Release\nZIP · .sha256 · attestations"]:::channel
        MK["Marketplace · gh skill\nread the stamped tag"]:::channel
        SKS["skills.sh\ndefault branch, commit recorded"]:::channel
    end

    MAIN["📦 Protected main\nsquash merge"]:::source

    HV --> VG --> MAIN --> BUILD --> GATE --> PUB
    PUB --> NPM
    PUB --> REL
    PUB -.->|"tag ref"| MK
    MAIN -.-> SKS

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef gate fill:#FCE7F3,stroke:#BE185D,color:#831843
    classDef channel fill:#DCFCE7,stroke:#15803D,color:#14532D
    style PR fill:#EFF6FF,stroke:#1D4ED8
    style PIPE fill:#FFFBEB,stroke:#B45309
    style CH fill:#F0FDF4,stroke:#15803D
```

::: details Text version

1. On the feature branch, the developer runs `yarn harness:version` (Nx Release, stamp and changelog).
2. `version-gate` runs `version-harness.mjs --check`.
3. The change lands on protected `main` by squash merge.
4. In `deploy-harness.yml`, which uses `GITHUB_TOKEN` only, the build job runs automatically. It makes the tarball, ZIP and sha256, attests them and stores a run artifact.
5. The `release` job waits for approval, then tags through the API.
6. `publish-github-packages` and `publish-github` run in parallel. Each one can be re-run.
7. Publish writes to two channels: GitHub Packages npm (token-gated) and GitHub Release (ZIP, `.sha256`, attestations).

Two channels read from git and get no push. Marketplace and `gh skill` read the stamped tag ref. skills.sh reads the default branch, `main`, and records the commit.

:::

## Responsibilities

- On the feature branch: compute the version from the latest harness tag and the conventional commits after it (Nx Release; the repository itself is not versioned), stamp every shipped manifest, write the changelog entry (`yarn harness:version`); on every PR that touches the harness, its tooling or CI, `version-gate` checks the stamp and blocks harness PRs while a release waits for approval
- In this repository, the stamp also keeps `.harness/state/VERSION` at the stamped version. The `dev` and `design` version check reads that file
- On every merge (`build`): when the version is not fully published, build and attest the npm tarball and the Release ZIP + `.sha256` and keep them as a run artifact
- After approval: `release` creates the tag `v<version>` through the API (releases up to 4.0.2 carry the long tag `artisyn-implementation-harness-v<version>`; the release files keep that descriptive name, e.g. `artisyn-implementation-harness-v4.1.0.zip`); then, in parallel, `publish-github-packages` publishes to GitHub Packages and `publish-github` publishes the GitHub Release with the ZIP and `.sha256`

## Boundary contracts

- Input: the harness `package.json` at the merged commit is the single version source; the PR's commits that touch `skills/implementation-harness/` (scope-gated to `harness`) decide it
- Output: the channels in `docs/Harness/09 Distribution/index.md` — npm (token-gated), Release ZIP + `.sha256` + attestation (anonymous), the tag the marketplace and `gh skill` pin; skills.sh installs from the default branch and records the resolved commit
- Guarantee: a fully published version publishes nothing and asks no approval; a re-run finishes only what is missing; a failed attestation blocks publish
- Guarantee: the tag is created only after approval, so all channels open at once; the Release is published from a draft after its assets are attached, so it is complete when GitHub immutable releases freeze it
- Guarantee: integrity per channel — npm registry integrity, checked at publish to equal the attested tarball; ZIP `.sha256`, checked by the install CLI on `update` and by hand on a first ZIP install; attestations verifiable with `gh attestation verify`

## Constraints

- Releases happen only through this pipeline; the manual ZIP flow and the root semantic-release lane are retired
- Publish requires approval from a required reviewer of the `release` environment; the site deploy (`deploy-web.yml`) is separate and does not wait for it
- Release tags are `v<version>` from the release after 4.0.2 (decided 2026-11-17); a bridge tag `v4.0.2` on the `artisyn-implementation-harness-v4.0.2` commit keeps Nx computing from 4.0.2 rather than the old `v1.1.1`. ZIP installs whose install CLI is 4.0.2 or earlier build the old tag URL and update to 4.1.0 once by hand; the other channels are unaffected
- Between merge and approval, the marketplace manifests on `main` pin a tag that does not exist yet, so marketplace and `gh skill` installs of the new version fail in that window (accepted 2026-11-16)
- The `main` ruleset requires a PR, an up-to-date branch, a deployment to the `web` environment and the `build-and-test`, `docs-gate` (`ci-web.yml`) and `version-gate`, `harness-package`, `harness-unit` (`ci-harness.yml`) checks with source GitHub Actions (D-17 named the first three; extended 2026-11-17). Its one bypass actor, the repository owner (mode "always"), is an accepted deviation from NFR-14, decided 2026-11-17 for the owner's direct pushes; the pipeline itself needs no bypass (operation: runbook step 1); `harness-cli` stays advisory so one flaky OS runner cannot block a merge; `ci-harness.yml` starts on every PR and runs its harness checks only when the PR touches the harness, its tooling or CI, so its required checks always report (a skipped job reports success)
- The developer pushes the version commit (a `GITHUB_TOKEN` push starts no workflows); no workflow commits or pushes to `main`; the pipeline runs only with `GITHUB_TOKEN`, scoped per job, and needs no PAT, GitHub App or ruleset bypass (TD-5, 2026-11-16)
- Operation: `docs/Engineering Guide/08 Harness Release Runbook.md`. Implementation: `docs/System Architecture (LLD)/Harness Release Pipeline/00. Overview.md`
