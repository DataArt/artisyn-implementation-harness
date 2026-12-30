# Evolve candidate — Short patch bundle folder names for Windows

## Identity

- Candidate: `20261230T132000Z-windows-short-patch-folder-names`
- Requested outcome: a Windows user can check out a project that has the harness installed, without "Filename too long" errors from the package's patch bundles.
- Scope: rename the one bundle folder whose paths are too long; a short folder name for new bundles (`references/patch/06-patch-state.md`, `07-patch-prepare.md`); a registry note; a unit spec that fails when a package path is longer than 190 characters.
- Non-goals: the other 21 bundle folders keep their names (developer's choice, 2026-12-30). No bundle content, manifest or UUID changes. Applied payloads still ship in the package.
- Source reflection: `.harness/reflections/triaged/20261209T153847Z-windows-long-patch-paths.md`.
- Task tracking: Claude native tasks (`TaskCreate`), task "EVOLVE-20261230 C6".

## Evidence

Measured on 2026-12-30 at `e776df2`, paths counted from `implementation-harness/`:

- The longest path is 214 characters. All paths over 190 sit in one folder: `patch/20261208T013132Z-gh28-nfr-concerns-34eaba9b-a4f1-439e-ad53-afa4dc46535d/` (47 files).
- With that folder renamed to `20261208T013132Z-34eaba9b`, the longest path in the package is 190 (`patch/20261208T171815Z-signoff-choices-commit-rules-…/diffs/canonical/docs/Engineering Guide/Lifecycles/02 Design Lifecycle.md.patch`).
- The four files in the developer's screenshot are 209 to 214 characters. So that project's prefix allowed about 205, and 190 clears it with some room. The project path itself is not known.
- The install adds 15 characters (`.agents/skills/` or `.claude/skills/`). At 190 that leaves 55 characters for the project folder under the 260 limit.
- A bundle is identified by the UUID in its `manifest.json`. The folder name appears only in `patch/REGISTRY.md` and in one archived story report, which is history.
- `docs/Harness/09 Distribution/01 Install.md` (Known limits) says paths reach "about 165 characters". That figure is out of date.
- The same problem was handled once before: on 2026-11-16, 14 old bundles were removed to keep paths short. It is also open tech debt: TD-4 in the archived story DEV-20261115-5DUE, which proposes to stop shipping `patch/` to consumers.

## Action

**Update** the existing owners: the patch state reference owns bundle storage, and the registry owns the folder list. **Create** one unit spec; no existing spec checks path length (searched `apps/implementation-harness-e2e/src` for a path-length check on 2026-12-30).

Decisions taken in triage:

1. New bundles are stored at `package-patch/<UTC timestamp>-<uuid8>/`. `<uuid8>` is the first eight characters of the bundle UUID. The slug is dropped; the registry's Summary column says what the bundle is.
2. Only the `34eaba9b` bundle is renamed now. Old and new names coexist, and the registry's Folder column lists every name.
3. The spec sets the limit at 190, today's longest path after the rename. It also checks that each folder name carries its manifest UUID and that bundles dated 2026-12-30 or later use the short name.

## Explicit rename (not a patch)

The rename is one Git move of 47 files with unchanged content. It is listed here and not saved as 47 patches: rename patches would live under `candidate/` at their destination path, which puts paths of about 236 characters into this repo and recreates the problem for a Windows clone of it.

Adopt runs, before the patch stream:

```sh
git mv "skills/implementation-harness/patch/20261208T013132Z-gh28-nfr-concerns-34eaba9b-a4f1-439e-ad53-afa4dc46535d" \
       "skills/implementation-harness/patch/20261208T013132Z-34eaba9b"
```

Rollback is the reverse `git mv`. The new spec fails until this move is made.

## Acceptance criteria

1. No path inside `skills/implementation-harness/` (without `node_modules`) is longer than 190 characters, counted from `implementation-harness/`.
2. `patch/20261208T013132Z-34eaba9b/manifest.json` exists with id `34eaba9b-a4f1-439e-ad53-afa4dc46535d`, and its 47 files are unchanged.
3. `06-patch-state.md` and `07-patch-prepare.md` name the short folder form, and neither names the old form as the rule for new bundles.
4. `patch/REGISTRY.md` lists the new folder name and records the rename.
5. The new spec passes after the rename and fails before it.
6. The patches apply as one stream to the active tree.

## Validation plan

| #   | Kind       | Input / context                                                              | Expected                                                                                  |
| --- | ---------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | Positive   | The new spec, after the `git mv`                                             | 3 of 3 pass. Draft run in a worktree on 2026-12-30: passed                                |
| 2   | Negative   | The new spec, before the `git mv`                                            | "keeps every package path within 190 characters" fails and lists the files over the limit |
| 3   | Negative   | A new bundle folder named `<timestamp>-<slug>-<uuid>` dated after 2026-12-30 | "uses the short folder name for new bundles" fails                                        |
| 4   | Regression | `yarn nx run implementation-harness-e2e:unit`                                | Passes; no other spec reads the renamed folder by name                                    |
| 5   | Regression | `patch apply` of bundle `34eaba9b` in a sibling project                      | Finds the bundle through the registry and its manifest; payload hashes match              |
| 6   | Structural | `git apply --check`; Prettier on the spec (formatted in the draft)           | Pass                                                                                      |

Not covered here: a real checkout on Windows. It needs a Windows machine.

## File mapping

| Destination                                                                  | Patch                                                                                        | Baseline hash                                                      | Patch hash                                                         | Operation                                                                                |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `apps/implementation-harness-e2e/src/tests/unit/package-path-length.spec.ts` | `candidate/apps/implementation-harness-e2e/src/tests/unit/package-path-length.spec.ts.patch` | `absent`                                                           | `d01a4b7ed8e0f313d458c797b5d40778fd1bf045507f7c9c689039f5e0f18df3` | create                                                                                   |
| `skills/implementation-harness/patch/REGISTRY.md`                            | `candidate/skills/implementation-harness/patch/REGISTRY.md.patch`                            | `962a51dd703736cdddf69e012416ed74be32347a3a01f601616714d828236734` | `062383b9918702ec4922de8e08c3eac901e929d9bf017d92122e3af1d85a1dac` | update                                                                                   |
| `skills/implementation-harness/references/patch/06-patch-state.md`           | `candidate/skills/implementation-harness/references/patch/06-patch-state.md.patch`           | `374ce09ce7b5b91b5462abd266c083a7474b9f1e6219ec665cf819b1bf4fb386` | `9a06881087db1b456db9fdb926bf35ded6a7c6e2f116245d5d91fb2227cca260` | update                                                                                   |
| `skills/implementation-harness/references/patch/07-patch-prepare.md`         | `candidate/skills/implementation-harness/references/patch/07-patch-prepare.md.patch`         | `aa392ffa2b7645a0a2706a644671e5a36254662dbeff1b173eb80f6ca6ce218f` | `e996b0d53c749e6a60bbe54dc141c7ac2fd0bd5ae53a690f865529f5aad14e63` | update                                                                                   |
| `skills/implementation-harness/patch/20261208T013132Z-34eaba9b/` (47 files)  | none, see "Explicit rename"                                                                  | unchanged content                                                  | n/a                                                                | rename from `…/20261208T013132Z-gh28-nfr-concerns-34eaba9b-a4f1-439e-ad53-afa4dc46535d/` |

Apply: first the `git mv` above, then the stream `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`, then the reverse `git mv`. Removals: none. Prerequisites: none.

Adopt also aligns `docs/Harness/09 Distribution/01 Install.md`, Known limits: 190 in place of "about 165", the unit spec that holds it, and `git config core.longpaths true` as the workaround for a deep project folder.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | The source reflection above                                                                                                                                                                                                                                                                                                                                                                                                            |
| Triage   | completed | 2026-12-30: this report and 4 patches; `git apply --check` passed on the active tree; the spec passed in a worktree with the rename in place                                                                                                                                                                                                                                                                                           |
| Validate | completed | `Validation.md`, 2026-12-30: **Pass**. The spec fails before the rename and passes after it; unit suite 534 of 534. No Windows checkout was run; independent review not run                                                                                                                                                                                                                                                            |
| Adopt    | completed | 2026-12-30: baselines and patch hashes matched; `git mv` of the bundle folder (47 files), then the stream; it reverses cleanly. Longest package path is 190. The new spec passes (3 of 3). `docs/Harness/09 Distribution/01 Install.md` Known limits and the E2E LLD overview aligned and indexed. Unit suite 534 of 534; script and graph tests 299 of 299 (recorder tests on canonical and the three installed copies). Uncommitted. |

Current stage: closed. Adopted locally on 2026-12-30 on branch `chore/triage-session`, uncommitted. Next action: the developer reviews the diff; before a pull request, `yarn harness:version` stamps the harness version.

## Unresolved decisions

1. Two more bundles reach 190 and 187 characters. Renaming all 21 remaining folders would bring the longest patch path to about 150. The developer chose to rename one for now.
2. Installed projects already hold the long folder. Does `patch apply` need a step that renames it there, or is the next package update enough?
3. Should applied bundles ship in the package at all? That would remove the longest paths for good, but it changes how a project several versions behind is updated.

## Candidate acceptance record

The developer selected this cluster for triage on 2026-12-30 and chose "Rename only the long one". The developer accepted the validated candidate for adoption on 2026-12-30, in the adoption choice of this session.

## Follow-ups found in Adopt

- `docs/Engineering Guide/09 CI-CD.md` line 136 and `.github/workflows/ci-harness.yml` line 126 say patch bundle paths exceed 260 characters on the Windows runner. With 190 this may no longer hold; the runner path was not measured.
- No permanent doc states the bundle folder format, so the new name is documented only in the patch references and the registry.

## Review after Adopt

An independent read-only review by `@implementation-harness` ran on 2026-12-30, after Adopt. It found no critical or high defect. The fixes below were made after it, so the active files now differ from the validated patches by exactly these changes. Suites after the fixes: unit 534 of 534, graph tests pass, `skill-scripts-test` passes (new Nx target, also a CI step).

- The review notes that renaming an existing bundle folder and editing its registry row by hand goes against the patch rules. The developer chose the rename in Triage (finding 11).
- The 190 limit has no headroom: one existing path is exactly 190. New short-named bundles are about 45 characters shorter (finding 12). Not changed.
