# Tracked deployment registry

The package is authoritative. This project-local table maps canonical files to
permanent outputs; it is an allowlist, not a synchronization checkpoint.

- `patch harvest`: permanent → generalize → canonical.
- `patch prepare`: canonical (direct edits) → portable bundle. No personalization, no deployment.
- `patch apply`: canonical → personalize → permanent.
- The project's `.harness/state/` holds deployment baselines, outcomes and local
  patch records. See `references/patch/06-patch-state.md`.

Template paths are package-relative, rooted at `canonical/`; deployed paths are
project-relative. Add explicit
rows for installed companions, patterns, rule files, and workflows. A shared canonical
source may map to several outputs, each with its own baseline and substitutions.

`content` compares file content. `structure` checks required semantic categories
against the Interface article, preserving project prose and flexible headings. Its
Deployed Path can be a glob; inspect every matching file. Never harvest architecture
prose into canonical templates. New project registries start with local mappings,
not rows copied from the source project.

| Name                      | Type  | Compare   | Template Path                                                              | Deployed Path                                                      |
| ------------------------- | ----- | --------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| dev                       | skill | content   | `canonical/skills/dev/TEMPLATE.md`                                         | `.claude/skills/dev/SKILL.md`                                      |
| design                    | skill | content   | `canonical/skills/design/TEMPLATE.md`                                      | `.claude/skills/design/SKILL.md`                                   |
| war                       | skill | content   | `canonical/skills/war/TEMPLATE.md`                                         | `.claude/skills/war/SKILL.md`                                      |
| where-we-are              | skill | content   | `canonical/skills/where-we-are/TEMPLATE.md`                                | `.claude/skills/where-we-are/SKILL.md`                             |
| x-ray                     | skill | content   | `canonical/skills/x-ray/TEMPLATE.md`                                       | `.claude/skills/x-ray/SKILL.md`                                    |
| architect                 | agent | content   | `canonical/agents/architect/TEMPLATE.md`                                   | `.claude/agents/architect.md`                                      |
| product-architect         | agent | content   | `canonical/agents/product-architect/TEMPLATE.md`                           | `.claude/agents/product-architect.md`                              |
| docs-writer               | agent | content   | `canonical/agents/docs-writer/TEMPLATE.md`                                 | `.claude/agents/docs-writer.md`                                    |
| onboarding                | agent | content   | `canonical/agents/onboarding/TEMPLATE.md`                                  | `.claude/agents/onboarding.md`                                     |
| scrum-master              | agent | content   | `canonical/agents/scrum-master/TEMPLATE.md`                                | `.claude/agents/scrum-master.md`                                   |
| web                       | agent | content   | `canonical/agents/layer/TEMPLATE.md`                                       | `.claude/agents/web.md`                                            |
| auth                      | agent | content   | `canonical/agents/layer/TEMPLATE.md`                                       | `.claude/agents/auth.md`                                           |
| infra                     | agent | content   | `canonical/agents/infra/TEMPLATE.md`                                       | `.claude/agents/infra.md`                                          |
| root-instructions         | doc   | structure | `canonical/root-instructions/INTERFACE.md`                                 | `CLAUDE.md`                                                        |
| eg-conventions            | doc   | content   | `canonical/docs/Engineering Guide/01 Conventions.md`                       | `docs/Engineering Guide/01 Conventions.md`                         |
| eg-engineer-role          | doc   | content   | `canonical/docs/Engineering Guide/03 Engineer Role.md`                     | `docs/Engineering Guide/03 Engineer Role.md`                       |
| eg-ai-tool-compat         | doc   | content   | `canonical/docs/Engineering Guide/04 AI Coding Tool Compatibility.md`      | `docs/Engineering Guide/04 AI Coding Tool Compatibility.md`        |
| eg-mcp-setup              | doc   | content   | `canonical/docs/Engineering Guide/05 MCP Setup.md`                         | `docs/Engineering Guide/06 MCP Setup.md`                           |
| eg-doc-principles         | doc   | content   | `canonical/docs/Engineering Guide/Documentation/01 Principles.md`          | `docs/Engineering Guide/Documentation/01 Principles.md`            |
| eg-doc-structure          | doc   | content   | `canonical/docs/Engineering Guide/Documentation/02 Structure.md`           | `docs/Engineering Guide/Documentation/02 Structure.md`             |
| eg-hld-interface          | doc   | content   | `canonical/docs/Engineering Guide/Documentation/03 HLD Intent.md`          | `docs/Engineering Guide/Documentation/03 HLD Intent.md`            |
| eg-nfr-intent             | doc   | content   | `canonical/docs/Engineering Guide/Documentation/05 NFR Intent.md`          | `docs/Engineering Guide/Documentation/05 NFR Intent.md`            |
| eg-lld-interface          | doc   | content   | `canonical/docs/Engineering Guide/Documentation/04 LLD Intent.md`          | `docs/Engineering Guide/Documentation/04 LLD Intent.md`            |
| eg-lifecycles-overview    | doc   | content   | `canonical/docs/Engineering Guide/Lifecycles/00 Overview.md`               | `docs/Engineering Guide/Lifecycles/00 Overview.md`                 |
| eg-dev-lifecycle          | doc   | content   | `canonical/docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md`          | `docs/Engineering Guide/Lifecycles/01 Dev Lifecycle.md`            |
| eg-design-lifecycle       | doc   | content   | `canonical/docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md`       | `docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md`         |
| eg-skill-lifecycle        | doc   | content   | `canonical/docs/Engineering Guide/Lifecycles/03 Evolve Lifecycle.md`       | `docs/Engineering Guide/Lifecycles/03 Evolve Lifecycle.md`         |
| eg-architecture-lifecycle | doc   | content   | `canonical/docs/Engineering Guide/Lifecycles/04 Architecture Lifecycle.md` | `docs/Engineering Guide/Lifecycles/04 Architecture Lifecycle.md`   |
| eg-documents-flow         | doc   | content   | `canonical/docs/Engineering Guide/Lifecycles/05 Documents Flow.md`         | `docs/Engineering Guide/Lifecycles/05 Documents Flow.md`           |
| lld-component             | doc   | structure | `canonical/docs/Engineering Guide/Documentation/04 LLD Intent.md`          | `docs/System Architecture (LLD)/*/*.md`                            |
| lld-router                | doc   | structure | `canonical/docs/Engineering Guide/Documentation/04 LLD Intent.md`          | `docs/System Architecture (LLD)/README.md`                         |
| hld-container             | doc   | structure | `canonical/docs/Engineering Guide/Documentation/03 HLD Intent.md`          | `docs/Target Architecture (HLD)/*/Containers/*.md`                 |
| hld-router                | doc   | structure | `canonical/docs/Engineering Guide/Documentation/03 HLD Intent.md`          | `docs/Target Architecture (HLD)/README.md`                         |
| hld-system-overview       | doc   | structure | `canonical/docs/Engineering Guide/Documentation/03 HLD Intent.md`          | `docs/Target Architecture (HLD)/*/System Overview.md`              |
| hld-system-sizing         | doc   | structure | `canonical/docs/Engineering Guide/Documentation/03 HLD Intent.md`          | `docs/Target Architecture (HLD)/*/System Sizing.md`                |
| nfr-pillar                | doc   | structure | `canonical/docs/Engineering Guide/Documentation/05 NFR Intent.md`          | `docs/Target Architecture (HLD)/*/Non-Functional Concerns/**/*.md` |

<!--
Content rows' Deployed Path repeats the Template Path's suffix after the `canonical/docs/`
prefix (root differs: package `canonical/` vs. project root) since Engineering Guide docs
are deployed as near-verbatim copies (light Q5/Q11 substitution only), unlike skills/agents
whose deployed form is much more heavily parametrized.

docs-readme (docs/README.md) isn't tracked here — it's a thin index governed by
01-launch.md Block D.5's own inline instructions, not a container/component doc with an
Interface article of its own.

Structure rows' Template Path points at the relevant Interface article as a whole (the
required-categories contract), not a specific heading anchor within it — several rows
legitimately share the same Interface article (e.g. hld-container, hld-router,
hld-system-overview and hld-system-sizing all point at 03 HLD Intent.md). nfr-pillar
points at 05 NFR Intent.md.
-->

| evolve | skill | content | `canonical/skills/evolve/TEMPLATE.md` | `.claude/skills/evolve/SKILL.md` |

## Provider adapter inventory

Provider destinations above are historical examples. Resolve installed paths through
`canonical/manifest.json` for each selected provider, including skill roots, agent
extensions and root instructions. Read canonical INTENT files directly from the
bootstrap package as authoring guidance; never register or materialize them in the
consumer project.

| Source                             | Role                       | Permanent mapping                                   |
| ---------------------------------- | -------------------------- | --------------------------------------------------- |
| canonical/manifest.json            | Adapter contract           | Consumed by planner/materializer                    |
| canonical/settings.json            | Native settings            | Selected provider settings destination              |
| canonical/mcp.json                 | Shared server declarations | Selected provider MCP destination                   |
| canonical/adaptors/<provider>/*.md | Runtime procedures         | Selected skill runtime/ and agent runtime directory |

The design solution interface uses `interfaces/contract.md`; it is a permanent runtime
contract, distinct from authoring-only INTENT.md. Provider helper scripts are
package tooling and travel as canonical-only support changes. Exclude state/ from bundles.

## Codex deployment

| Name              | Type   | Compare   | Template Path                                                 | Deployed Path                                               |
| ----------------- | ------ | --------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| dev               | skill  | content   | `canonical/skills/dev/interfaces/intent.md`                   | `.agents/skills/dev/interfaces/intent.md`                   |
| dev               | skill  | content   | `canonical/skills/dev/patterns/announce-progress.md`          | `.agents/skills/dev/patterns/announce-progress.md`          |
| dev               | skill  | content   | `canonical/skills/dev/patterns/approval-intelligent.md`       | `.agents/skills/dev/patterns/approval-intelligent.md`       |
| dev               | skill  | content   | `canonical/skills/dev/patterns/approval-sign-off.md`          | `.agents/skills/dev/patterns/approval-sign-off.md`          |
| dev               | skill  | content   | `canonical/skills/dev/patterns/do-report-commit.md`           | `.agents/skills/dev/patterns/do-report-commit.md`           |
| dev               | skill  | content   | `canonical/skills/dev/patterns/metrics.md`                    | `.agents/skills/dev/patterns/metrics.md`                    |
| dev               | skill  | content   | `canonical/skills/dev/patterns/phase-sign-off.md`             | `.agents/skills/dev/patterns/phase-sign-off.md`             |
| dev               | skill  | content   | `canonical/skills/dev/patterns/review-gate.md`                | `.agents/skills/dev/patterns/review-gate.md`                |
| dev               | skill  | content   | `canonical/skills/dev/patterns/satellite-review.md`           | `.agents/skills/dev/patterns/satellite-review.md`           |
| dev               | skill  | content   | `canonical/skills/dev/patterns/session-continuity.md`         | `.agents/skills/dev/patterns/session-continuity.md`         |
| dev               | skill  | content   | `canonical/skills/dev/patterns/task-tracking.md`              | `.agents/skills/dev/patterns/task-tracking.md`              |
| dev               | skill  | content   | `canonical/skills/dev/patterns/write-confirm.md`              | `.agents/skills/dev/patterns/write-confirm.md`              |
| dev               | skill  | content   | `canonical/skills/dev/references/00-router.md`                | `.agents/skills/dev/references/00-router.md`                |
| dev               | skill  | content   | `canonical/skills/dev/references/01-context-gathering.md`     | `.agents/skills/dev/references/01-context-gathering.md`     |
| dev               | skill  | content   | `canonical/skills/dev/references/02-ceremony.md`              | `.agents/skills/dev/references/02-ceremony.md`              |
| dev               | skill  | content   | `canonical/skills/dev/references/03-plan.md`                  | `.agents/skills/dev/references/03-plan.md`                  |
| dev               | skill  | content   | `canonical/skills/dev/references/04-implement.md`             | `.agents/skills/dev/references/04-implement.md`             |
| dev               | skill  | content   | `canonical/skills/dev/references/05-test.md`                  | `.agents/skills/dev/references/05-test.md`                  |
| dev               | skill  | content   | `canonical/skills/dev/references/06-document.md`              | `.agents/skills/dev/references/06-document.md`              |
| dev               | skill  | content   | `canonical/skills/dev/references/07-completion.md`            | `.agents/skills/dev/references/07-completion.md`            |
| dev               | skill  | content   | `canonical/skills/dev/scripts/constants.mjs`                  | `.agents/skills/dev/scripts/constants.mjs`                  |
| dev               | skill  | content   | `canonical/skills/dev/scripts/quality.mjs`                    | `.agents/skills/dev/scripts/quality.mjs`                    |
| dev               | skill  | content   | `canonical/skills/dev/scripts/quality.test.mjs`               | `.agents/skills/dev/scripts/quality.test.mjs`               |
| dev               | skill  | content   | `canonical/skills/dev/scripts/timing.mjs`                     | `.agents/skills/dev/scripts/timing.mjs`                     |
| dev               | skill  | content   | `canonical/skills/dev/scripts/timing.test.mjs`                | `.agents/skills/dev/scripts/timing.test.mjs`                |
| dev               | skill  | content   | `canonical/skills/dev/scripts/utils.mjs`                      | `.agents/skills/dev/scripts/utils.mjs`                      |
| dev               | skill  | content   | `canonical/skills/dev/TEMPLATE.md`                            | `.agents/skills/dev/SKILL.md`                               |
| dev               | skill  | content   | `canonical/skills/dev/templates/plan.md`                      | `.agents/skills/dev/templates/plan.md`                      |
| dev               | skill  | content   | `canonical/skills/dev/templates/report.md`                    | `.agents/skills/dev/templates/report.md`                    |
| dev               | skill  | content   | `canonical/skills/dev/templates/stat.json`                    | `.agents/skills/dev/templates/stat.json`                    |
| dev               | skill  | content   | `canonical/skills/dev/templates/stat.schema.json`             | `.agents/skills/dev/templates/stat.schema.json`             |
| dev               | skill  | content   | `canonical/adaptors/codex/planning.md`                        | `.agents/skills/dev/runtime/planning.md`                    |
| dev               | skill  | content   | `canonical/adaptors/codex/task-tracking.md`                   | `.agents/skills/dev/runtime/task-tracking.md`               |
| dev               | skill  | content   | `canonical/adaptors/codex/delegation.md`                      | `.agents/skills/dev/runtime/delegation.md`                  |
| dev               | skill  | content   | `canonical/adaptors/codex/interaction.md`                     | `.agents/skills/dev/runtime/interaction.md`                 |
| dev               | skill  | content   | `canonical/adaptors/codex/context.md`                         | `.agents/skills/dev/runtime/context.md`                     |
| dev               | skill  | content   | `canonical/adaptors/codex/browser.md`                         | `.agents/skills/dev/runtime/browser.md`                     |
| dev               | skill  | content   | `canonical/adaptors/codex/credentials.md`                     | `.agents/skills/dev/runtime/credentials.md`                 |
| dev               | skill  | content   | `canonical/adaptors/codex/review.md`                          | `.agents/skills/dev/runtime/review.md`                      |
| design            | skill  | content   | `canonical/skills/design/interfaces/architecture.md`          | `.agents/skills/design/interfaces/architecture.md`          |
| design            | skill  | content   | `canonical/skills/design/interfaces/contract.md`              | `.agents/skills/design/interfaces/contract.md`              |
| design            | skill  | content   | `canonical/skills/design/interfaces/design.md`                | `.agents/skills/design/interfaces/design.md`                |
| design            | skill  | content   | `canonical/skills/design/interfaces/efforts.md`               | `.agents/skills/design/interfaces/efforts.md`               |
| design            | skill  | content   | `canonical/skills/design/interfaces/stack.md`                 | `.agents/skills/design/interfaces/stack.md`                 |
| design            | skill  | content   | `canonical/skills/design/patterns/announce-progress.md`       | `.agents/skills/design/patterns/announce-progress.md`       |
| design            | skill  | content   | `canonical/skills/design/patterns/approval-intelligent.md`    | `.agents/skills/design/patterns/approval-intelligent.md`    |
| design            | skill  | content   | `canonical/skills/design/patterns/approval-sign-off.md`       | `.agents/skills/design/patterns/approval-sign-off.md`       |
| design            | skill  | content   | `canonical/skills/design/patterns/context-resolution.md`      | `.agents/skills/design/patterns/context-resolution.md`      |
| design            | skill  | content   | `canonical/skills/design/patterns/design-architect-review.md` | `.agents/skills/design/patterns/design-architect-review.md` |
| design            | skill  | content   | `canonical/skills/design/patterns/design-oq-triage.md`        | `.agents/skills/design/patterns/design-oq-triage.md`        |
| design            | skill  | content   | `canonical/skills/design/patterns/design-quality-gate.md`     | `.agents/skills/design/patterns/design-quality-gate.md`     |
| design            | skill  | content   | `canonical/skills/design/patterns/do-report-commit.md`        | `.agents/skills/design/patterns/do-report-commit.md`        |
| design            | skill  | content   | `canonical/skills/design/patterns/docs-writer-authoring.md`   | `.agents/skills/design/patterns/docs-writer-authoring.md`   |
| design            | skill  | content   | `canonical/skills/design/patterns/metrics.md`                 | `.agents/skills/design/patterns/metrics.md`                 |
| design            | skill  | content   | `canonical/skills/design/patterns/multi-decision-split.md`    | `.agents/skills/design/patterns/multi-decision-split.md`    |
| design            | skill  | content   | `canonical/skills/design/patterns/phase-sign-off.md`          | `.agents/skills/design/patterns/phase-sign-off.md`          |
| design            | skill  | content   | `canonical/skills/design/patterns/satellite-review.md`        | `.agents/skills/design/patterns/satellite-review.md`        |
| design            | skill  | content   | `canonical/skills/design/patterns/session-continuity.md`      | `.agents/skills/design/patterns/session-continuity.md`      |
| design            | skill  | content   | `canonical/skills/design/patterns/task-tracking.md`           | `.agents/skills/design/patterns/task-tracking.md`           |
| design            | skill  | content   | `canonical/skills/design/patterns/waf-review.md`              | `.agents/skills/design/patterns/waf-review.md`              |
| design            | skill  | content   | `canonical/skills/design/patterns/write-confirm.md`           | `.agents/skills/design/patterns/write-confirm.md`           |
| design            | skill  | content   | `canonical/skills/design/references/00-decision-router.md`    | `.agents/skills/design/references/00-decision-router.md`    |
| design            | skill  | content   | `canonical/skills/design/references/00-router.md`             | `.agents/skills/design/references/00-router.md`             |
| design            | skill  | content   | `canonical/skills/design/references/01-context-gathering.md`  | `.agents/skills/design/references/01-context-gathering.md`  |
| design            | skill  | content   | `canonical/skills/design/references/02-ceremony.md`           | `.agents/skills/design/references/02-ceremony.md`           |
| design            | skill  | content   | `canonical/skills/design/references/03-frame.md`              | `.agents/skills/design/references/03-frame.md`              |
| design            | skill  | content   | `canonical/skills/design/references/04-research.md`           | `.agents/skills/design/references/04-research.md`           |
| design            | skill  | content   | `canonical/skills/design/references/05-evaluate.md`           | `.agents/skills/design/references/05-evaluate.md`           |
| design            | skill  | content   | `canonical/skills/design/references/06-solution.md`           | `.agents/skills/design/references/06-solution.md`           |
| design            | skill  | content   | `canonical/skills/design/references/07-review-gate.md`        | `.agents/skills/design/references/07-review-gate.md`        |
| design            | skill  | content   | `canonical/skills/design/references/08-address-feedback.md`   | `.agents/skills/design/references/08-address-feedback.md`   |
| design            | skill  | content   | `canonical/skills/design/references/09-publish.md`            | `.agents/skills/design/references/09-publish.md`            |
| design            | skill  | content   | `canonical/skills/design/references/10-completion.md`         | `.agents/skills/design/references/10-completion.md`         |
| design            | skill  | content   | `canonical/skills/design/scripts/constants.mjs`               | `.agents/skills/design/scripts/constants.mjs`               |
| design            | skill  | content   | `canonical/skills/design/scripts/design-metrics.mjs`          | `.agents/skills/design/scripts/design-metrics.mjs`          |
| design            | skill  | content   | `canonical/skills/design/scripts/design-metrics.test.mjs`     | `.agents/skills/design/scripts/design-metrics.test.mjs`     |
| design            | skill  | content   | `canonical/skills/design/scripts/utils.mjs`                   | `.agents/skills/design/scripts/utils.mjs`                   |
| design            | skill  | content   | `canonical/skills/design/TEMPLATE.md`                         | `.agents/skills/design/SKILL.md`                            |
| design            | skill  | content   | `canonical/skills/design/templates/evaluate.md`               | `.agents/skills/design/templates/evaluate.md`               |
| design            | skill  | content   | `canonical/skills/design/templates/frame.md`                  | `.agents/skills/design/templates/frame.md`                  |
| design            | skill  | content   | `canonical/skills/design/templates/report.md`                 | `.agents/skills/design/templates/report.md`                 |
| design            | skill  | content   | `canonical/skills/design/templates/research.md`               | `.agents/skills/design/templates/research.md`               |
| design            | skill  | content   | `canonical/skills/design/templates/stat.json`                 | `.agents/skills/design/templates/stat.json`                 |
| design            | skill  | content   | `canonical/skills/design/templates/stat.schema.json`          | `.agents/skills/design/templates/stat.schema.json`          |
| design            | skill  | content   | `canonical/adaptors/codex/planning.md`                        | `.agents/skills/design/runtime/planning.md`                 |
| design            | skill  | content   | `canonical/adaptors/codex/task-tracking.md`                   | `.agents/skills/design/runtime/task-tracking.md`            |
| design            | skill  | content   | `canonical/adaptors/codex/delegation.md`                      | `.agents/skills/design/runtime/delegation.md`               |
| design            | skill  | content   | `canonical/adaptors/codex/interaction.md`                     | `.agents/skills/design/runtime/interaction.md`              |
| design            | skill  | content   | `canonical/adaptors/codex/context.md`                         | `.agents/skills/design/runtime/context.md`                  |
| design            | skill  | content   | `canonical/adaptors/codex/browser.md`                         | `.agents/skills/design/runtime/browser.md`                  |
| design            | skill  | content   | `canonical/adaptors/codex/credentials.md`                     | `.agents/skills/design/runtime/credentials.md`              |
| design            | skill  | content   | `canonical/adaptors/codex/review.md`                          | `.agents/skills/design/runtime/review.md`                   |
| evolve            | skill  | content   | `canonical/skills/evolve/interfaces/improvement.md`           | `.agents/skills/evolve/interfaces/improvement.md`           |
| evolve            | skill  | content   | `canonical/skills/evolve/interfaces/reflection.md`            | `.agents/skills/evolve/interfaces/reflection.md`            |
| evolve            | skill  | content   | `canonical/skills/evolve/interfaces/validation.md`            | `.agents/skills/evolve/interfaces/validation.md`            |
| evolve            | skill  | content   | `canonical/skills/evolve/patterns/task-tracking.md`           | `.agents/skills/evolve/patterns/task-tracking.md`           |
| evolve            | skill  | content   | `canonical/skills/evolve/references/00-router.md`             | `.agents/skills/evolve/references/00-router.md`             |
| evolve            | skill  | content   | `canonical/skills/evolve/references/01-reflect.md`            | `.agents/skills/evolve/references/01-reflect.md`            |
| evolve            | skill  | content   | `canonical/skills/evolve/references/02-triage.md`             | `.agents/skills/evolve/references/02-triage.md`             |
| evolve            | skill  | content   | `canonical/skills/evolve/references/03-draft.md`              | `.agents/skills/evolve/references/03-draft.md`              |
| evolve            | skill  | content   | `canonical/skills/evolve/references/04-validate.md`           | `.agents/skills/evolve/references/04-validate.md`           |
| evolve            | skill  | content   | `canonical/skills/evolve/references/05-adopt.md`              | `.agents/skills/evolve/references/05-adopt.md`              |
| evolve            | skill  | content   | `canonical/skills/evolve/TEMPLATE.md`                         | `.agents/skills/evolve/SKILL.md`                            |
| evolve            | skill  | content   | `canonical/adaptors/codex/planning.md`                        | `.agents/skills/evolve/runtime/planning.md`                 |
| evolve            | skill  | content   | `canonical/adaptors/codex/task-tracking.md`                   | `.agents/skills/evolve/runtime/task-tracking.md`            |
| evolve            | skill  | content   | `canonical/adaptors/codex/delegation.md`                      | `.agents/skills/evolve/runtime/delegation.md`               |
| evolve            | skill  | content   | `canonical/adaptors/codex/interaction.md`                     | `.agents/skills/evolve/runtime/interaction.md`              |
| evolve            | skill  | content   | `canonical/adaptors/codex/context.md`                         | `.agents/skills/evolve/runtime/context.md`                  |
| evolve            | skill  | content   | `canonical/adaptors/codex/browser.md`                         | `.agents/skills/evolve/runtime/browser.md`                  |
| evolve            | skill  | content   | `canonical/adaptors/codex/credentials.md`                     | `.agents/skills/evolve/runtime/credentials.md`              |
| evolve            | skill  | content   | `canonical/adaptors/codex/review.md`                          | `.agents/skills/evolve/runtime/review.md`                   |
| war               | skill  | content   | `canonical/skills/war/patterns/present-and-save.md`           | `.agents/skills/war/patterns/present-and-save.md`           |
| war               | skill  | content   | `canonical/skills/war/patterns/scope-resolution.md`           | `.agents/skills/war/patterns/scope-resolution.md`           |
| war               | skill  | content   | `canonical/skills/war/references/01-design.md`                | `.agents/skills/war/references/01-design.md`                |
| war               | skill  | content   | `canonical/skills/war/references/02-implementation.md`        | `.agents/skills/war/references/02-implementation.md`        |
| war               | skill  | content   | `canonical/skills/war/TEMPLATE.md`                            | `.agents/skills/war/SKILL.md`                               |
| war               | skill  | content   | `canonical/skills/war/templates/design-report.md`             | `.agents/skills/war/templates/design-report.md`             |
| war               | skill  | content   | `canonical/skills/war/templates/implementation-report.md`     | `.agents/skills/war/templates/implementation-report.md`     |
| war               | skill  | content   | `canonical/adaptors/codex/planning.md`                        | `.agents/skills/war/runtime/planning.md`                    |
| war               | skill  | content   | `canonical/adaptors/codex/task-tracking.md`                   | `.agents/skills/war/runtime/task-tracking.md`               |
| war               | skill  | content   | `canonical/adaptors/codex/delegation.md`                      | `.agents/skills/war/runtime/delegation.md`                  |
| war               | skill  | content   | `canonical/adaptors/codex/interaction.md`                     | `.agents/skills/war/runtime/interaction.md`                 |
| war               | skill  | content   | `canonical/adaptors/codex/context.md`                         | `.agents/skills/war/runtime/context.md`                     |
| war               | skill  | content   | `canonical/adaptors/codex/browser.md`                         | `.agents/skills/war/runtime/browser.md`                     |
| war               | skill  | content   | `canonical/adaptors/codex/credentials.md`                     | `.agents/skills/war/runtime/credentials.md`                 |
| war               | skill  | content   | `canonical/adaptors/codex/review.md`                          | `.agents/skills/war/runtime/review.md`                      |
| where-we-are      | skill  | content   | `canonical/skills/where-we-are/report-template.md`            | `.agents/skills/where-we-are/report-template.md`            |
| where-we-are      | skill  | content   | `canonical/skills/where-we-are/TEMPLATE.md`                   | `.agents/skills/where-we-are/SKILL.md`                      |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/planning.md`                        | `.agents/skills/where-we-are/runtime/planning.md`           |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/task-tracking.md`                   | `.agents/skills/where-we-are/runtime/task-tracking.md`      |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/delegation.md`                      | `.agents/skills/where-we-are/runtime/delegation.md`         |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/interaction.md`                     | `.agents/skills/where-we-are/runtime/interaction.md`        |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/context.md`                         | `.agents/skills/where-we-are/runtime/context.md`            |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/browser.md`                         | `.agents/skills/where-we-are/runtime/browser.md`            |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/credentials.md`                     | `.agents/skills/where-we-are/runtime/credentials.md`        |
| where-we-are      | skill  | content   | `canonical/adaptors/codex/review.md`                          | `.agents/skills/where-we-are/runtime/review.md`             |
| x-ray             | skill  | content   | `canonical/skills/x-ray/TEMPLATE.md`                          | `.agents/skills/x-ray/SKILL.md`                             |
| x-ray             | skill  | content   | `canonical/adaptors/codex/planning.md`                        | `.agents/skills/x-ray/runtime/planning.md`                  |
| x-ray             | skill  | content   | `canonical/adaptors/codex/task-tracking.md`                   | `.agents/skills/x-ray/runtime/task-tracking.md`             |
| x-ray             | skill  | content   | `canonical/adaptors/codex/delegation.md`                      | `.agents/skills/x-ray/runtime/delegation.md`                |
| x-ray             | skill  | content   | `canonical/adaptors/codex/interaction.md`                     | `.agents/skills/x-ray/runtime/interaction.md`               |
| x-ray             | skill  | content   | `canonical/adaptors/codex/context.md`                         | `.agents/skills/x-ray/runtime/context.md`                   |
| x-ray             | skill  | content   | `canonical/adaptors/codex/browser.md`                         | `.agents/skills/x-ray/runtime/browser.md`                   |
| x-ray             | skill  | content   | `canonical/adaptors/codex/credentials.md`                     | `.agents/skills/x-ray/runtime/credentials.md`               |
| x-ray             | skill  | content   | `canonical/adaptors/codex/review.md`                          | `.agents/skills/x-ray/runtime/review.md`                    |
| architect         | agent  | content   | `canonical/agents/architect/TEMPLATE.md`                      | `.codex/agents/architect.toml`                              |
| docs-writer       | agent  | content   | `canonical/agents/docs-writer/TEMPLATE.md`                    | `.codex/agents/docs-writer.toml`                            |
| onboarding        | agent  | content   | `canonical/agents/onboarding/TEMPLATE.md`                     | `.codex/agents/onboarding.toml`                             |
| product-architect | agent  | content   | `canonical/agents/product-architect/TEMPLATE.md`              | `.codex/agents/product-architect.toml`                      |
| scrum-master      | agent  | content   | `canonical/agents/scrum-master/TEMPLATE.md`                   | `.codex/agents/scrum-master.toml`                           |
| web               | agent  | content   | `canonical/agents/layer/TEMPLATE.md`                          | `.codex/agents/web.toml`                                    |
| delegation        | config | content   | `canonical/adaptors/codex/delegation.md`                      | `.codex/harness-runtime/delegation.md`                      |
| credentials       | config | content   | `canonical/adaptors/codex/credentials.md`                     | `.codex/harness-runtime/credentials.md`                     |
| config            | config | content   | `canonical/settings.json`                                     | `.codex/config.toml`                                        |
| root-instructions | doc    | structure | `canonical/root-instructions/INTERFACE.md`                    | `AGENTS.md`                                                 |

### GH-43 Plain English checker companions

| Name         | Kind  | Compare | Canonical                                              | Output                                               |
| ------------ | ----- | ------- | ------------------------------------------------------ | ---------------------------------------------------- |
| dev (claude) | skill | content | `canonical/skills/dev/scripts/check-plain-english.mjs` | `.claude/skills/dev/scripts/check-plain-english.mjs` |
| dev (claude) | skill | content | `canonical/skills/dev/scripts/plain-english.json`      | `.claude/skills/dev/scripts/plain-english.json`      |
| dev (codex)  | skill | content | `canonical/skills/dev/scripts/check-plain-english.mjs` | `.agents/skills/dev/scripts/check-plain-english.mjs` |
| dev (codex)  | skill | content | `canonical/skills/dev/scripts/plain-english.json`      | `.agents/skills/dev/scripts/plain-english.json`      |

### GH-31 version-check companions

| Name            | Kind  | Compare | Canonical                                           | Output                                            |
| --------------- | ----- | ------- | --------------------------------------------------- | ------------------------------------------------- |
| dev (claude)    | skill | content | `canonical/skills/dev/scripts/version-check.mjs`    | `.claude/skills/dev/scripts/version-check.mjs`    |
| dev (codex)     | skill | content | `canonical/skills/dev/scripts/version-check.mjs`    | `.agents/skills/dev/scripts/version-check.mjs`    |
| dev (pi)        | skill | content | `canonical/skills/dev/scripts/version-check.mjs`    | `.pi/skills/dev/scripts/version-check.mjs`        |
| design (claude) | skill | content | `canonical/skills/design/scripts/version-check.mjs` | `.claude/skills/design/scripts/version-check.mjs` |
| design (codex)  | skill | content | `canonical/skills/design/scripts/version-check.mjs` | `.agents/skills/design/scripts/version-check.mjs` |
| design (pi)     | skill | content | `canonical/skills/design/scripts/version-check.mjs` | `.pi/skills/design/scripts/version-check.mjs`     |

### pi outputs first mapped by apply 8022f4e0

| Name             | Kind  | Compare | Canonical                                            | Output                                         |
| ---------------- | ----- | ------- | ---------------------------------------------------- | ---------------------------------------------- |
| docs-writer (pi) | agent | content | `canonical/agents/docs-writer/TEMPLATE.md`           | `.pi/agents/docs-writer.md`                    |
| design (pi)      | skill | content | `canonical/skills/design/patterns/phase-sign-off.md` | `.pi/skills/design/patterns/phase-sign-off.md` |
| design (pi)      | skill | content | `canonical/skills/design/references/02-ceremony.md`  | `.pi/skills/design/references/02-ceremony.md`  |
| dev (pi)         | skill | content | `canonical/skills/dev/patterns/metrics.md`           | `.pi/skills/dev/patterns/metrics.md`           |
| dev (pi)         | skill | content | `canonical/skills/dev/patterns/phase-sign-off.md`    | `.pi/skills/dev/patterns/phase-sign-off.md`    |
| dev (pi)         | skill | content | `canonical/skills/dev/references/02-ceremony.md`     | `.pi/skills/dev/references/02-ceremony.md`     |
| dev (pi)         | skill | content | `canonical/skills/dev/references/04-implement.md`    | `.pi/skills/dev/references/04-implement.md`    |
| dev (pi)         | skill | content | `canonical/skills/dev/references/07-completion.md`   | `.pi/skills/dev/references/07-completion.md`   |
| dev (pi)         | skill | content | `canonical/skills/dev/scripts/timing.mjs`            | `.pi/skills/dev/scripts/timing.mjs`            |
| dev (pi)         | skill | content | `canonical/skills/dev/scripts/timing.test.mjs`       | `.pi/skills/dev/scripts/timing.test.mjs`       |
| dev (pi)         | skill | content | `canonical/skills/dev/templates/plan.md`             | `.pi/skills/dev/templates/plan.md`             |
| dev (pi)         | skill | content | `canonical/skills/dev/templates/stat.schema.json`    | `.pi/skills/dev/templates/stat.schema.json`    |
