# Independent correctness review in pi

Give the reviewer the full diff and the relevant source and test context. Require
file, line, concrete failure scenario, severity and evidence for each actionable
finding. Keep review separate from fixes. Verify returned results and preserve the
workflow's sign-off gate.

Detect: check that a subagent tool is exposed and that its child is trusted (see
`delegation.md`).

Native: run the independent reviewer as a subagent with the installed role.

Fallback: when no trusted subagent can run, record the review check as `pending`, or
`blocked` when something prevents it, with evidence. Route it to the human gate for
review or an explicit exception. Self-review is never labelled independent: the
author rereading their own work is self-review. Never describe an unavailable pass
as clean.
