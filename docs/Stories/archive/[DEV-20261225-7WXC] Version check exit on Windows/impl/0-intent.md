---
type: Dev Intent
title: DEV-20261225-7WXC intent — Version check exit on Windows
description: What the fix of the Windows version check crash asks for, who it affects, its edges and its open question
tags: [harness, dev, design, version-check, windows]
generated: { by: process:dev-context, at: 2026-12-25T21:39:20Z }
updated: { by: process:dev-context, at: 2026-12-25T21:39:20Z }
---

# DEV-20261225-7WXC intent — Version check exit on Windows

**Ticket:** DEV-20261225-7WXC (local ID, no GitHub issue) · **Date:** 2026-12-25 · Sources: [2-report.md → Context Sources](2-report.md#context-sources)

## Problem

`dev` and `design` start with a small script that checks for a newer harness release. On Windows, this script crashes after a real request to GitHub. Node.js prints an assertion text and ends with exit code 127 instead of 0.

The crash comes at the start of every run. When the version is current, the crash text is the only output. It looks like a broken harness, and the assistant has to guess what it means.

## What better looks like

- On Windows, the check ends with exit code 0 after a real request to GitHub.
- The two messages, "update available" and "version unknown", are still printed completely. A current version prints nothing.
- The check also ends with exit code 0, and without a long wait, when it cannot reach the server. That covers no network, no answer and an unknown host.

## Who and what is affected

- Developers who use the harness on Windows, on every supported host.
- The `dev` and `design` skills in the harness package, and the installed copies in this repository.
- HLD containers: the harness package is not a container; it belongs to the product layer in `docs/Harness/`. Its tests belong to **Implementation Harness E2E**.

## Out of scope

- The messages, the request, the timeouts and the opt-out of the check.
- Other scripts that may have the same Node.js problem.
- The release pipeline. Publishing stays a separate approval.

## Constraints

- The fix is made in the harness source, on its own branch and not on `main`.
- All copies of the script stay identical. The script uses no new dependency.
- Existing patch bundles are history and stay unchanged.
- A local server does not reproduce the crash. The tests must say what they cannot prove.
- A fix, tests and doc updates already exist on the branch, uncommitted. They were made through `/evolve` before this run. The plan builds on them.

## Open questions

1. **Stalled DNS lookup.** Node.js waits for a running DNS lookup before it exits, before and after the fix. A lookup that hangs can therefore still delay the start. A hard limit needs a second process for the request. Is this part of this story or a later one?
   _Answered:_ a later one. The developer keeps it out of this story; it is recorded as tech debt TD-1 in the report.
