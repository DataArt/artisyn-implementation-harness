---
id: d66437ee
type: Solution Stack
title: 'DESIGN-20261207-0R8A — Stack: Pi Coding Agent Host Support'
description: New and changed technology for pi host support in the implementation-harness package
tags: [implementation-harness, pi, host support, agent skills, solution stack]
generated: { by: process:design-solution, at: 2026-12-07T13:30:00Z }
updated: { by: process:design-solution, at: 2026-12-07T13:30:00Z }
---

# DESIGN-20261207-0R8A — Stack: Pi Coding Agent Host Support

The package adds no new runtime dependency and ships no pi extensions.
Pi is a new host; the package targets its file formats and config. Decisions are in [Architecture](Architecture.md).

| Technology                                              | Role                                                      | Version / constraint                                                |
| ------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------- |
| pi coding agent (`@earendil-works/pi-coding-agent`)     | New supported host                                        | Tested version recorded by the live smoke; design spikes used 1.8.0 |
| Agent Skills format (agentskills.io)                    | Skill format pi loads (`name`, `description` frontmatter) | Pi ignores `allowed-tools`; `name` is 64 characters or fewer        |
| pi project config (`.pi/settings.json`, `.pi/mcp.json`) | Skill exclusion and MCP servers                           | Loaded only after project trust                                     |
| pi context files                                        | `AGENTS.md`, one per folder, loaded before `CLAUDE.md`    | —                                                                   |
