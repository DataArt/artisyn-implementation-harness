---
status: triaged
candidate: .harness/evolve/20261230T132000Z-windows-short-patch-folder-names/Report.md
timestamp: 2026-12-09T15:38:47Z
---

# Windows users cannot check out long harness patch paths

## Observation

The developer reports that Windows users hit "Filename too long" errors with
the installed harness. A screenshot of a `git clone` on Windows shows four files
that git could not create. The clone itself finished.

## Evidence

- Screenshot shared in chat on 2026-12-09. Git reports `error: unable to create
file ... : Filename too long` for four files under
  `.agents/skills/implementation-harness/patch/20261208T013132Z-gh28-nfr-concerns-34eaba9b-a4f1-439e-ad53-afa4dc46535d/files/canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/`:
  `Deployment/Environment and Secrets.md` and `Well Architected/` `Cost Optimization.md`,
  `Operational Excellence.md` and `Performance Efficiency.md`.
- The project and Windows path in the screenshot are not known.
- Measured in this repo on 2026-12-09: the longest paths in
  `skills/implementation-harness/` are 209–214 characters, counted from
  `implementation-harness/`. All are under that one patch folder
  (from `db43cb6`, GH-59 NFR concerns). 7 files exceed 200 characters. The
  install prefix `.agents/skills/` adds 15 more, so about 229 characters before
  the project path. With a typical project path such as `C:\Users\<name>\projects\<repo>\`,
  that passes the Windows 260-character limit.
- `docs/Harness/09 Distribution/01 Install.md` (Known limits) still says paths
  inside the package reach "about 165 characters". That figure is out of date.
- Patch folder names repeat a timestamp, a slug and a full UUID, then
  `files/canonical/` mirrors the full docs path. The new nested NFR concern docs
  made the mirrored path deeper.

## Impact

Files that fail to check out are missing from the user's working tree. Git then
shows them as deleted, and the matching patch is incomplete there. Unverified
whether any harness skill reads those patch files after install.

## Suggested direction

None given by the developer. Open questions for triage: shorten patch folder
names (drop or shorten the UUID), stop shipping applied patch payloads in the
installed package, add a CI check for a maximum path length, and whether to
document `git config core.longpaths true` as a workaround. Update the Known
limits figure either way.
