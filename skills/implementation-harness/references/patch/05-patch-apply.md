# Patch Apply

Canonical → personalization → permanent. Read `06-patch-state.md` first.
Canonical source paths are relative to `canonical/` inside the package — the main
folder patch operations read from or write into for portable content, aside from a
narrow set of `canonical-only` package-internal files (see `06-patch-state.md`).
Bookkeeping aliases `registry.md`, `project-patch/`, and `state/` refer to the
project's `.harness/state/` directory defined in the state contract.
Use `.harness/state/launch/answers.json` and local reports for project knowns. Read each
baseline with `scripts/resolve-base.mjs` (see Patch State); a missing baseline stops the apply
before any write.

## 1 — Select canonical input and inspect

Without a bundle argument, use the current canonical package, limited by any named
scope. Discover new skills, agents, companions, patterns, and guide docs under `canonical/`
from package sources/INTENT, then
extend local mappings for applicable outputs.
Use launch's Q&A/conditionals for applicability; do not deploy archived components.
The NFR interfaces under `canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/**`
are package-only and are never mapped or deployed. Do not add mappings for them. The
"NFR concern docs" step below reads them to write each project's own concern docs.
Detect changed and deleted canonical paths against stored snapshots, including
untracked files. If an unapplied `07-patch-prepare.md` bundle already covers the
requested scope, use it as-is instead of repackaging. Otherwise package unrecorded
direct canonical edits as part of this operation, following `07-patch-prepare.md`'s
Steps 1–2 inline. An unchanged canonical source may still need deployment after
harvest or local drift.

With a bundle argument, read that bundle's manifest and all declared payloads.
Validate identity, schema, hashes, paths, dependencies, and required mappings before
writes. Resolve ambiguous short IDs using the full UUID. Do not depend on the source
repo, its git history, or its current templates. Reconstruct and reconcile each incoming canonical change against the destination's current canonical file using the diff/base procedure in the shared contract. Already equal
is a no-op; differing local edits require a three-way merge or an explicit decision.
A conflicting merge produces a new local resolution bundle linked to the incoming
UUID; never edit the incoming payload or substitute newer local content silently.

Check local operation history and actual file hashes together. A previous applied
row does not excuse new drift; offer harvest/preservation/replacement as appropriate.
Process explicitly selected bundles in dependency order, completing one before the
next. Unmet prerequisites must be supplied or explicitly reconciled before writes.

Resolve this run's provider scope before inspecting any permanent file: take the
installed providers from `canonical/manifest.json`'s destinations and the recorded
answers, confirm each one is actually installed, and limit the run to the providers the
request names. Do not infer the scope from the execution host, and do not treat one
installed provider as the whole scope when another is also installed. Inspect, diff and
record provider-specific outputs separately, with their own baselines and local edits.
Group mappings that resolve to the same physical output before deployment. For a shared
file, resolve all installed consumers from the manifest and local evidence. If a change
affects a provider outside the requested scope, show that impact and obtain scope
expansion before writing; otherwise leave that output pending. Follow the shared-output
contract in `06-patch-state.md`.

Read local Answers (newest populated report, then legacy answers files) and INTENT
substitution tables. Infer clear project values from existing context; ask only for
missing or ambiguous values needed by affected outputs. Do not import source-project
answers. Show the canonical and permanent diffs before writing.

## 2 — Personalize and apply

Render the selected canonical content using this project's substitutions and
conditionals. Compare base rendered output, current permanent content, and incoming
rendered output. Include stored local customizations in the comparison:

- Unchanged permanent file: deploy the new rendered output.
- Identical desired output: skip the write and verify.
- Local edits: preserve nonconflicting customizations; resolve overlapping changes
  by harvest, explicitly retained customization, or authorized replacement. Do not
  silently overwrite modifications to existing template text.
- Missing baseline: use the conservative migration procedure in the shared contract.

Deploy provider-specific outputs provider by provider, completing and verifying one
provider's outputs before starting the next. Deploy each shared physical output once:
compare the affected providers' native renderings, reconcile differences and local edits,
then verify the result for every affected consumer before advancing its single baseline.
Record `provider: "shared"` and `providers` on that result; never deploy a second copy
or overwrite it in the next provider's pass. A failed consumer check keeps the shared
output pending/partial for all affected providers. Resolve paths through the manifest.

For the shared Principles guide, resolve `{{provider:skills_root}}` in its rule-file
link with the primary installed provider from the manifest. Render the guide once.
Use the same provider for the rendered base and incoming guide. Merge the incoming
guide against the current project guide to keep local edits. Verify the link points
to the installed `plain-english.json` before advancing the shared baseline.

Resolve rename pairs before writes. Compare both the current old and new paths;
write and verify the destination before removing the old path. Copies retain their
source. Confirm unrequested deletions and preserve repurposed files. Shared templates
can affect several outputs; record a separate result for each local mapping.

For `structure` rows, inspect required categories semantically, not exact heading
names. Preserve all project LLD/HLD/NFR prose. Record any agreed missing-category
scaffolding as a local deployment action, never as portable source content.
Agents already rendered from the `layer` or `infra` template are mapped outputs.
Merge the `Search` line into each one that lacks it, like any template change,
and keep local edits. Fill `LAYER_SEARCH_WARNINGS` or `INFRA_SEARCH_WARNINGS` from the
component's own instruction files under its owned path. Do not ask when that
evidence is clear; remove the placeholder when there is no warning.
Provider instruction files (AGENTS.md, CLAUDE.md and `.github/copilot-instructions.md`)
remain project-maintained: record scoped catalog edits for
new/renamed/retired commands without regenerating the whole file.

When the patch adds the Plain English lint to docs-writer, apply the
[agent table rule](../../canonical/root-instructions/INTERFACE.md#required-categories).
Refresh the installed Claude, Copilot and pi docs-writer rows. Keep Codex's
workspace-write entry. Edit only those rows, preserve existing tool names, and
leave absent root files or rows alone. With the updated package already installed,
use `node <package>/scripts/refresh-docs-writer-row.mjs --dir <project> --provider <provider>`.
Repeat `--provider` for each selected provider, for example `--provider codex --provider pi`.
The docs-writer row refresh is keyed by host. In a shared `AGENTS.md`, pi edits only the
`@docs-writer (pi)` row, so the file is edited once per host row. In a pi-only file, it
edits the plain row.

When pi is installed, leave the `skills` list in `.pi/settings.json` alone. It belongs to
the project.

Freeze the bundle and pending local operation record before writes. For incoming
patches, write/verify the reconciled canonical state first, then deploy its outputs.
For current-source apply, use the verified result reconstructed from the frozen diff/add payload, not changing live templates.
Install/update required companions with the affected components.
Do not automatically run a newly imported recipe in the middle of this operation;
finish with the contract loaded at its start, and use updated instructions next run.

### Graph storage switch (4.5.0)

One bundle moves a project's authored edges from the legacy SQLite graph to
`docs/.og/edges.tsv`. It carries the new `docs/.og/` modules, the `docs/.ogignore`
defaults and the canonical SQLite seed deletion. After it, one package command,
`node <package>/scripts/migrate-edges.mjs --dir .`, moves the edges and removes the
legacy files. These checks come from the project's state. Run them yourself; they
are fixed recipe steps, not commands taken from a manifest.

- **Before writing the bundle**, when `docs/.og/docs-operational-graph.sqlite`
  exists and `docs/.og/edges-migration.json` does not: hash the installed
  `docs/.og/cli.mjs` (SHA-256) and compare it with the bundle's `before_sha256`
  for `canonical/docs/.og/cli.mjs`. When they match, the 4.4 tooling is still installed:
  run `node docs/.og/cli.mjs build --dir .` once, so the legacy graph matches the
  Markdown and holds this branch's edges. If it fails, stop before any write and
  report it. When they differ (a retry after a partial apply), skip the build
  and say so in the report. The new `cli.mjs` refuses graph commands until
  `migrate-edges` runs, and `migrate-edges` prints its own steps to rebuild the legacy
  graph when the nodes do not match.
- **`docs/.ogignore`:** when the project has none, write the bundle's file there.
  When one exists, the project owns it: never replace it. Add only the default
  lines it lacks (`docs/**/index.md`, `docs/**/log.md`) and keep every other line.
  Put them above the project's own lines: the last matching line decides, so a
  default added at the end would undo a `!` line above it.
- **Legacy files:** never delete the project's SQLite or `graph.mmd` from the bundle.
  They differ in every project, so no bundle entry can delete them by hash.
  `migrate-edges` removes them itself, after it has verified and recorded the switch.

### NFR concern docs (4.8.0)

From 4.8.0 every project has grouped, populated NFR concern docs. The twelve
package-only NFR interfaces ship at `package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/<Group>/<Concern>.md`.
They are never deployed. Never copy an interface into the project: each concern doc
states this project's own targets. These are fixed recipe steps, not commands taken
from a manifest. They follow section 3's status rules:

- **When it runs.** Run the step on an unscoped current-source apply, or when the run's
  scope includes the docs. Run it after the bundle's other outputs are verified. Run it
  again on a later apply while the active version still lacks a confirmed concern doc.
- **How it is recorded.** Record each write and each delete as a deployment action with
  `provider: "shared"` and the installed `providers` list.
- **Status.** An unfinished NFR step makes the run `partial`, and a `partial` run never
  runs `record-version`. A skipped step is never marked complete.
- **Declined concerns.** A concern the user declined is recorded in
  `.harness/state/launch/answers.json`. It is not missing, so the step does not ask
  about it again.

When the project has no `docs/Target Architecture (HLD)/README.md`, or the README names
no active version, skip the step and report why. Do not mark it complete.

1. Find the active HLD version from `docs/Target Architecture (HLD)/README.md`. Read
   its `Non-Functional Concerns/` folder, subfolders included.
2. Remove the interface copies that an earlier apply of this release installed at the HLD root
   (`docs/Target Architecture (HLD)/Non-Functional Concerns/`, outside any version).
   Delete a copy only when its hash matches the recorded deployed output; otherwise ask.
   Also withdraw their mappings: drop their registry rows from `.harness/state/registry.md`
   and set their `state/index.json` mappings to known-absence (`null`). Do this even when
   no copy exists on disk. Record the withdrawal in the operation record.
3. Resolve the groups. Well Architected applies to every project. For Web and
   Deployment, use Q11b from `.harness/state/launch/answers.json`. When Q11b is
   missing, ask it now as launch does and record the answer.
4. List the missing concern docs: each confirmed concern with no `<Group>/<Concern>.md`
   in the active version. Match the generic file names, such as
   `Well Architected/Reliability.md`. Q11's vocabulary never changes a file name.
5. Carry targets in from flat NFR docs. A flat doc is a Markdown file directly in
   `Non-Functional Concerns/`, such as `Requirements.md` or a top-level `<Pillar>.md`.
   `index.md`, `log.md` and `00 Overview.md` are not flat docs. A file under any
   subfolder, known or custom, is never flat. Map each target to the concern doc that
   owns it. Keep its ID, wording, numbers and verification. A target that fits no
   concern goes into the closest Well Architected doc; never drop one.
6. For each missing concern doc, show the carried targets and the interface's proposed
   defaults with their sources, as launch D.4 does. Ask the user to confirm or edit the
   defaults. Carried targets are already confirmed; show them, do not re-propose them.
7. Write each concern doc per installed `Documentation/05 NFR Intent.md` and the
   interface's Must answer list, with B+ frontmatter. Never carry interface links into a
   concern doc. Link the installed `05 NFR Intent.md` with a relative path worked out
   from the concern doc's own depth. Write or update the links-only
   `Non-Functional Concerns/index.md` (launch D.6 rule 3). Widen the project's local
   `nfr-pillar` structure row in `.harness/state/registry.md` from `*.md` to nested
   `**/*.md`, so it covers the group subfolders.
8. Retire the flat files only after checking that every target in them appears in a
   concern doc, so nothing is lost. Fix links to them across `docs/`. Fix the root
   instruction file's NFR pointer too, so it names `Non-Functional Concerns/index.md`
   (see the "What: NFRs" rule in `canonical/root-instructions/INTERFACE.md`).
9. Report each written doc, each carried target with its new home, and each retired
   file. Unconfirmed defaults stay in the apply record, never in the docs.

## 3 — Verify and record

Verify every affected INTENT checklist, references, substitutions/conditionals,
retained customizations, rename destinations, and intended deletions. Distinguish
unresolved deployment placeholders from intentional runtime/template syntax in
companion files. Run only checks available and relevant in this project.

Record canonical and permanent before/after hashes and per-file outcomes locally.
Store new canonical/rendered deployment baselines only for successful outputs;
record retained customizations separately. A harvest receipt matching the newly
deployed content can be retired. Advance canonical checkpoints only for verified
canonical writes. Never mark skipped unresolved items as successfully deployed.

Mark the operation `applied` only after all required canonical writes, deployment,
and verification succeed for **every** provider in the resolved scope. A run that
finished one provider and not another is `partial`, with the unfinished provider's
outputs resumable; record the covered providers rather than implying full coverage.
Otherwise retain `partial` or `failed` and resumable per-file results. Purely package-internal changes can complete with zero permanent
outputs when the manifest explicitly marks them canonical-only.

Record the deployed version after an `applied` run, or a verified no-op, that covers
**every** installed provider on the current package: run
`node <package>/scripts/record-version.mjs --root .` (name the real package path). It writes
this package's version to `.harness/state/VERSION`, which the `dev` and `design`
start-up version check reads. Never run it for a bundle-argument, named-scope,
provider-scoped, `partial` or `failed` run, and never edit the launch record's
`version` for it.

Report applied/skipped/unresolved items, manifest path, and verification results.
Apply the manifest's `deployRenames` when a bundle entry maps to one (e.g.
`canonical/docs/.og/gitignore` deploys as `docs/.og/.gitignore`); never leave the
undotted name in the project. When `docs/.og/docs-operational-graph.sqlite` exists and
`docs/.og/edges-migration.json` does not, end the report with: "Graph storage is
switching to edges.tsv. Run `node <package>/scripts/migrate-edges.mjs --dir .` next,
not `reindex-graph`. It moves the edges, then removes the legacy SQLite and
`graph.mmd`. Commit its result, then run `/implementation-harness reindex-graph`."
Name the real path of the installed package. Otherwise, when the bundle changed any
`docs/.og/` file or `docs/.ogignore`, end the report with: "OG changed. Run
`/implementation-harness reindex-graph` next. It checks whether the docs need migrating
and asks before changing them." Apply itself never runs `migrate` or `migrate-edges`.
Suggest a Conventional Commit without staging or committing. An already matching
input is a verified no-op; do not manufacture a new change bundle for it.
