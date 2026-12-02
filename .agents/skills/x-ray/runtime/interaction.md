# Questions and approvals

Use an exposed user-interaction tool when appropriate and permitted in the active
mode; otherwise ask in conversation and wait when the answer is required. Present
the concrete proposal. Preserve explicit sign-off gates and prior authorization.
A tool acknowledgement, mode transition, unrelated message or silence is not approval.

## Choices

When a skill offers fixed choices, such as a phase sign-off's **Yes, commit it** and
**No, I'll explain what to change**, ask with `request_user_input`. Put the summary
and the proposal in your message first. The question carries only the choice, as
selectable options. Treat a free-text or "no" answer as changes requested, and use
the text as the explanation. If there is none, ask what to change.

The project's `.codex/config.toml` enables the tool outside plan mode with
`default_mode_request_user_input = true` under `[features]`. If the tool is not
exposed, offer the same choices in conversation and wait.

A question that closes without a choice has no answer. Do not go on by your own
judgment. Ask again in conversation and wait.
