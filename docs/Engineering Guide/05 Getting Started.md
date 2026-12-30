---
id: 99394f45
type: Guide
title: Getting Started
description: First-time workspace setup and the daily NX commands used to run and check this monorepo
tags: [getting started, nx, yarn, workspace setup, local dev commands, module boundaries]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:59Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:24:22Z }
---

# Getting Started

_First-time setup and daily commands for the ADLC Discovery Tool monorepo._

---

## Workspace layout

```mermaid
flowchart TB
    classDef app fill:#4A90D9,stroke:#2C5F8A,color:#fff
    classDef content fill:#7BC67E,stroke:#4A8C4D,color:#fff
    classDef lib fill:#8E44AD,stroke:#6C3483,color:#fff

    root["@artisyn-harness/root\n(workspace root)"]

    root --> site["web-docs\napps/web-docs"]
    root --> explorer["web-explorer\napps/web-explorer"]
    root --> portal["web-portal\napps/web-portal"]
    root --> consent["site-consent\nlibs/site-consent"]
    root --> docs["docs\ndocs/"]
    root --> harness["artisyn-implementation-harness\nskills/implementation-harness"]

    class site app
    class explorer app
    class portal app
    class consent lib
    class docs content
    class harness content
```

::: details Text version

The workspace root `@artisyn-harness/root` holds six projects:

- `web-docs` in `apps/web-docs` (app)
- `web-explorer` in `apps/web-explorer` (app)
- `web-portal` in `apps/web-portal` (app)
- `site-consent` in `libs/site-consent` (library)
- `docs` in `docs/` (content)
- `artisyn-implementation-harness` in `skills/implementation-harness` (content)

:::

| NX project                       | Path                              | Stack                               | Purpose                                                                     |
| -------------------------------- | --------------------------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| `web-docs`                       | `apps/web-docs`                   | VitePress                           | Documentation site, served under `/docs/`                                   |
| `web-explorer`                   | `apps/web-explorer`               | Next.js 16 static export · React 19 | Promotional site, one pre-rendered page per route, served at the root       |
| `web-portal`                     | `apps/web-portal`                 | Nx composition only                 | No source — assembles `web-explorer` + `web-docs` into one deployable tree  |
| `site-consent`                   | `libs/site-consent`               | TypeScript                          | Consent banner library shared by `web-explorer` and `web-docs`              |
| `docs`                           | `docs/`                           | Markdown                            | Content library (implicit dep of `web-docs`)                                |
| `artisyn-implementation-harness` | `skills/implementation-harness`   | npm workspace                       | The harness skill package — versioned and published by the release pipeline |
| `implementation-harness-e2e`     | `apps/implementation-harness-e2e` | Vitest · TypeScript                 | Test harness for the skill package and release tooling                      |
| `log-hub`                        | `apps/log-hub`                    | tsx scripts                         | Opt-in local session-telemetry tooling (see `07 Log Hub Setup.md`)          |

This repo also runs the harness on itself: its runtime state lives at `.harness/state/` (committed per the rules in `docs/Harness/09 Distribution/01 Install.md`), and the harness package is installed in projects via the channels in `docs/Harness/09 Distribution/`. Releasing the package is automated — see `08 Harness Release Runbook.md`.

---

## Prerequisites

| Tool       | Version | Install           |
| ---------- | ------- | ----------------- |
| Node.js    | `>=24`  | `nvm install 24`  |
| Yarn       | `4.x`   | `corepack enable` |
| GitHub CLI | any     | `brew install gh` |

Authenticate `gh` once installed: `gh auth login`.

---

## First-time setup

```bash
nvm use              # picks up .nvmrc → Node 24
corepack enable      # activates Yarn 4 via packageManager field
yarn install         # installs all workspace deps
```

---

## Run apps

```bash
# Docs site — live reload dev server
yarn nx run web-docs:serve

# Docs site — production build
yarn nx run web-docs:build

# Web Explorer — live reload dev server (next dev, port 3000)
yarn nx run web-explorer:serve

# Web Explorer — production build to apps/web-explorer/out/, with its gates
yarn nx run web-explorer:build

# Composed deploy artifact (both apps, root + /docs/) — what CI actually deploys
yarn nx run web-portal:build
```

---

## Code quality

```bash
yarn format             # format all files with Prettier
yarn format:check       # check formatting without writing
yarn lint               # ESLint across the workspace

yarn nx run web-docs:typecheck       # TypeScript check — docs site
```

ESLint's `@nx/enforce-module-boundaries` rule checks imports by Nx project tag in `libs/`, `apps/web-explorer/` and `apps/web-docs/`:

| Source tag | May import      | Projects                   |
| ---------- | --------------- | -------------------------- |
| `type:lib` | `type:lib` only | `site-consent`             |
| `type:app` | `type:lib` only | `web-explorer`, `web-docs` |

An app never imports another app, and a library never imports an app. `implementation-harness-e2e` is untagged and outside the rule: it imports the skill package source by path. The rule config is in `eslint.config.js`.

---

## Claude Code (AI assistant)

This project uses Claude Code with MCP servers for AWS, GitHub, and Atlassian access. Credentials live in `.claude/settings.local.json`'s `env` block (gitignored, per-developer) — fill them in once, then just launch:

```bash
claude
```

Claude Code loads `.claude/settings.local.json` on session start and resolves `.mcp.json`'s `${VAR}` references from it — no `.env` file or shell `source` step needed.

See `06 MCP Setup.md` for the full credentials guide.

---

## Common NX commands

| Command                                              | What it does                               |
| ---------------------------------------------------- | ------------------------------------------ |
| `yarn nx show projects`                              | List all registered projects               |
| `yarn nx graph`                                      | Open interactive dependency graph          |
| `yarn nx run <project>:<target>`                     | Run a target for one project               |
| `yarn nx run <project>:<target> --configuration=dev` | Run with environment config                |
| `yarn nx affected --target=<target>`                 | Run target on projects affected by changes |
| `yarn nx reset`                                      | Clear the local NX computation cache       |

---

→ See `01 Conventions.md` for commit format and branch naming.
→ See `03 Engineer Role.md` for the AI-assisted dev workflow.
→ See `04 AI Coding Tool Compatibility.md` for slash commands and agent roles.
→ See `06 MCP Setup.md` to connect Claude Code to AWS, GitHub, and Atlassian.
→ See `07 Log Hub Setup.md` for opt-in session telemetry capture.
