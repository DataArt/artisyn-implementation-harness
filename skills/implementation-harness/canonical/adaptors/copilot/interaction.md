# Questions and approvals in Copilot

Use `ask_user` only when exposed and permitted, otherwise ask in conversation.
Respect a no-question setting; it does not authorize guessing required answers. Present
a concrete proposal and preserve existing sign-off gates and prior authorization.
Silence, a tool acknowledgement, a mode transition or a successful script is not
approval. Do not change permissions, trust folders, or enable autopilot for the user.

## Choices

When a skill offers fixed choices, such as a phase sign-off's **Yes, commit it** and
**No, I'll explain what to change**, ask with `ask_user`. Put the summary and the
proposal in your message first. The question carries only the choice, as selectable
options. Treat a free-text or "no" answer as changes requested, and use the text as
the explanation. If there is none, ask what to change.

`ask_user` is on by default. `--no-ask-user` or `askUser: false` turns it off; then
offer the same choices in conversation and wait. A question that closes without a
choice has no answer. Do not go on by your own judgment. Ask again in conversation
and wait.
