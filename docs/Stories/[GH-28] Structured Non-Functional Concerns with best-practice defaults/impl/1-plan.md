---
id: 78a3b5f1
type: Implementation Plan
title: 'GH-28: Structured Non-Functional Concerns with best-practice defaults — Plan'
description: How the canonical harness gains upfront NFR interfaces (Well Architected, Web, Deployment) with sourced defaults that launch proposes and the team confirms
tags: [harness, nfr, non-functional-concerns, well-architected, launch, plan]
generated: { by: process:dev-plan, at: 2026-12-08T00:40:00Z }
updated: { by: process:dev-plan, at: 2026-12-08T02:00:00Z }
---

# GH-28: Structured Non-Functional Concerns with best-practice defaults — Plan

| Field   | Value                                                                |
| ------- | -------------------------------------------------------------------- |
| Ticket  | GH-28                                                                |
| Intent  | [0-intent.md](0-intent.md) (decisions 1, 2, 5 and the Plan addendum) |
| Branch  | `feat/gh-28-structured-nfr-concerns`                                 |
| Created | 2026-12-08                                                           |

## Solution

Every concern doc is defined upfront by its own **interface**. An interface is an
installed Engineering Guide page, shaped like `canonical/skills/dev/interfaces/intent.md`. It lists
the questions the concern doc must answer, the applicability signals, the default
targets (each with units, conditions and a linked source), and the verification
method. Twelve interfaces live under
`Engineering Guide/Documentation/NFR Interfaces/` in three groups:

- **Well Architected**: six pillars, for every project, cloud or on-prem.
- **Web**: four concerns, only when a web front end is detected.
- **Deployment**: two concerns, proposed for every project.

`05 NFR Intent.md` stays the shared contract: statement rules, evidence, and
defaults as proposals that the team confirms before publishing. It also indexes the
interfaces. Q11 now only sets the framework's vocabulary and reference links; it
never gates output. A new Q11b, asked after Q11, confirms Web and Deployment. Q8
then proposes the defaults. D.4 writes one project doc per confirmed concern, each
from its interface, under `Non-Functional Concerns/<Group>/`, plus a links-only
`index.md`.

The consumers that today name a `Requirements.md` that launch never writes
(`war`, `where-we-are`, `dev document`, the `design` frame template) will read the
folder from its `index.md`. Without an index they read every file in the folder. The
graph's type glob widens to nested folders. `war` and `where-we-are` install whenever
the Architecture lifecycle is on.

Containers touched: the harness package (product track), its tests in
Implementation Harness E2E, and the version stamp from Harness Release Pipeline.
Reused: the launch question flow, the NFR Intent contract, the interface pattern,
the `patch prepare`/`apply` lane, `reindex-graph`, and the canonical-text unit spec
pattern (`worker-briefs.spec.ts`).

```mermaid
flowchart LR
    subgraph PKG["Package: canonical Engineering Guide (installed always)"]
        INT["05 NFR Intent.md<br/>shared rules · defaults = proposals · index"]:::changed
        WAI["NFR Interfaces/Well Architected/<br/>6 pillar interfaces"]:::changed
        WEI["NFR Interfaces/Web/<br/>4 interfaces"]:::changed
        DEI["NFR Interfaces/Deployment/<br/>2 interfaces"]:::changed
    end
    Q["Launch Q11 vocabulary → Q11b Web/Deployment → Q8 defaults"]:::changed
    D4["Launch D.4<br/>one doc per confirmed concern + index.md"]:::changed
    subgraph PRJ["Project: HLD/&lt;v&gt;/Non-Functional Concerns/"]
        WA["Well Architected/&lt;Pillar&gt;.md (always)"]:::changed
        WE["Web/&lt;Concern&gt;.md (front end)"]:::changed
        DE["Deployment/&lt;Concern&gt;.md (confirmed)"]:::changed
        IX["index.md (links only)"]:::changed
    end
    CON["war · where-we-are · dev document · design frame<br/>index.md, else whole folder"]:::changed
    OG["Graph type map<br/>**/Non-Functional Concerns/**/*.md"]:::changed
    WAI & WEI & DEI -->|package: path| Q
    INT --> D4
    Q --> D4 --> WA & WE & DE & IX
    IX --> CON
    PRJ --> OG
    classDef changed fill:#176B54,stroke:#104D3C,color:#fff
```

Target layout:

```
package: canonical/docs/Engineering Guide/Documentation/
  05 NFR Intent.md                       shared contract + interface index
  NFR Interfaces/
    Well Architected/  Operational Excellence.md · Security.md · Reliability.md ·
                       Performance Efficiency.md · Cost Optimization.md · Sustainability.md
    Web/               Accessibility.md · Performance.md · Agent Readiness.md · Design System.md
    Deployment/        Environment and Secrets.md · Pipeline Security.md

project: docs/Target Architecture (HLD)/<v>/Non-Functional Concerns/
  index.md                               links only (D.6 section index)
  Well Architected/<Pillar>.md           always
  Web/<Concern>.md                       detected front end, confirmed in Q11b
  Deployment/<Concern>.md                confirmed in Q11b
```

Planning decisions:

- **Interface shape, the same for all twelve:** Purpose · Must answer · Applies when
  · Default targets (target, unit, conditions, source) · Verification · Tradeoffs.
  Canonical guides carry no frontmatter; install adds B+ frontmatter.
- **The navigation page is `index.md`, not `README.md`.** The graph treats `index.md`
  as a navigation page and the shipped `ogignore` skips it. A `README.md` would be
  typed as a requirement doc.
- **Launch questions read interfaces from the `package:` path**, because D.1 installs
  the guide only after the questions.
- **New key Q11b, not an overloaded Q11.** The order is Q11, then Q11b, then Q8.
- **Q11 = vocabulary.** AWS, Azure, GCP or generic names and links. Azure has five
  pillars of its own; Sustainability still ships, framed with Azure's sustainability
  workload guidance.
- **Consumers fall back to the whole folder.** Projects launched before this change,
  and this repo whose own folder is out of scope, have no `index.md`.
- **Q11 = None never drops WAF anywhere.** The `war`, `design` and `architect` INTENT
  files fill their pillar placeholders with the generic six instead of omitting the
  skill, step or section. Azure tables list six rows, the sixth from Azure's
  sustainability workload guidance.
- **`war` grades Web and Deployment in their own findings section** in both reports
  and keeps its pillar argument; no group scoping (developer, plan sign-off; RF-15, RF-24).
- **Defaults never name a cloud region** (NFR-3).
- **Commits use `feat(harness)` / `test(harness)`** so the derived bump is minor.
- **Doc impact noted for Document:** `docs/Harness/07 Operational Graph/05 Knowledge Base Format.md`
  (type glob), and the product-track docs that describe launch NFR output.

## Acceptance Criteria

- [ ] `AC-1` — `NFR Interfaces/Well Architected/` holds exactly the six pillar interfaces named above. Each has the six interface sections, at least one default target with a linked source, and a verification method. None names a cloud region, and none assumes a cloud host (an on-prem system can fill each one) (unit spec).
- [ ] `AC-2` — `NFR Interfaces/Web/` holds Accessibility, Performance, Agent Readiness and Design System, and `NFR Interfaces/Deployment/` holds Environment and Secrets, and Pipeline Security, all with the same six sections, sourced defaults and verification. Performance names LCP, INP, CLS and TBT (unit spec).
- [ ] `AC-3` — `05 NFR Intent.md` describes the three groups, indexes all twelve interfaces, and says that defaults are proposals the team confirms or edits before publishing. No section assumes WAF pillars are only for cloud. Launch D.4 no longer says "never adopt arbitrary default numbers" (unit spec).
- [ ] `AC-4` — `02 Structure.md` shows `Non-Functional Concerns/` with `index.md` and `Well Architected/`, `Web/` and `Deployment/` subfolders, and no longer says "one file per WAF pillar" (unit spec).
- [ ] `AC-5` — `02-launch-questions.md`: Q11 sets only the framework vocabulary, and None means generic pillars, never a skip. The new Q11b, asked after Q11 and before Q8, detects a web front end, proposes Web and Deployment, and asks for confirmation. Q8 proposes defaults from the `package:` interface paths (unit spec).
- [ ] `AC-6` — Launch D.4 always writes the six `Well Architected/<Pillar>.md`, writes each confirmed Web and Deployment concern from its interface, and writes a links-only `Non-Functional Concerns/index.md`, presenting defaults for confirmation first. Row 10 in `01-launch.md` names verified concern docs and the index, with no skip example tied to Q11. D.5 links the NFR index (unit spec).
- [ ] `AC-7` — `01b-launch-install.md`: D.1 installs `05 NFR Intent.md` and every `NFR Interfaces/**` file with the condition "Always", and `war` and `where-we-are` install when Architecture is enabled, with no Q11 condition (unit spec).
- [ ] `AC-8` — The graph types `v1/Non-Functional Concerns/Well Architected/Reliability.md` and the flat legacy `v1/Non-Functional Concerns/Requirements.md` as `Non-Functional Requirements`, and does not match `v1/Containers/Non-Functional Concerns.md` (`og-test`).
- [ ] `AC-9` — No file under `canonical/` or `references/` names `Requirements.md` as the NFR source. `war` (design and implementation), `where-we-are`, `dev document` and the `design` frame template read `index.md` when present, otherwise every file in the folder (unit spec, widened `grep`).
- [ ] `AC-14` — `canonical/skills/war/INTENT.md`, `canonical/skills/design/INTENT.md` and `canonical/agents/architect/INTENT.md` contain no rule that omits the skill, a WAF step or a WAF section when Q11 is None. They fill their pillar placeholders with the generic six pillars, and their Azure tables list six pillars (unit spec, `grep -rnE "Q11[^|]*None"`).
- [ ] `AC-15` — `war/templates/design-report.md` and `implementation-report.md` have a "Web and Deployment concerns" findings section fed from the docs under `Web/` and `Deployment/`, and the `war` references fill it. The pillar argument is unchanged (unit spec).
- [ ] `AC-10` — Changed canonical templates bump their `metadata.version` minor: `war` 2.0.0 → 2.1.0, `where-we-are` 1.0.0 → 1.1.0, `dev` 4.1.0 → 4.2.0, `design` 7.2.0 → 7.3.0 (unit spec).
- [ ] `AC-11` — The scripted agent-E2E launch answers (`src/scenarios/launch-prompt.ts`) accept the Well Architected defaults as proposed and decline Web and Deployment in Q11b, so a headless launch does not stall. `nfr-concerns.spec.ts` asserts the built prompt contains `Q11b`. The live run stays developer-started (unit spec).
- [ ] `AC-12` — A `patch prepare` bundle captures the canonical edits, and `patch apply` plus `reindex-graph` deploy it into this repo. The installed interfaces carry B+ frontmatter and `check` reports nothing missing for them. This repo's own `Non-Functional Concerns/Requirements.md` and `Accessibility.md` are byte-identical before and after (out-of-scope boundary; `git diff --stat`).
- [ ] `AC-13` — These all pass: `implementation-harness-e2e` `unit`, `lint` and `typecheck`; `implementation-harness` `og-test`; `web-docs:build`. After `yarn harness:version`, the version gate `node scripts/release/version-harness.mjs --check` passes too.

## Steps

All unit runs use `--skip-nx-cache`, because the E2E project has no Nx dependency on
the package and editing only canonical files does not invalidate its cache.

### Step 1 — Tests: interfaces, contract, launch flow, consumers and graph type

**Changes:**

- `apps/implementation-harness-e2e/src/tests/unit/nfr-concerns.spec.ts`: new unit spec in Vitest. It asserts AC-1 to AC-7, AC-9 to AC-11, AC-14 and AC-15. A shared helper checks each interface for the six sections, a linked source under Default targets, and no region identifier. AC-11 builds the prompt with `buildScratchLaunchPrompt` and looks for `Q11b`. Phrases are matched on whitespace-collapsed text, as `worker-briefs.spec.ts` does.
- `skills/implementation-harness/canonical/docs/.og/cli.test.mjs`: a new case for AC-8 that calls `typeFor` with a nested path, a flat path and the `Containers/` near-miss.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache -- src/tests/unit/nfr-concerns.spec.ts` and `yarn nx run implementation-harness:og-test`
> Expected: the suites run. The new cases fail for the expected reasons: the interfaces are missing, the old wording is still present, and the nested path gets the tier fallback type. All existing cases still pass.

### Step 2 — Canonical docs: NFR contract and structure

Depends on Step 1.

**Changes:**

- `canonical/docs/Engineering Guide/Documentation/05 NFR Intent.md`:
  - The opening describes the three groups and the interface model.
  - "Pillar-specific application" becomes a short pointer to the interfaces.
  - The framework-reference block becomes Q11 vocabulary for Well Architected.
  - Add a "Defaults" rule: defaults are proposals with sources, which the team confirms or edits before publishing. Keep "never present proposed levels as settled" and "a platform SLA is not the application SLO".
  - Add an index of the twelve interfaces.
- `canonical/docs/Engineering Guide/Documentation/02 Structure.md`: the HLD tree shows the target layout above.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache -- src/tests/unit/nfr-concerns.spec.ts` and `node skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs -- <the two files>`
> Expected: the AC-3 (Intent part) and AC-4 cases are green, and the plain-English check reports no errors. The interface links in 05 stay red until Steps 3 and 4.

### Step 3 — Canonical docs: Well Architected interfaces

Depends on Step 2.

**Changes:**

- `canonical/docs/Engineering Guide/Documentation/NFR Interfaces/Well Architected/`: six new interfaces. Each "Must answer" list follows the pillar's design principles, common to AWS, Azure and GCP. Default targets are proposals that each say what to confirm for the workload. Examples:
  - Reliability: an availability objective and error budget, plus RTO and RPO starting points.
  - Security: least privilege, encryption in transit and at rest, auditable access.
  - Operational Excellence: deploy frequency, change failure rate and time to restore, using DORA.
  - Performance Efficiency: latency percentiles under a stated load.
  - Cost Optimization: budget and allocation tagging.
  - Sustainability: utilisation and right-sizing.

  Sources are the AWS, Azure and GCP framework pages, Google SRE and DORA. No regions, and no text that assumes a cloud host.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache -- src/tests/unit/nfr-concerns.spec.ts`; the plain-English check on the six files
> Expected: the AC-1 cases are green, and the plain-English check finds no errors.

### Step 4 — Canonical docs: Web and Deployment interfaces

Depends on Step 2.

**Changes:**

- `canonical/docs/Engineering Guide/Documentation/NFR Interfaces/Web/`: four new interfaces.
  - Accessibility: WCAG 2.2 AA, and zero serious or critical axe-core violations.
  - Performance: LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at p75 in the field (web.dev); TBT ≤ 200 ms in the lab (Lighthouse).
  - Agent Readiness: pre-rendered HTML, robots and sitemap, `llms.txt`, and WebMCP where agents act.
  - Design System: a single token source in the W3C Design Tokens format, theme parity, and contrast-checked tokens.
- `canonical/docs/Engineering Guide/Documentation/NFR Interfaces/Deployment/`: two new interfaces.
  - Environment and Secrets: no secrets in the repo, secret scanning on push, config from the environment (twelve-factor), separate environments, and OWASP secrets management.
  - Pipeline Security: static analysis and dependency scanning on PRs with a stated severity gate, pinned actions, least-privilege tokens, an OpenSSF Scorecard threshold, and SLSA provenance level.

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache -- src/tests/unit/nfr-concerns.spec.ts`; the plain-English check on the six files
> Expected: the AC-2 cases are green, the 05 index links all resolve, and the plain-English check finds no errors.

### Step 5 — Launch: questions, install table and D.4 output

Depends on Steps 3 and 4.

**Changes:**

- `skills/implementation-harness/references/launch/02-launch-questions.md`:
  - Q11 now sets only the framework vocabulary and reference links. None means the generic pillars.
  - Add Q11b (NFR groups), asked after Q11. It detects a web front end, proposes Web and Deployment, and records the confirmed set.
  - Q8 proposes defaults from the `package:` interface paths for Well Architected and the confirmed groups.
- `skills/implementation-harness/references/launch/01b-launch-install.md`:
  - D.1 installs `05 NFR Intent.md` and every `NFR Interfaces/**` file with the condition "Always".
  - The skills table becomes "Architecture enabled → war, where-we-are".
- `skills/implementation-harness/references/launch/01c-launch-docs.md` (D.4, D.5):
  - D.4 always writes `Well Architected/<Pillar>.md`, plus each confirmed concern, each from its interface and per `05 NFR Intent.md`.
  - It also writes the links-only `index.md` (D.6 section-index rule).
  - It presents defaults with sources and records the confirmed or edited values. Unconfirmed targets stay in the run record.
  - Drop "Unless Q11=None" and "never adopt arbitrary default numbers".
  - D.5 links the NFR index.
- `skills/implementation-harness/references/launch/01-launch.md`: the row 10 evidence becomes "verified concern documents and `Non-Functional Concerns/index.md`", and the Q11-tied skip example is removed.
- `apps/implementation-harness-e2e/src/scenarios/launch-prompt.ts`: the scripted answers become "Q8: accept the Well Architected defaults as proposed" and "Q11b (NFR groups): no Web or Deployment group".

**Verification:**

> Run: `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`
> Expected: the AC-3 (launch part), AC-5, AC-6, AC-7 and AC-11 cases are green. The whole unit suite is green, including `launch-report`, `materialize-launch` and `scenario`. The live agent E2E (`implementation-harness-e2e:agent-e2e`) is guarded, so it is offered to you in Test and not run here. Its fixture launch now writes six pillar docs even with Architecture off, which makes it longer; `state.grader.ts` (D.4 status) is checked to still pass in unit tests.

### Step 6 — Graph: type nested NFR docs

Depends on Step 1.

**Changes:**

- `skills/implementation-harness/canonical/docs/.og/constants.mjs`: the HLD glob changes from `**/Non-Functional Concerns/*.md` to `**/Non-Functional Concerns/**/*.md`. It still matches the flat legacy layout, because `**/` can match no folders.

**Verification:**

> Run: `yarn nx run implementation-harness:og-test`
> Expected: the AC-8 case is green, and all existing cases pass.
> Live check: set up a scratch project with `docs/.og/` (using the changed `constants.mjs`) and `docs/Target Architecture (HLD)/v1/Non-Functional Concerns/Well Architected/Reliability.md`. Run `node docs/.og/cli.mjs reindex --dir .`, then `node docs/.og/cli.mjs list --dir .`. The doc's type should be `Non-Functional Requirements`.

### Step 7 — Consumer skills: read index.md or the whole folder

Depends on Step 2.

**Changes:**

- `canonical/skills/war/references/01-design.md`, `02-implementation.md` and `templates/design-report.md`: replace the `Requirements.md` line with "`Non-Functional Concerns/index.md` and every doc it lists; without an index, every file in the folder, subfolders included". Both `war` report templates gain a "Web and Deployment concerns" findings section, and `01-design.md` and `02-implementation.md` fill it from `Web/` and `Deployment/` docs (AC-15). `war/TEMPLATE.md` goes from 2.0.0 to 2.1.0.
- `canonical/skills/where-we-are/TEMPLATE.md`: the same reading rule, and 1.0.0 to 1.1.0.
- `canonical/skills/dev/references/06-document.md`: the `@architect` deviation prompt names the folder by the same rule. `dev/TEMPLATE.md` goes from 4.1.0 to 4.2.0.
- `canonical/skills/design/templates/frame.md`: the NFR source column points at the concern doc. `design/TEMPLATE.md` goes from 7.2.0 to 7.3.0.
- `canonical/skills/war/INTENT.md` (`:26`, `:32`), `canonical/skills/design/INTENT.md` (`:110-115`, `:156-157`), `canonical/agents/architect/INTENT.md` (`:17`, `:21`, `:30`): Q11 = None fills the generic six pillars and never omits the skill, step or section; Azure lists six pillars. This covers AC-14.
- `canonical/docs/Engineering Guide/Lifecycles/05 Documents Flow.md`: the NFR destination shows `Non-Functional Concerns/<Group>/`.
- Run `grep -rnE "Requirements\.md|per (WAF )?pillar|<Pillar>\.md|Q11[^|]*None" skills/implementation-harness/canonical skills/implementation-harness/references`. Any page it finds that states the old layout or the Q11 gate gets the same edit; likely candidates are `03 HLD Intent.md` and the `architect` pages.

**Verification:**

> Run: the widened grep above, then `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`.
> Expected: the grep finds only intended matches. The AC-9, AC-10, AC-14 and AC-15 cases are green, and the whole unit suite is green.

### Step 8 — Patch: prepare the bundle

Depends on Steps 2 to 7.

**Changes:**

- Run `/implementation-harness patch prepare`. It writes `skills/implementation-harness/patch/<UTC timestamp>-gh28-nfr-concerns-<uuid>/` with every changed canonical file.
  - Docs and skills get `deployment: mapped`. The twelve new interfaces are `add` entries with full content, each with an explicit `mapped` mapping from `canonical/docs/…` to `docs/…`, so apply deploys them (pattern: `patch/20261203T002006Z-4.5.0-og-edges-tsv-…/manifest.json`).
  - The launch references are `canonical-only`. Confirm that they resolve that way.
  - It advances the state checkpoint. It makes no package version bump and no `CHANGELOG.md` edit (prepare's own rule).

**Verification:**

> Run: compare the bundle manifest's file list with `git diff --name-only main -- skills/implementation-harness/canonical skills/implementation-harness/references` (untracked new files included). Then run `yarn nx run implementation-harness-e2e:unit --skip-nx-cache`.
> Expected: every changed path is in the bundle exactly once, and the unit suite stays green.

### Step 9 — Patch: apply into this repo and reindex the graph

Depends on Step 8.

**Changes:**

- Run `/implementation-harness patch apply` for this repo. It deploys the following, personalised as usual:
  - `05 NFR Intent.md`, `02 Structure.md` and the twelve interfaces, each with B+ frontmatter
  - `05 Documents Flow.md` and `docs/.og/constants.mjs`
  - the `war`, `where-we-are`, `dev` and `design` skill files
- Then run `/implementation-harness reindex-graph`, which apply requests after any change under `docs/.og/`.
- This repo's own `Non-Functional Concerns/` content is not touched, because it is out of scope.

**Verification:**

> Run:
>
> - `git diff --stat main -- "docs/Target Architecture (HLD)/v1/Non-Functional Concerns"`, which should print nothing.
> - `node docs/.og/cli.mjs check --dir .`, which should report nothing missing for the interfaces.
> - `node docs/.og/cli.mjs search --term "Well Architected" --dir .`, which should find the installed interfaces.
> - `yarn nx run web-docs:build`, which should pass with no dead links.
>
> Expected: the installed copies match the bundle, this repo's own NFR docs are unchanged, and the graph check and the docs build are green.

### Step 10 — Release: stamp the harness version

Depends on Step 9 and all checks green.

**Changes:**

- Run `yarn harness:version`. It stamps `package.json`, `SKILL.md`, the plugin and marketplace manifests, `CHANGELOG.md` and `.harness/state/VERSION`.
- Commit it as `chore(harness-release): X.Y.Z` once you approve in chat.
- Merging, approving the `release` environment and publishing stay with you.

**Verification:**

> Run: `node scripts/release/version-harness.mjs --check`
> Expected: the required `version-gate` check passes, the bump is minor, and the `CHANGELOG.md` entry names GH-28.
