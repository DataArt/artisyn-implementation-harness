---
id: 7707a8d4
type: Design Evaluation
title: DESIGN-20261207-0R8A — Evaluate: Channel for Pi Users
description: Requirements × options matrix, tradeoffs, recommendation and WAF assessment for D2, the channel pi users install from
tags: [implementation-harness, pi, channel, evaluate, waf]
generated: { by: process:design-evaluate, at: 2026-12-07T12:30:00Z }
updated: { by: process:design-evaluate, at: 2026-12-07T12:30:00Z }
---

# DESIGN-20261207-0R8A: Channel for Pi Users — Evaluate

_Produced by the 🏗 Evaluate phase. This is the judgment artifact for Frame decision 2 (D2). The WAF assessment of the recommended option is below; the full WAF report lives in `design/Report.md`._

**Inputs:**

- `01 Research - Channel for Pi Users.md`
- the D1 recommendation in `02 Evaluate - Pi Adapter.md`: Option B, a dedicated `pi` provider with no shipped extensions
- the Step 1b spike results D2-2 and D2-3
- developer answer D2-1: channel = origin

What the inputs settle:

- **D2-1 (developer answer).** A channel is an origin. Option C is a second client of the npm channel, not a new channel. Option B is a new origin, so it is a sixth channel.
- **D2-2 (spike).** A git install fails today. The root `package.json` runs `postinstall: husky`, which exits with 127.
- **D2-3 (spike).** npm routing works with a user-level or `.pi/npm/.npmrc`. It needs a token with `read:packages`.
- **Extra finding.** `pi --skill <path>` loads a skill for one run. So a package delivered to any folder can start launch in pi.

## Options

| Option | Summary                                                                                                          |
| ------ | ---------------------------------------------------------------------------------------------------------------- |
| A      | The five channels as they are, plus `--provider pi` on the install CLI                                           |
| B      | Native pi package from git at the release tag (new origin, so a sixth channel)                                   |
| C      | Native pi package from the existing npm tarball (`pi` key in the harness `package.json`)                         |
| D      | Both A and a native pi package from B or C                                                                       |
| E      | Existing channels deliver; the project registers the placed package as a local pi package in `.pi/settings.json` |

## Requirements × Options Matrix

Rows are the evaluation criteria from `design/00 Frame.md`. Columns are the options from `01 Research - Channel for Pi Users.md`.
✅ satisfies · ⚠️ partially (see note) · ❌ does not satisfy

| Requirement                                                    | A                                                                                                                                                | B                                                                                               | C                                                                                                             | D                                                 | E                                                                                   |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| EC1 install and launch from pi                                 | ✅ install CLI `--provider pi`; skills.sh lands in `.agents/skills` (pi reads it); `gh skill` and ZIP folders launch through `pi --skill <path>` | ⚠️ fails today (root `postinstall: husky`, exit 127) until the root script changes              | ✅ with a user-level or `.pi/npm/.npmrc` and a `read:packages` token                                          | ⚠️ inherits the B or C conditions                 | ✅                                                                                  |
| EC2 capabilities native or fallback                            | ✅ neutral (D1 ships no extensions)                                                                                                              | ✅ neutral                                                                                      | ✅ neutral                                                                                                    | ✅ neutral                                        | ✅ neutral                                                                          |
| EC3 credentials out of the project                             | ✅ npm token stays in env, as today                                                                                                              | ✅ no token                                                                                     | ⚠️ token must sit in the user npmrc or env; pi ignores the project-root `.npmrc`, so the docs need a new rule | ⚠️ as C                                           | ✅                                                                                  |
| EC4 multi-provider safe                                        | ✅ one placed package; launch renders `.pi/skills` plus the exclusion                                                                            | ⚠️ the package skill and the rendered `.pi/skills` copy are both named `implementation-harness` | ⚠️ as B                                                                                                       | ❌ two delivery paths give two copies on one host | ⚠️ a local package under a discovered folder can load twice                         |
| EC5 live smoke and deterministic e2e                           | ✅ install CLI provider fixture                                                                                                                  | ⚠️ new smoke row plus a root manifest check                                                     | ⚠️ smoke needs a `read:packages` token                                                                        | ❌ two smoke rows                                 | ✅ settings entry plus manifest key fixture                                         |
| EC6 independence                                               | ✅ neutral                                                                                                                                       | ✅                                                                                              | ✅                                                                                                            | ✅                                                | ✅                                                                                  |
| EC7 trust explicit                                             | ✅ `.pi/skills` and `.agents/skills` are trust-gated; the docs say so                                                                            | ⚠️ `-l` needs trust; a global install hides it                                                  | ⚠️ as B                                                                                                       | ⚠️                                                | ✅                                                                                  |
| Channel count stays at five (Terminology, pipeline, CLAUDE.md) | ✅                                                                                                                                               | ❌ new origin, so a sixth channel                                                               | ✅ D2-1: second client of the npm channel                                                                     | ❌ if the git half is used                        | ✅                                                                                  |
| Attestation and integrity parity                               | ✅ unchanged                                                                                                                                     | ⚠️ tag pin only                                                                                 | ✅ same attested tarball                                                                                      | ⚠️                                                | ✅                                                                                  |
| Install contract: package removable after launch               | ✅                                                                                                                                               | ❌ the pi git cache is the live skill source                                                    | ❌ the pi npm folder is the live skill source                                                                 | ❌                                                | ⚠️ only if the local package carries no runtime extensions (true under D1 Option B) |
| Release lane unchanged                                         | ✅                                                                                                                                               | ⚠️ root `package.json` change sits outside the release triggers                                 | ✅ adds a `pi` key to the harness `package.json` (inside the triggers)                                        | ⚠️                                                | ✅                                                                                  |
| Pi-native update (`pi update`)                                 | ❌ updates through the channel plus `patch apply`                                                                                                | ✅                                                                                              | ✅ (skills-only packages get no changelog notice)                                                             | ✅                                                | ❌                                                                                  |

## Tradeoffs

| Dimension              | A                                               | B                                                                         | C                                                | D                                                  | E                                                 |
| ---------------------- | ----------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------- | ------------------------------------------------- |
| Operational Excellence | ✅ one update story for every host              | ⚠️ a sixth channel across all docs                                        | ⚠️ a second update path for pi only              | ❌ two paths, two records in `doctor` and `update` | ⚠️ a settings entry to reconcile in `patch apply` |
| Security               | ✅ attestation unchanged                        | ⚠️ tag pin only; the root npm install runs repo scripts on user machines  | ✅ attested tarball; needs a token handling rule | ⚠️                                                 | ✅                                                |
| Reliability            | ✅                                              | ❌ broken today                                                           | ⚠️ token-scope failures (403) at install time    | ⚠️                                                 | ✅                                                |
| Performance Efficiency | ✅                                              | ⚠️ full repo clone plus root npm install (52 s in the spike, then failed) | ✅                                               | ⚠️                                                 | ✅                                                |
| Cost Optimization      | ✅ provider row plus install CLI detection only | ❌ root script change plus sixth-channel docs                             | ⚠️ `pi` key, docs and a smoke run with a token   | ❌                                                 | ⚠️                                                |
| Sustainability         | ✅                                              | ⚠️ clones the whole repo per project                                      | ✅                                               | ⚠️                                                 | ✅                                                |
| Integration Complexity | ✅ low                                          | ❌ high                                                                   | ⚠️ medium                                        | ❌ high                                            | ⚠️ medium                                         |
| Vendor Lock-in         | ✅ none                                         | ⚠️ pi package format                                                      | ⚠️ pi package format                             | ⚠️                                                 | ⚠️ pi settings format                             |

## Recommendation

**Recommended option: Option A — the five channels as they are, plus `--provider pi` on the install CLI**

How it works:

- The install CLI learns `.pi/` detection and places the package for pi.
- Launch renders `.pi/skills` and prints `/skill:implementation-harness launch`.
- Some channels land the package in a folder pi does not scan: `gh skill` puts it in `.github/skills/`, and a ZIP can be unzipped anywhere. For these, the docs give `pi --skill <path> "/skill:implementation-harness launch"` to start launch for one run.
- skills.sh needs nothing. It lands in `.agents/skills/`, which pi reads.

Why:

- It meets EC1–EC7 with ✅. The channel count, attestation, release lane and install contract stay as they are.
- D1 ships no extensions. So a native pi package adds only `pi update`, and pi shows no changelog for skills-only packages anyway.
- Every channel can start launch in pi through `pi --skill`. No channel drops out for pi.

**Accepted tradeoffs:** pi users update through their channel plus `patch apply`, like every other host. They do not use `pi update`.

**Disqualifying factors for the other options:**

- **B:** fails today (D2-2). It needs a root `package.json` change outside the release triggers. It becomes a sixth channel. It breaks the removability rule.
- **C:** works (D2-3) and is not a new channel under D2-1. But without extensions its benefit is small. It needs a new token rule, because pi ignores the project `.npmrc`. It breaks the removability rule. Revisit it together with D1 Option C if pi extensions ever ship; record this as a follow-up.
- **D:** two delivery paths on one host break EC4 and double the smoke matrix.
- **E:** adds a settings entry to reconcile. It pays off only when the package carries extensions.

**Falsifiable assumptions:**

1. `pi --skill <path>` keeps loading a skill for one run. The EC5 smoke run checks this.
2. skills.sh keeps landing in `.agents/skills/`.
3. No pi extensions ship. If D1 changes to Option C, re-evaluate C and E here.

**Open questions to resolve before implementation:**

| #    | Question                                                                                                                                              | Owner                     | Impact if unresolved                                                       |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------- |
| OQ-1 | Fix `init` placing only `providers[0]`, although `--provider` is documented as repeatable.                                                            | `@implementation-harness` | Multi-provider pi installs through the install CLI place one provider only |
| OQ-2 | Where does `.pi/` sit in the install CLI's provider detection order? How is a pi project with an `.agents/` folder kept from being detected as Codex? | `@implementation-harness` | Wrong host and wrong launch prefix printed                                 |
| OQ-3 | Does the Release ZIP need anything for pi? (D2-7; relevant only if E is revisited)                                                                    | `@implementation-harness` | None for A                                                                 |
| OQ-4 | Is a pi package gallery listing wanted later? (D2-9)                                                                                                  | Developer                 | None for A                                                                 |
| OQ-5 | What does `doctor` print for a pi provider install? (D2-11)                                                                                           | `@implementation-harness` | `doctor` reports pi installs as an unknown provider                        |

## WAF Assessment

Recommended option: **Option A**.

| Pillar                 | Rating | Strengths                                                                                            | Gaps                                                            | Recommendations                                    |
| ---------------------- | ------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------- |
| Operational Excellence | 🟢     | One update story; no new channel docs; `doctor` and `update` unchanged apart from the provider value | Detection order for `.pi/` versus `.agents/`                    | P2: define detection precedence (OQ-2)             |
| Security               | 🟢     | Attestation and pinning unchanged; the token stays in env                                            | —                                                               | —                                                  |
| Reliability            | 🟡     | Every channel can start launch in pi through `pi --skill`                                            | Existing install CLI bug: `init` places only the first provider | P2: fix multi-provider placement (OQ-1)            |
| Performance Efficiency | 🟢     | No clone or extra install step                                                                       | —                                                               | —                                                  |
| Cost Optimization      | 🟢     | Smallest change set                                                                                  | —                                                               | —                                                  |
| Sustainability         | 🟢     | One package copy per project                                                                         | —                                                               | P3: revisit a native pi package if extensions ship |

P1 items: none.
