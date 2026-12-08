---
id: c0f0ad50
type: Design Research
title: DESIGN-20261207-0R8A — Research: Channel for Pi Users
description: Neutral options research for D2, how pi users get the implementation-harness package
tags: [implementation-harness, pi, channel, distribution, research]
generated: { by: process:design-research, at: 2026-12-07T11:20:00Z }
updated: { by: process:design-evaluate, at: 2026-12-07T12:30:00Z }
---

# DESIGN-20261207-0R8A: Channel for Pi Users — Research

_Produced by the 🔍 Research phase. Owned by `@product-architect`. Do not edit after Evaluate phase begins._

This doc covers Frame decision 2 (D2) only. It lists options and makes no recommendation.

## Context

D2 decides how a pi project gets the `implementation-harness` package.
The Frame (`design/00 Frame.md`) sets three bounds.
Releases go only through the Harness Release Pipeline.
No credentials sit in the repo.
Pi loads `.pi/` and `.agents/skills` only after project trust.

**Current platform facts:**

| Fact                              | Detail                                                                                              | Source                                                                                         |
| --------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Five pinned channels              | Marketplace `dataart`, GitHub Packages npm with the install CLI, skills.sh, `gh skill`, Release ZIP | `docs/Harness/09 Distribution/00 Overview.md` §Channels, Terminology "Channel" row, Runbook §6 |
| Every install is pinned           | The installed package is read-only and can be removed after launch                                  | Overview §Pinning, §Install contract                                                           |
| Integrity differs by channel type | Git channels are verified by the pinned tag or commit. npm and the ZIP carry a build attestation    | `03 Versioning and Releases.md` §Integrity                                                     |

**Pi 1.8.0 facts:**

| Topic           | Behaviour                                                                                                                                                                         | Source        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Package sources | A pi package comes from `npm:`, `git:` or a local path. Git tags and exact npm versions are pinned. `pi update` does not move a configured ref                                    | `packages.md` |
| Install scope   | `pi install` writes to `~/.pi/agent/settings.json`. With `-l` it writes to `.pi/settings.json`, which pi reads only after project trust                                           | `packages.md` |
| Dependencies    | Pi installs a package's `dependencies` for npm and git sources                                                                                                                    | `packages.md` |
| Local paths     | A local-path package loads in place, without copying                                                                                                                              | `packages.md` |
| Manifest        | A `pi` key in `package.json` declares skills and extensions. A conventional `skills/` folder works without it                                                                     | `packages.md` |
| Gallery         | The pi package gallery lists npm packages with the `pi-package` keyword                                                                                                           | `packages.md` |
| Skill discovery | Pi searches `.pi/skills` and `.agents/skills` recursively. It does not check that a skill name matches its folder (L83). On a name clash, the first skill found wins and pi warns | `skills.md`   |
| Trust           | Project trust guards `.pi/*` and `.agents/skills`. Context files load without trust                                                                                               | `security.md` |

## Options

### Option A — The five channels as they are, plus `--provider pi` (minimal change)

**Description:** No new channel. The install CLI (npm and ZIP) gets a pi provider. It places the package where pi looks (`.pi/skills/` or `.agents/skills/`, depending on D1) and prints `/skill:implementation-harness launch`. skills.sh already writes to `.agents/skills/`, which pi finds after trust. The marketplace stays Claude, Codex and Copilot only. `gh skill` writes to `.github/skills/`, which pi does not search. For pi, `gh skill` is either documented as unsupported or works through a `skills` path in `.pi/settings.json`.

**Industry precedent:** CO1T D2 chose one marketplace manifest for three hosts, so one artifact serves many clients. The vercel-labs `skills` CLI writes one skill into several agents' folders. `init --framework X` installers such as shadcn and Storybook do the same per framework.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F

    S["Harness release (unchanged lane)"]
    NPM["GitHub Packages npm + CLI"]
    ZIP["Release ZIP + CLI"]
    SK["skills.sh"]
    GH["gh skill -> .github/skills"]
    MK["Marketplace (no pi client)"]
    PLACE[".pi/skills or .agents/skills<br/>init --provider pi"]
    T["Project trust prompt"]
    PI["pi: /skill:implementation-harness launch"]

    S --> NPM --> PLACE
    S --> ZIP --> PLACE
    S --> SK -->|".agents/skills"| PLACE
    S -.-> GH
    S -.-> MK
    PLACE --> T --> PI

    class S primary
    class NPM,ZIP,SK secondary
    class PLACE,PI external
    class GH,MK problem
    class T gate
```

**Pros:**

- No change to Terminology, the release pipeline, the CLAUDE.md container table or the channel count.
- Attestation is unchanged: npm and the ZIP stay attested, and skills.sh keeps its recorded commit.
- The package is still placed in the project and stays read-only and removable, so the install contract holds.
- `doctor` and the `update` flow keep working, provided the install record names the pi provider.

**Cons:**

- There is no pi-native `pi install` or `pi update`. Pi users learn a non-pi command.
- Pi has no marketplace equivalent, so the marketplace channel does nothing for pi.
- `gh skill` either drops out for pi or needs settings wiring.
- No path to the pi gallery.
- Extensions are delivered only if launch writes them (D1 option B, ship extensions).

**Unknowns / risks:**

- **Wrong host detected.** Detection uses `.claude/`, `.agents/` and `.github/` (`providers.mjs`). A pi-only project that has `.agents/` is detected as Codex and is shown the `$` prefix.
- **Only one provider is placed.** `init` places the package only for `providers[0]` (`bin/artisyn-implementation-harness.mjs` L133), although `--provider` is documented as repeatable.
- **Detection order.** If `.pi/` joins detection, its place in the order is a new decision.

**Fit against ECs:**

| EC  | Fit                                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------ |
| EC1 | Yes, through the CLI or skills.sh                                                                                  |
| EC2 | Neutral to the channel. Extensions come only through launch                                                        |
| EC3 | The npm token stays in the environment, as today                                                                   |
| EC4 | A Codex and pi pair can share one `.agents/skills` copy. A separate `.pi/skills` copy clashes by name and pi warns |
| EC5 | Deterministic e2e can cover the CLI provider entry                                                                 |
| EC6 | Neutral                                                                                                            |
| EC7 | Both `.pi/skills` and `.agents/skills` need trust, and the docs must say so                                        |

---

### Option B — Native pi package from git at the release tag (sixth channel, git type)

**Description:** Users run `pi install -l git:github.com/DataArt/artisyn-implementation-harness@v<version>`. Pi clones the repo at the tag. It finds the skill through a `pi` key in the repo-root `package.json` (for example `pi.skills: ["./skills/implementation-harness"]`) or through the conventional root `skills/` folder. That folder now holds only `implementation-harness/SKILL.md`. Like `gh skill` and the marketplace, this reads the repo at the tag, so no new publish job is needed.

**Industry precedent:** Pi's own docs use `pi install git:github.com/example/pi-tools@v1`. Go modules and Homebrew taps both treat a git tag as the version. The Claude and Codex marketplace `git-subdir` source pinned to a `ref` was CO1T OQ-2.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef newchannel fill:#DB2777,stroke:#9D174D,color:#fff

    S["Approve -> tag v{version}"]
    FIVE["Existing five channels"]
    G["Sixth channel: pi install -l git:...@v{version}"]
    ROOT["Repo root: package.json pi key<br/>or conventional skills/"]
    DEP["Root dependency install?"]
    CACHE["pi git checkout (runtime source)"]
    T[".pi/settings.json -> trust"]
    PI["/skill:implementation-harness launch"]

    S --> FIVE
    S --> G --> ROOT --> CACHE
    ROOT -.-> DEP
    CACHE --> T --> PI

    class S primary
    class FIVE secondary
    class G newchannel
    class ROOT,DEP problem
    class CACHE,PI external
    class T gate
```

**Pros:**

- Pi-native install. `pi update` reconciles to the pinned ref.
- No token and no registry.
- The tag pin matches how the marketplace and `gh skill` pin.
- The release job is unchanged, because the tag already exists.

**Cons:**

- **It adds a sixth channel.** Every "five channels" statement changes. See [Platform impact if a sixth channel is chosen](#platform-impact-if-a-sixth-channel-is-chosen).
- **Root manifest triggers no release.** A root `package.json` `pi` key sits outside the release trigger paths (Runbook §3). The rule under "Plugin and marketplace changes" would need to cover it too.
- **Package is not removable.** The package lives in pi's git cache and is the live skill source. That conflicts with "removable after launch" unless launch still copies the skill into the project.

**Unknowns / risks:**

- **Root dependency install.** Pi installs dependencies for git sources. The repo root is a private yarn-workspace monorepo with devDependencies. Whether pi installs those, and whether it handles workspaces, is unknown.
- **Other root folders.** Pi may also pick up root `extensions/`, `prompts/` or `themes/` folders. Whether they exist was not checked.
- **Integrity parity.** Integrity is the tag pin only, as for the other git channels. There is no attestation.
- **Floating installs.** An unpinned `git:` or `pi -e` install follows the branch, which breaks Overview §Pinning.
- **Scope without `-l`.** Without `-l` the install is user-scoped. It is then not shared by the team or pinned per project.

**Fit against ECs:**

| EC  | Fit                                                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------- |
| EC1 | Yes                                                                                                                             |
| EC2 | Can carry `pi.extensions` if D1 ships extensions                                                                                |
| EC3 | No credentials needed                                                                                                           |
| EC4 | The package skill clashes with any project-placed copy, and the first one found wins. Which source pi searches first is unknown |
| EC5 | Needs a new smoke row, plus a deterministic check of the manifest key                                                           |
| EC6 | Neutral                                                                                                                         |
| EC7 | The `-l` install needs trust. A global install hides the trust step                                                             |

---

### Option C — Native pi package from the existing npm artifact (`pi` key in the harness `package.json`)

**Description:** Add a `pi` manifest key, for example `{"skills": ["."]}`, to `skills/implementation-harness/package.json`. That is the same tarball that carries `bin`. Users run `pi install -l npm:@dataart/artisyn-implementation-harness@<version>`. The artifact is the attested tarball already on GitHub Packages.

**Industry precedent:** Several tools read their own keys from one `package.json`: `eslintConfig`, `prettier`, `browserslist`, `jest`, and VS Code's `contributes` and `engines.vscode`. Pi's own docs show `pi` next to the standard fields.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F

    S["Harness package.json<br/>version + bin + pi key"]
    TB["Attested tarball (unchanged build)"]
    GP["GitHub Packages npm<br/>read:packages token"]
    CLI["CLI init (CLI client)"]
    PIN["pi install -l npm:@dataart/...@x.y.z<br/>(pi client)"]
    T[".pi/settings.json -> trust"]
    PI["/skill:implementation-harness launch"]

    S --> TB --> GP
    GP --> CLI
    GP --> PIN --> T --> PI

    class S primary
    class TB store
    class GP,T gate
    class CLI secondary
    class PIN,PI external
```

**Pros:**

- No new artifact and no new publish job.
- Attestation parity: it is the same attested tarball, and npm checks registry integrity.
- An exact version is pinned, and `pi update` does not move it.
- One `package.json` carries the install CLI and the pi manifest. npm ignores unknown keys.
- The version already lives in this file, so pi's changelog matching works if extensions ship.

**Cons:**

- **GitHub Packages needs a token.** Pi's npm must resolve `@dataart` to `npm.pkg.github.com` with a `read:packages` token. Whether pi's npm folder reads the user or project `.npmrc` is unknown.
- **No gallery.** The pi gallery is npm-keyword based, and npmjs.com publishing is still a stub, so there is no gallery listing.
- **Channel count is unclear.** It may be a sixth channel or a second client of the GitHub Packages npm channel. The marketplace precedent (one channel, three hosts) suggests a second client. skills.sh and `gh skill` (two channels, one repo) suggest a new channel.
- **Package is the runtime source.** The same "removable after launch" conflict as Option B applies.

**Unknowns / risks:**

- **Folder name.** The installed folder is named `artisyn-implementation-harness`, but the skill is `implementation-harness`. Pi does not enforce a match (`skills.md` L83). Other Agent Skills tools do, so the package would be portable only to pi.
- **Version stamping.** If the `pi` key carries any versioned field, `stamp-harness-version.mjs` and `version-gate` must cover it (03 §One version).

**Fit against ECs:**

| EC  | Fit                                                                             |
| --- | ------------------------------------------------------------------------------- |
| EC1 | Yes, once the token is set                                                      |
| EC2 | Can carry `pi.extensions`                                                       |
| EC3 | The token must come from the environment, never from `.pi/` or the repo         |
| EC4 | Same clash risk as Option B                                                     |
| EC5 | Deterministic e2e can assert the manifest key. The live smoke run needs a token |
| EC6 | Neutral                                                                         |
| EC7 | The `-l` install needs trust                                                    |

---

### Option D — Both: CLI `--provider pi` plus a native pi package from B or C

**Description:** Option A is the default, project-placed path. A native pi package (git per Option B, or npm per Option C) is offered beside it for pi-native install and update. The docs name one primary path per case, because using both at once duplicates the skill.

**Industry precedent:** CO1T Option C, the chosen portfolio. ESLint and Prettier ship through npm and through editor marketplaces at the same time. GitHub CLI ships through several package managers plus Release assets.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef problem fill:#FFF0F0,stroke:#D9534F,color:#8B0000
    classDef newchannel fill:#DB2777,stroke:#9D174D,color:#fff

    S["One release"]
    A["CLI init --provider pi<br/>(npm / ZIP / skills.sh)"]
    N["Native pi package<br/>(git or npm)"]
    P1[".pi/skills copy"]
    P2["pi package skill"]
    COL["Name clash: first wins + warning"]
    PI["pi host"]

    S --> A --> P1 --> PI
    S --> N --> P2 --> PI
    P1 -.-> COL
    P2 -.-> COL

    class S primary
    class A secondary
    class N newchannel
    class P1,P2,PI external
    class COL problem
```

**Pros:**

- Reaches the most users.
- Mirrors the CO1T portfolio, which shipped several channels from one source tree.
- Teams can choose between a project-local copy and pi-managed updates.

**Cons:**

- Pi can end up with two copies of `implementation-harness`. The first one found wins and pi warns, which is the EC4 risk.
- `doctor` and `update` need two channel records for one host.
- Everything that changes in Option B or C changes here too, and there are more channel docs to keep in step.

**Unknowns / risks:**

- The order in which pi searches package skills and project skills is not documented in the files read.
- Two update mechanisms (`patch apply` and `pi update`) act on one host.

**Fit against ECs:**

| EC  | Fit                                                                         |
| --- | --------------------------------------------------------------------------- |
| EC1 | Yes                                                                         |
| EC2 | Extensions can come through either path                                     |
| EC3 | As in Options A and C                                                       |
| EC4 | The weakest of the five options, unless the docs forbid using both together |
| EC5 | Needs two smoke rows                                                        |
| EC6 | Neutral                                                                     |
| EC7 | Trust on both paths                                                         |

---

### Option E — Hybrid: existing channels deliver, and the project registers the placed package as a local pi package

**Description:** No new channel. The CLI or launch places the package in the project as in Option A. It then adds the package to `.pi/settings.json` `packages` as a relative local path. Pi loads a local package in place, without copying, and paths resolve from the settings file. The package's `pi` key, the same one as in Option C, declares the skills and any extensions. Pi then treats the harness as a package, with manifest filtering and per-resource enable or disable through `pi config`. Delivery, pinning and attestation stay with the existing five channels.

**Industry precedent:** Husky `init` writes `.husky/` and wires `package.json`. `shadcn init` writes `components.json`. ESLint flat config refers to local plugins by path. Pi's own docs show `pi install ./local-package`.

**Diagram:**

```mermaid
flowchart LR
    classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
    classDef external fill:#E8F4FD,stroke:#4A90D9,color:#2C5F8A
    classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
    classDef gate fill:#FEF3C7,stroke:#B45309,color:#78350F

    S["Release (unchanged lane)"]
    CH["Existing channels<br/>npm / ZIP / skills.sh"]
    PL["Project-placed package<br/>(carries pi key)"]
    SET[".pi/settings.json<br/>packages: ./relative/path"]
    T["Project trust"]
    PI["pi loads package in place<br/>skills (+ extensions if D1 ships them)"]

    S --> CH --> PL
    PL --> SET --> T --> PI

    class S primary
    class CH secondary
    class PL,SET store
    class T gate
    class PI external
```

**Pros:**

- The channel count stays at five.
- npm and the ZIP keep their attestation.
- The pinned version is whatever the channel delivered.
- If D1 ships extensions, they arrive under one manifest without a sixth channel.
- `.pi/settings.json` is project-scoped and committed, so the team shares it.

**Cons:**

- **Not pi-native to update.** `pi update` cannot update a local package, so updates still go through the channel and then `patch apply`.
- **Needs the pi manifest.** The `pi` key must ship in every artifact that reaches pi. Whether the ZIP includes `package.json` is unknown.
- **Removal.** If the local package also supplies runtime extensions, "removable after launch" no longer holds.
- **Shared settings file.** The harness writes into `.pi/settings.json`, which the project owns. That is the same ownership concern as `.ogignore` (Update §`.ogignore` defaults).

**Unknowns / risks:**

- Whether pi accepts a local package path inside a trust-protected folder.
- How `patch apply` reconciles a hand-edited `packages` entry.
- Whether a local package also loads through `.pi/skills` discovery when it lives under `.pi/skills/`, so pi sees the same skill twice.

**Fit against ECs:**

| EC  | Fit                                                                        |
| --- | -------------------------------------------------------------------------- |
| EC1 | Yes                                                                        |
| EC2 | The strongest fit if D1 ships extensions                                   |
| EC3 | No change                                                                  |
| EC4 | Must avoid also placing the package under a discovered skills folder       |
| EC5 | Deterministic e2e can check the `settings.json` entry and the manifest key |
| EC6 | Neutral                                                                    |
| EC7 | Trust is explicit and needed                                               |

---

## Platform impact if a sixth channel is chosen

This applies to Options B and D, and to Option C if it counts as a new channel.

| Place                                                    | What changes                                                                                           |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `docs/Engineering Guide/Documentation/07 Terminology.md` | The "Channel" row, which names exactly five                                                            |
| `docs/Harness/09 Distribution/00 Overview.md`            | The intro, the diagram, §Channels, §Pinning and the "Command, direct installs" row                     |
| `01 Install.md`                                          | The channel table, a new section, the Launch table (a pi row with `/skill:`) and §Verifying a download |
| `02 Update.md`                                           | §Update by channel                                                                                     |
| `03 Versioning and Releases.md`                          | §Integrity and §Rollback                                                                               |
| Harness Release Runbook                                  | The intro and §6 "five channels", the §3 trigger paths and the §8 smoke checklist                      |
| `CLAUDE.md`                                              | The Harness Release Pipeline container row ("five channels")                                           |
| Install CLI                                              | The `updateCommand` channel list                                                                       |

Options A and E change only the provider and launch rows: the Install CLI options table (`--provider`) and the Launch table.

**Governance flag: removability.** This applies to any option where pi's package cache or a pi package is the runtime source: B, C, D, and E with extensions. Overview §Install contract says the package can be removed after launch. CO1T D3-13 already accepted cache paths as `package:` for plugins, which helps. The removability rule still needs an explicit exception, or launch must copy the skill into the project.

## Findings that correct earlier assumptions

| #   | Finding                                                                                                                                                                                                                                                                                     | Effect                                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | The channel count is five. `Report.md` Evidence says "Six channels" for `00 Overview.md`, but Overview, Terminology and Runbook all say five. `01 Install.md` has six numbered rows only because it lists npmjs.com as "available soon". Runbook §6 says `publish-npmjs` "is not a channel" | The Report Evidence row needs a fix                                                                                   |
| 2   | Install numbers the channels differently from Overview: skills.sh is #1 in Install and #3 in Overview                                                                                                                                                                                       | "Channel N" is ambiguous. Name channels, not numbers                                                                  |
| 3   | `--provider` is documented as repeatable, but `init` places only `providers[0]` (bin L133)                                                                                                                                                                                                  | A CLI "multi-provider install" places one provider. This changes how EC4 is reasoned about                            |
| 4   | Codex detection keys on `.agents/`                                                                                                                                                                                                                                                          | A pi project with `.agents/` gets the Codex `$` launch hint                                                           |
| 5   | `.agents/skills` is trust-protected in pi too (`security.md`), not just `.pi/`                                                                                                                                                                                                              | Option A does not avoid EC7                                                                                           |
| 6   | Pi does not enforce name-equals-folder (`skills.md` L83)                                                                                                                                                                                                                                    | Removes a suspected blocker for `npm:` installs, but the package becomes portable only to pi                          |
| 7   | Pi shows package changelogs only for packages that load an extension                                                                                                                                                                                                                        | Skills-only packages get no update notice                                                                             |
| 8   | CO1T D2-2 ("no public npmjs") and the later npmjs stub point in different directions                                                                                                                                                                                                        | Any pi gallery path is undecided                                                                                      |
| 9   | `pi install` without `-l` writes to user settings                                                                                                                                                                                                                                           | Not team-shared or pinned per project. Conflicts with Overview §Pinning unless the docs require `-l` and a pinned ref |

## Open Questions

Proposed classification, confirmed at Research sign-off (2026-12-07).
V means the answer can rule out options. E means it feeds Evaluate.
"Spike" means a local pi 1.8.0 experiment in Evaluate Step 1b. "Developer" means a governance answer only the developer can give.

| #     | Question                                                                                                                                                                                                | V/E | Reason                                                                        | Resolve by                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ----------------------------------------------------------------------------- | -------------------------------------- |
| D2-1  | Is a channel an origin or a client? Does an `npm:` pi install of the existing package count as a sixth channel?                                                                                         | V   | Decides whether C and D bring the sixth-channel doc and pipeline changes      | Developer                              |
| D2-2  | Does `pi install git:…@tag` work on this repo? Covers the private yarn-workspace root, dependency install, root `extensions/`/`prompts/`/`themes/` pickup, and a root `pi` key outside release triggers | V   | A "no" removes Option B and the git half of D                                 | Spike                                  |
| D2-3  | Can `pi install npm:@dataart/…` resolve GitHub Packages with an env-var token from `.npmrc`?                                                                                                            | V   | A "no" removes Option C and the npm half of D                                 | Spike                                  |
| D2-4  | Can one npm package carry both the install CLI and the `pi` key (`bin`/`files`, `"."` skills path, folder-name mismatch)?                                                                               | E   | The format allows it; this confirms cost and portability                      | Evaluate                               |
| D2-5  | How does the D1 choice constrain D2?                                                                                                                                                                    | V   | Shipping pi extensions favours C or E. Codex-layout reuse makes A nearly free | Sequencing: evaluate D1 first, then D2 |
| D2-6  | Which copy wins on a name clash between package skills, `.pi/skills` and `.agents/skills`?                                                                                                              | E   | Same experiment as D1-2. Feeds EC4 for B, C and D                             | Spike (with D1-2)                      |
| D2-7  | Does the Release ZIP contain `package.json`?                                                                                                                                                            | E   | Matters for Option E's `pi` key on ZIP installs                               | Evaluate (build read)                  |
| D2-8  | Does skills.sh know pi? Can `gh skill` target a folder pi reads?                                                                                                                                        | E   | Decides whether two existing channels are documented for pi                   | Evaluate                               |
| D2-9  | Is a pi package gallery listing wanted? It needs public npmjs, ruled out in CO1T D2-2                                                                                                                   | E   | Nice to have. No option removed                                               | Developer                              |
| D2-10 | Should the docs forbid unpinned installs (`git:` without `@ref`, `pi -e` with a range) and require project scope (`-l`)?                                                                                | E   | Docs rule under any native-package option                                     | Evaluate                               |
| D2-11 | What do `doctor` and `update` show for a pi-managed install?                                                                                                                                            | E   | Governance detail for B, C and D                                              | Evaluate                               |

Totals: 4 V and 7 E. Spike-resolvable V questions: D2-2, D2-3. Developer-only V question: D2-1.

## OQ resolutions (Evaluate Step 1b, 2026-12-07)

All spikes ran against pi 1.8.0 in an isolated scratch project with a scratch agent dir (`--agent-dir`). The developer's own pi agent dir was never touched.

| OQ   | Tier | Resolution                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Evidence          |
| ---- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| D2-1 | V    | Answered by the developer: a channel is an origin. `pi install npm:` of the GitHub Packages tarball is a second client of the npm channel. A `git:` install is a new origin.                                                                                                                                                                                                                                                                                                                                         | Research sign-off |
| D2-2 | V    | **Resolved: fails today.** `pi install -l git:github.com/DataArt/artisyn-implementation-harness@v4.5.0` clones into project `.pi/git/…`, then runs `npm install --omit=dev` at the repo root. The root `postinstall: husky` fails (`husky: command not found`, exit 127) because husky is a devDependency. Option B and the git half of D are **conditional** on changing the root `postinstall` (for example `husky \|\| true`, or `prepare`). The repo root has no `extensions/`, `prompts/` or `themes/` folders. | Spike proj2, 52 s |
| D2-3 | V    | **Resolved: viable with setup.** pi runs `npm install --prefix .pi/npm`, so a project-root `.npmrc` is ignored (the request went to npmjs.org, 404). A user-level npmrc (`~/.npmrc` or `NPM_CONFIG_USERCONFIG`) or an `.npmrc` inside `.pi/npm/` routes `@dataart` to `npm.pkg.github.com`. The final fetch returned 403 only because the local gh token lacks `read:packages`. The channel docs already state that requirement.                                                                                     | Spike proj3       |
| D2-5 | V    | **Resolved by sequencing.** D1 is evaluated first; D2 reads D1's recommendation.                                                                                                                                                                                                                                                                                                                                                                                                                                     | —                 |

Extra finding: pi's `--skill <path>` loads a skill for one run. A pi user can run launch from a package delivered to any folder, for example `pi --skill .github/skills/implementation-harness` after `gh skill`. Every existing channel can therefore bootstrap a pi install.

## Sources

- Story docs: `design/00 Frame.md` and `design/Report.md`.
- Distribution docs: `docs/Harness/09 Distribution/` (Overview, Install, Update, Versioning and Releases).
- `docs/Engineering Guide/08 Harness Release Runbook.md` and the Terminology rows Channel, Install CLI and Release lane.
- Precedent: approved design DESIGN-20261115-CO1T (Research, Evaluate and Architecture).
- Package code: `skills/implementation-harness/package.json`, `bin/artisyn-implementation-harness.mjs`, `bin/lib/providers.mjs`, `bin/lib/reporter.mjs`.
- Pi 1.8.0 docs: `packages.md`, `security.md`, `skills.md`, `cli.md`.
- The repo-root `package.json`, read only to check the git-install risk in Option B.
