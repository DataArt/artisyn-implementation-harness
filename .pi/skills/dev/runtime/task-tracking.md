# Progress in pi

The durable workflow report is the authoritative stage tracker. Create one row per
shared work unit and enforce dependency order. Mark the first pending row In
progress before starting it. Mark it Complete only after verifying its evidence.
Update the report at every stage boundary and right after a concrete blocker.

Detect: inspect the tools this session exposes. Pi has no built-in todo tool; an
extension may add one, under any name.

Native: when a todo-style tool is exposed and permitted, mirror the same stages and
evidence there. The report stays authoritative.

Fallback: with no todo tool, the report is the tracker. Update its rows before and
after each stage. Record the selected mechanism once.
