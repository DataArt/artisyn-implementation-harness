---
status: triaged
triaged: 2026-12-25T21:28:30Z
candidate: .harness/evolve/20261225T211033Z-version-check-windows-exit/
timestamp: 2026-12-25T20:54:58Z
---

# The version check crashes on Windows after a real request to GitHub

## Observation

`/dev` and `/design` start with `version-check.mjs`. In a consuming project on Windows,
this script ends with a crash of Node.js instead of exit code 0:

```text
Assertion failed: !(handle->flags & UV_HANDLE_CLOSING), file src\win\async.c, line 94
```

The exit code is 127. The developer wants to fix it here, in the harness, and not in
the consuming project.

## Evidence

Measured on 2026-12-25 with harness 4.8.1, Node.js v24.19.0 and Windows 11 Pro:

- The script of the consuming project is the same as
  `skills/implementation-harness/canonical/skills/dev/scripts/version-check.mjs` at
  `c30216f`, line endings aside. The copy in `design/scripts/` is identical.
- With the real GitHub API, every run crashed: 10 of 10, and later 6 of 6.
- With a local HTTP server or an address that cannot be reached, no run crashed. The
  cases were a newer version, status 500, no answer, half an answer, a refused
  connection and an unknown host, with 5 runs each. A test against a local server
  therefore does not find this problem.
- `finish()` in the last lines calls `process.exit(0)` directly after `fetch`. With
  `process.exitCode = 0` instead of it, 10 of 10 runs with the real API ended with 0.

Not confirmed: why only the real address crashes. It is the only case with a completed
HTTPS connection. Other versions of Node.js and Windows were not tried.

## Impact

The message about a newer version is still printed, and the crash comes after it. This was
checked with a project version of 4.0.0. If the version is current, the crash text is the
only output. It looks like a broken harness at the start of each run, and an assistant has
to decide what it means. `SKILL.md` describes only "no output" and two messages.

## Suggested direction

- Only `process.exitCode = 0` is not enough. One run with an unknown host then took
  5.5 seconds instead of 0.8, because the process waited for open work.
- This version of `finish()` had no crash in 6 runs with the real API. Each run took less
  than 1 second, also with a local server (newer version, status 500) and an unknown host:

  ```js
  const finish = (text) => {
    if (text) process.stdout.write(`${text}\n`);
    process.exitCode = 0;
    // Ends the process if a connection or a DNS request is still open.
    setTimeout(() => process.exit(0), 500).unref();
  };
  ```

- The same script is in `canonical/skills/dev/`, `canonical/skills/design/` and the
  copies in `.claude/`, `.agents/` and `.pi/`.
