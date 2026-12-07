# Pi integration setup

Detect: nothing to detect; this procedure always applies.

Native: pi model credentials live only in `~/.pi/agent/auth.json`, written by
`pi auth login <provider>`, or in provider environment variables. Never write them
into the project.

Project MCP declarations live in `.pi/mcp.json` under `mcpServers`. Inspect existing
declarations before adding a server. stdio servers use `command`, `args` and `env`.
HTTP servers use `url` and `headers`, with bearer tokens as
`"Authorization": "Bearer ${VAR}"`. Use `${VAR}` references only. Never write
`auth`, `oauth` secrets or `!command` values.

Pi reads `.pi/settings.json` and `.pi/mcp.json` only after project trust.
Configuration does not grant trust or permissions. Verify actual server and tool
availability before use.

Fallback: not needed. Secrets are never written to project files.
