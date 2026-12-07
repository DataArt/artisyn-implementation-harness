# Planning in pi

Respect the session's active mode. Approval of a plan and writing it to the
workflow's plan path are separate steps.

Detect: inspect the commands and tools this session exposes. Pi has no built-in plan
mode; an extension may add a plan-mode command or tool.

Native: when a plan-mode command or tool is exposed, use it for the read-only
proposal only. "Execute the plan" or a similar mode prompt is never treated as
approval of a workflow gate.

Fallback: prepare the workflow's reviewable plan in a normal session and persist it
in the report. Preserve its explicit sign-off gates. Bootstrap's authorized
deterministic installation needs no plan mode.
