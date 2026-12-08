---
status: triaged
triaged: 2026-12-08T17:00:00Z
candidate: .harness/evolve/20261208T170000Z-codex-choice-fallback-notice/
timestamp: 2026-12-08T16:31:56Z
ticket: DEV-20261208-0001
---

# Selectable choices for lifecycle sign-offs

## Observation

During DEV-20261208-0001, the developer expected clickable choices at Dev phase sign-offs, as described in `.agents/skills/dev/runtime/interaction.md`. The assistant asked in chat and initially omitted the explicit choices. It later showed them as a numbered list. The developer asked several times why the choices were missing and which tool needed enabling. The approvals were eventually given in chat.

## Evidence

The IntelliJ session exposed `request_user_input` for optional questions. Required commit sign-offs were outside that permitted use, even though `.codex/config.toml` already had `default_mode_request_user_input = true`. The interaction guide names the tool and provides a chat fallback. The assistant used that fallback without explaining why the session could not show the expected controls.

## Suggested direction

At the first sign-off, check whether the host permits selectable questions for that approval. If chat is required, explain the restriction once and show the exact choices. Keep waiting for an explicit answer. Whether IntelliJ can be configured to render selectable choices for required approvals remains unverified.

## Design follow-up

The developer asked to check the same behavior in the Design flow. `.agents/skills/design/runtime/interaction.md` also specifies `request_user_input` for fixed choices and a chat fallback. During triage, check a required Design sign-off in the same IntelliJ session mode. Verify whether the host renders selectable options or the workflow falls back to chat with the exact choices and a brief explanation. The shared instructions are confirmed from source. Design behavior has yet to be verified in a live run.

## Commit approval consistency

The developer reported that a commit is now allowed when the user selects the approving option in the choice bar. Treat the restriction recorded above as evidence from the original session. Verify the current behavior in both Dev and Design with a concrete commit proposal. An explicit approving selection should authorize the exact branch, commit message and files shown, and the flow should record the decision and proceed. A declined or unanswered prompt should leave the commit pending. If the proposal changes, check that the flow asks for fresh approval. Tool results that contain no selection do not count as approval. This behavior has yet to be verified in either flow.
