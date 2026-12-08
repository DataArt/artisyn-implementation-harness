# Implementation audit

This reference audits the **implementation** (the NX monorepo under `apps/`) against the Target Architecture. It delegates research to `@architect` (read-only), presents findings in the console for review, then saves a dated snapshot.

The subject is code and infrastructure — not design artifacts. For design artifact review, the WAF assessment runs inside the `/skill:design` lifecycle itself (`patterns/waf-review.md`, applied from Solution's gate step) rather than as a standalone command. For version-level design review across all stories, use `/skill:war design [VERSION]`.

> ⚠️ Follow every step in order. Do not skip, summarize, or improvise. If you are unsure, ask before deviating.

## Step 1 — Determine scope

Apply `.pi/skills/war/patterns/scope-resolution.md` (fill the placeholder as "Code").

## Step 2 — Read Target Architecture

Read the following docs for the target version. Do not ask the developer — read them directly:

- `System Overview.md`
- `System Sizing.md`
- All files in `Containers/`
- `Non-Functional Concerns/index.md` and every doc it lists. Without an index, every file in the folder, subfolders included. Note which docs sit under `Web/` and `Deployment/`; Step 5 grades them.

Extract per container:

- Stated responsibilities and boundaries
- Integration points (inputs/outputs)
- Technology choices
- Non-functional expectations (latency, availability, security posture)

Do not summarise to the developer. Proceed to Step 3.

## Step 3 — Delegate code audit to @architect

Invoke `@architect` with the following research prompt (do not deviate from this pattern):

> "Read the NX monorepo under `apps/`. For each NX project, identify:
>
> 1. What the app does (inferred from code and config)
> 2. What it connects to (dependencies, external calls, env vars)
> 3. Any patterns that appear to violate or diverge from the following architecture intent:
>
> <paste the relevant architecture context extracted in Step 2>
>
> Return your findings as a structured list. Do not write files. Do not make changes."

`@architect` returns findings as text. Do not let it write files autonomously.

## Step 4 — Assess each pillar

Using the architecture docs (Step 2) and the architect's findings (Step 3), assess each pillar in scope.

Grade each pillar against the targets in its `Well Architected/<Pillar>.md` concern doc under `Non-Functional Concerns/`. File names use the generic pillar name, even when the framework names the pillar differently. A pillar with no concern doc, or a doc with no targets, is a gap: record it as a finding.

### Pillar definitions

| Pillar                 | Key questions                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Operational Excellence | Can operations be run, monitored, and improved without excessive manual effort? Is deployment automated and observable? |
| Security               | Is data protected in transit and at rest? Are credentials never hardcoded and access least-privilege?                   |
| Reliability            | Does the design recover from failure? Are there single points of failure or unhandled dependencies?                     |
| Performance Efficiency | Does the design meet expected latency/throughput needs efficiently?                                                     |
| Cost Optimization      | Is spend proportional to value, with no unnecessary over-provisioning?                                                  |
| Sustainability         | Does the design minimize wasted compute, storage, and network resources?                                                |

### RAG rating

| Rating   | Meaning                                                             |
| -------- | ------------------------------------------------------------------- |
| 🟢 Green | Implementation matches architecture intent — no material gaps       |
| 🟡 Amber | Partially implemented — gaps exist but risk is bounded or mitigated |
| 🔴 Red   | Not implemented or diverges materially from architecture intent     |

### Output per pillar

```
### <Pillar name> — <RAG emoji + colour>

**Strengths**
- What the implementation gets right

**Gaps**
- Specific gaps, referencing the app/file/config where the divergence was found

**Recommendations**
- P1: address before production
- P2: address in next iteration
- P3: backlog
```

## Step 5 — Assess Web and Deployment concerns

Grade each concern doc under `Non-Functional Concerns/Web/` and `Non-Functional Concerns/Deployment/` in its own "Web and Deployment concerns" section. These docs are not pillars, so they never change the pillar list or the pillar scope.

For each doc, ask: **does the code meet the doc's targets, and does the stated verification run?** Use the architect's findings (Step 3) and the RAG rating above, in this shape:

```
### <Group>/<Concern> — <RAG emoji + colour>

**Gaps**
- Targets not met or not verified (reference the app/file/config)

**Recommendations**
- P1 / P2 / P3, as for pillars
```

If the version has no docs under `Web/` or `Deployment/`, write "None in this version." If the run is scoped to one pillar, write "Not in scope for this run."

## Step 6 — Present, then save

Apply `.pi/skills/war/patterns/present-and-save.md` (fill the placeholders as "" / "implementation"), using `.pi/skills/war/templates/implementation-report.md` as the file structure. Replace all `{{VERSION}}`, `{{YYYY-MM-DD}}`, and `{{all pillars | <pillar name>}}` placeholders with actual values, and fill in all audit content.

## Step 7 — Confirm and close

After saving:

> "Audit saved to `docs/Target Architecture (HLD)/WAR/{VERSION}/{date}-implementation-audit.md`.
>
> To re-run after implementation changes: `/skill:war implementation`
> To scope to one pillar: `/skill:war implementation {pillar}` (e.g. `/skill:war implementation Security`)
> To review design artifacts for this version: `/skill:war design {VERSION}`"
