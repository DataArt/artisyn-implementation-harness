# Questions and approvals

Use an exposed user-interaction tool when appropriate and permitted in the active
mode; otherwise ask in conversation and wait when the answer is required. Present
the concrete proposal. Preserve explicit sign-off gates and prior authorization.
A tool acknowledgement, mode transition, unrelated message or silence is not approval.

## Choices

When a skill offers fixed choices, such as a phase sign-off's **Yes, commit it** and
**No, I'll explain what to change**, ask with `request_user_input`. The host must
allow it (below). Put the summary and the proposal in your message first. The
question carries only the choice, as selectable options. Treat a free-text or "no"
answer as changes requested, and use the text as the explanation. If there is none,
ask what to change.

The project's `.codex/config.toml` enables the tool outside plan mode with
`default_mode_request_user_input = true` under `[features]`. That makes the tool
available, not allowed for every question. In Default mode, Codex's own
instructions allow it only for optional questions and never for permission
requests. They also say to go on by judgment when it returns no answer. They outrank
this file.

In Default mode, ask every required question in conversation. That covers
sign-offs, mid-phase stops, the entry or resume check and the version check. Keep the tool for
optional questions. Use it for a required question only where the host's
instructions allow it. Ask in conversation the same way when the tool is not exposed.

In conversation, list the same choices as a numbered list, word for word, and wait.
The number or the choice's words is the answer. Once per session, say why in
one sentence. Either Codex allows its choice tool only for optional questions, or
the tool is not available in this session.

A required question that closes without a choice has no answer. Do not go on by your own
judgment. Ask again in conversation and wait.
