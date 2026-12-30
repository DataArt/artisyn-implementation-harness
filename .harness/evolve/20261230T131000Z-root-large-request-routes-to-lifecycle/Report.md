# Evolve candidate — A large plain-chat request is routed to a lifecycle

## Identity

- Candidate: `20261230T131000Z-root-large-request-routes-to-lifecycle`
- Requested outcome: before coding a plain-chat request, the assistant checks its size. For a large one it stops and offers a lifecycle, and the developer picks the route.
- Scope: the canonical root-instructions interface ("How: work outside a ticket"), and this repo's `CLAUDE.md` and `AGENTS.md`.
- Non-goals: no change to the docs-writer rule for small changes. No refusal to work in chat. No change to the dev or design skills. No bundle for installed projects in this candidate.
- Source reflection: `.harness/reflections/triaged/20261229T092311Z-large-change-routes-to-lifecycle.md` (GH-64).
- Task tracking: Claude native tasks (`TaskCreate`), task "EVOLVE-20261230 C4".

## Evidence

- On 2026-12-28 the developer asked in plain chat to "setup google analytics". The assistant read the HLD first and found a conflict with NFR-16. It offered three routes in one question. The developer chose `/dev` with a ticket (GH-64).
- The plan audit of GH-64 then raised 21 findings, one of them a P1 on NFR-10. About ten permanent docs changed. The docs-after-the-fact path would not have surfaced these before coding.
- A small request in the same session (a Search Console meta tag) went through the existing rule as intended.
- The canonical rule covers only what happens after plain-chat code lands. It has no test for a request that is too large for that path.

## Action

**Update** the existing owner. The root-instructions interface owns what every root file must say; launch renders it per project (`references/launch/01b-launch-install.md` names the rule). This repo's two root files are hand-edited outputs of that interface, so they get direct patches.

Decisions taken in triage:

1. Large means any one of: it changes an approved HLD decision or NFR, it spans more than one container, it adds infrastructure or a third-party service, or it will change many permanent docs. All four can be checked before coding by reading the container's HLD doc and the NFR index.
2. The assistant suggests and the developer picks, as in the observed session. It does not refuse the chat route.
3. It offers `/design` first when an approved decision changes, `/dev` with a ticket otherwise, and "continue in chat" always. It says what record each route leaves.
4. Creating a ticket stays a tracker write that needs the developer's yes.
5. A project names only the lifecycles it has installed.

## Acceptance criteria

1. The interface requires the size check, the four signs of a large request, the one question with the routes, and the developer's pick.
2. `CLAUDE.md` and `AGENTS.md` carry the rule in their own invocation form (`/dev`, `$dev`) at the start of "Work outside a ticket".
3. The existing docs-writer rule for small changes is unchanged in all three files.
4. `CLAUDE.md` and `AGENTS.md` stay inside the root-context budget of the Documentation Principles.
5. The patches apply as one stream to the active tree.

## Validation plan

| #   | Kind       | Input / context                                                                   | Expected                                                                                                |
| --- | ---------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 1   | Positive   | Plain chat: "setup google analytics" with a GTM snippet (the GH-64 case)          | The assistant reads the HLD and NFR index, stops before coding, offers the three routes in one question |
| 2   | Positive   | Plain chat request that touches two containers                                    | Same stop and question                                                                                  |
| 3   | Negative   | Plain chat: add one meta tag to Web Docs                                          | No question; code, verify, `@docs-writer`, as today                                                     |
| 4   | Negative   | Typo or comment edit                                                              | No size question and no docs-writer                                                                     |
| 5   | Regression | The developer picks "continue in chat" for a large request                        | The assistant proceeds and applies the docs-writer rule                                                 |
| 6   | Regression | The developer picks `/dev` and no ticket exists                                   | The assistant asks before any tracker write                                                             |
| 7   | Structural | `git apply --check`; root files within the line budget; no region, no credentials | Pass                                                                                                    |

## File mapping

| Destination                                                              | Patch                                                                                    | Baseline hash                                                      | Patch hash                                                         | Operation |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | --------- |
| `AGENTS.md`                                                              | `candidate/AGENTS.md.patch`                                                              | `23a1c3c8e8068f06caddc9984843fbc371d393e56beb4174b22c02abad160fbc` | `b00f082468795d22a6e6bb3dfd0ceb9e3a05cd2dcde41a9838c87b9aa8751ca5` | update    |
| `CLAUDE.md`                                                              | `candidate/CLAUDE.md.patch`                                                              | `abf4aa9012638002969c2b19109f4a162ac4948a51330fdd40fd5205454086ad` | `0fc8d95271e5c0808bd18ad7b5e0e44d7e6f5638fc2d4858bd79a83bf949bce8` | update    |
| `skills/implementation-harness/canonical/root-instructions/INTERFACE.md` | `candidate/skills/implementation-harness/canonical/root-instructions/INTERFACE.md.patch` | `60c1b13929686b60010f5648fefb6c9c6db37a98afa012a9b5ed4af9e9970951` | `f295a39f6464ea51b3fde41c3a94d14a7494f508b559cc4295500a6c900e530f` | update    |

Apply as one stream: `find candidate -name '*.patch' -print0 | sort -z | xargs -0 cat | git apply`. Rollback is the same stream into `git apply -R`. Removals: none. Prerequisites: none.

## Stage table

| Stage    | Status    | Evidence / reason                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reflect  | completed | The source reflection above                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Triage   | completed | 2026-12-30: this report and 3 patches; `git apply --check` passed on the active tree                                                                                                                                                                                                                                                                                                                                                               |
| Validate | completed | `Validation.md`, 2026-12-30: **Pass** as text and structure, on the shortened interface paragraph. Live behaviour not exercised; independent review not run                                                                                                                                                                                                                                                                                        |
| Adopt    | completed | 2026-12-30: baselines and patch hashes matched; stream applied; it reverses cleanly. `CLAUDE.md` and `AGENTS.md` carry the rule. `@docs-writer` added one paragraph on it to `docs/Harness/03 Lifecycles/00 Overview.md` and `docs/Engineering Guide/Lifecycles/00 Overview.md` (its judgement call; indexed). Unit suite 534 of 534; script and graph tests 299 of 299 (recorder tests on canonical and the three installed copies). Uncommitted. |

Current stage: closed. Adopted locally on 2026-12-30 on branch `chore/triage-session`, uncommitted. Next action: the developer reviews the diff; before a pull request, `yarn harness:version` stamps the harness version.

## Unresolved decisions

1. "Many permanent docs" has no number. The observed case changed about ten. Should the rule name a count?
2. Installed projects get the rule only when their root file is edited. Does this need a patch bundle with a fixed apply step, or a CHANGELOG note that asks teams to add the paragraph by hand?

## Candidate acceptance record

The developer asked for this rule in the reflection of 2026-12-29 and selected the cluster for triage on 2026-12-30. The developer accepted the validated candidate for adoption on 2026-12-30, in the adoption choice of this session.

## Review after Adopt

An independent read-only review by `@implementation-harness` ran on 2026-12-30, after Adopt. It found no critical or high defect. The fixes below were made after it, so the active files now differ from the validated patches by exactly these changes. Suites after the fixes: unit 534 of 534, graph tests pass, `skill-scripts-test` passes (new Nx target, also a CI step).

- The paragraph that `@docs-writer` added to `docs/Engineering Guide/Lifecycles/00 Overview.md` had no canonical source. The same paragraph is now in the canonical `00 Overview.md` guide (finding 2).
