# Questions and approvals

Use an exposed user-interaction tool when appropriate and permitted in the active
mode; otherwise ask in conversation and wait when the answer is required. Present
the concrete proposal. Preserve explicit sign-off gates and prior authorization.
A tool acknowledgement, mode transition, unrelated message or silence is not approval.

## Choices

When a skill offers fixed choices, such as a phase sign-off's **Yes, commit it** and
**No, I'll explain what to change**, ask with `AskUserQuestion`. Put the summary and
the proposal in your message first. The question carries only the choice: one
question, 2 to 4 options, a header of at most 12 characters. The tool adds an
**Other** row for free text. Treat **Other** or a "no" choice as changes requested,
and use the typed text as the explanation. If there is none, ask what to change.

`AskUserQuestion` needs no permission rule, so do not add one to settings. It is not
available in subagents, in `dontAsk` mode, or in non-interactive runs. There, offer
the same choices in conversation and wait.

A question that times out or closes without a choice has no answer. Do not go on
by your own judgment. Ask again in conversation and wait.
