# Browser verification in pi

Use only an exposed, authorized browser capability. Do not assume a browser tool
exists because of the host name.

Detect: inspect the tools this session exposes. Pi has no built-in browser; a
configured MCP server may add one.

Native: when browser tools are exposed, use them. Check navigation, interaction,
console, network and DOM separately. Preserve the skill's origin scope and explicit
opt-in; integration permissions do not widen it. A screenshot does not prove missing
DOM or network checks.

Fallback: report the affected checks as not verified, record browser verification
as missing, and continue the rest of the review.
