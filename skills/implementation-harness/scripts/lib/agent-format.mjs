/** Read the canonical agent frontmatter format and render it into each
 * provider's native agent file (Claude, Copilot and pi Markdown frontmatter, Codex TOML).
 */
import { AGENT_FRONTMATTER_FIELDS, AGENT_WRITE_TOOLS, SAFE_NAME_RE } from './constants.mjs';

/** Restricted frontmatter reader for the canonical agent format; unknown fields
 * fail rather than silently losing provider-specific behavior. Supports folded
 * (indented-continuation) descriptions.
 */
export function agentFields(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error('Agent requires YAML frontmatter');
  const fields = {};
  let key;
  for (const line of match[1].split('\n')) {
    if (!line.trim()) continue;
    const field = line.match(/^([a-z_]+):\s*(.*)$/);
    if (field) {
      key = field[1];
      if (!AGENT_FRONTMATTER_FIELDS.includes(key))
        throw new Error(`Unsupported agent field: ${key}`);
      if (Object.hasOwn(fields, key)) throw new Error(`Duplicate agent field: ${key}`);
      fields[key] = field[2] === '>' ? '' : field[2];
    } else if (key === 'description' && /^\s/.test(line)) fields.description += ` ${line.trim()}`;
    else if (key !== 'metadata') throw new Error(`Unsupported agent frontmatter: ${line}`);
  }
  if (!fields.name || !fields.description) throw new Error('Agent name and description required');
  return { ...fields, body: match[2].trim() };
}

// JSON.stringify passes the U+2028/U+2029 line/paragraph separators through
// literally, which TOML's basic strings don't allow — escape them the way
// JSON.stringify itself would if it treated them like other control characters.
const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

// A string with line breaks renders as a TOML multi-line basic string, one source
// line per prompt line, so a one-line prompt edit is a one-line diff. TOML drops the
// newline right after the opening quotes. Escape backslashes, control characters
// other than tab and line feed, the line separators above, and any quote that could
// close the string early.
function tomlMultiline(v) {
  const body = [...v]
    .map((c, i, chars) => {
      if (c === '\\') return '\\\\';
      if (c === '"' && (chars[i + 1] === '"' || i === chars.length - 1)) return '\\"';
      if (c === '\n' || c === '\t') return c;
      const code = c.charCodeAt(0);
      if (code < 0x20 || code === 0x7f || c === LINE_SEPARATOR || c === PARAGRAPH_SEPARATOR)
        return `\\u${code.toString(16).padStart(4, '0')}`;
      return c;
    })
    .join('');
  return `"""\n${body}"""`;
}

function tomlValue(v) {
  if (typeof v === 'string' && v.includes('\n')) return tomlMultiline(v);
  if (typeof v === 'string') {
    return JSON.stringify(v)
      .split(LINE_SEPARATOR)
      .join('\\u2028')
      .split(PARAGRAPH_SEPARATOR)
      .join('\\u2029');
  }
  if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return String(v);
  if (Array.isArray(v)) return `[${v.map(tomlValue).join(', ')}]`;
  throw new Error('Unsupported TOML value');
}

/** Render a plain object as TOML, recursing into nested tables under `prefix`. */
export function toml(object, prefix = []) {
  const lines = [];
  if (prefix.length) lines.push(`[${prefix.map((k) => JSON.stringify(k)).join('.')}]`);
  const isTable = (v) => v && typeof v === 'object' && !Array.isArray(v);
  for (const [key, v] of Object.entries(object))
    if (!isTable(v)) lines.push(`${JSON.stringify(key)} = ${tomlValue(v)}`);
  for (const [key, v] of Object.entries(object))
    if (isTable(v)) lines.push('', toml(v, [...prefix, key]));
  return lines.join('\n') + '\n';
}

function renderClaudeAgent(text, fields, name) {
  const metadata = text.match(/^metadata:\s*\n((?:[ \t]+[^\n]*\n)*)/m)?.[1];
  return [
    '---',
    `name: ${name}`,
    `description: ${JSON.stringify(fields.description.trim())}`,
    ...(fields.tools ? [`tools: ${JSON.stringify(fields.tools)}`] : []),
    ...(fields.model ? [`model: ${JSON.stringify(fields.model)}`] : []),
    ...(metadata ? [`metadata:\n${metadata.trimEnd()}`] : []),
    '---',
    '',
    fields.body,
    '',
  ].join('\n');
}

function renderCodexAgent(fields, name) {
  const tools = (fields.tools ?? '').split(',').map((t) => t.trim());
  const writable = tools.some((t) => AGENT_WRITE_TOOLS.includes(t));
  return toml({
    name,
    description: fields.description.trim(),
    sandbox_mode: writable ? 'workspace-write' : 'read-only',
    developer_instructions: `${fields.body}\n\nRole tool scope: ${fields.tools || 'use only tools needed for this role'}. Respect the role's path and mutation limits. These instructions do not create a native per-tool allowlist. External writes require the role's stated authorization.`,
  });
}

/** Render a canonical agent TEMPLATE for `provider`, installed under `name`. */
export function renderAgent(text, provider, name) {
  const fields = agentFields(text);
  if (!SAFE_NAME_RE.test(name)) throw new Error('Invalid installed agent name');
  if (provider === 'claude') return renderClaudeAgent(text, fields, name);
  if (provider === 'codex') return renderCodexAgent(fields, name);
  if (provider === 'copilot') return renderCopilotAgent(text, fields, name);
  if (provider === 'pi') return renderPiAgent(fields, name);
  throw new Error(`Unknown provider: ${provider}`);
}

// Use portable Copilot tool groups rather than individual host tool names.
const COPILOT_TOOLS = {
  Read: 'read',
  Glob: 'search',
  Grep: 'search',
  Write: 'edit',
  Edit: 'edit',
  Bash: 'execute',
  Task: 'agent',
  WebSearch: 'web',
  WebFetch: 'web',
};

function renderCopilotAgent(text, fields, name) {
  if (!fields.tools) throw new Error('Copilot agents require an explicit tool scope');
  const tools = [
    ...new Set(
      fields.tools.split(',').map((raw) => {
        const tool = raw.trim();
        if (Object.hasOwn(COPILOT_TOOLS, tool)) return COPILOT_TOOLS[tool];
        const mcp = tool.match(/^mcp__([a-zA-Z0-9_-]+?)__(\*|[a-zA-Z0-9_-]+)$/);
        if (mcp) return `${mcp[1]}/${mcp[2]}`;
        throw new Error(`Unsupported Copilot agent tool: ${tool}`);
      })
    ),
  ];
  if (['sonnet', 'opus', 'haiku', 'inherit'].includes(fields.model))
    throw new Error(
      'Copilot model must be a native model ID; omit it to inherit the session model'
    );
  if (fields.body.length > 30000) throw new Error('Copilot agent prompt exceeds 30000 characters');
  const metadata = text.match(/^metadata:\s*\n((?:[ \t]+[^\n]*\n)*)/m)?.[1];
  return [
    '---',
    `name: ${name}`,
    `description: ${JSON.stringify(fields.description.trim())}`,
    `tools: ${JSON.stringify(tools)}`,
    'strict-tools-list: true',
    'include-custom-instructions: true',
    ...(fields.model ? [`model: ${JSON.stringify(fields.model)}`] : []),
    ...(metadata ? [`metadata:\n${metadata.trimEnd()}`] : []),
    '---',
    '',
    fields.body,
    '',
  ].join('\n');
}

// Pi's built-in tool names. A canonical tool outside this map is dropped from the
// rendered `tools` line; the launch receipt records it as `dropped_tools` (AD-8).
const PI_TOOLS = {
  Read: 'read',
  Edit: 'edit',
  Write: 'write',
  Glob: 'find',
  Grep: 'grep',
  Bash: 'bash',
};

/** Map a canonical `tools` value to pi tool names in canonical order, and list the
 * canonical tools pi has no name for.
 */
export function piAgentTools(value = '') {
  const tools = [];
  const dropped = [];
  for (const raw of value.split(',')) {
    const tool = raw.trim();
    if (!tool) continue;
    const list = Object.hasOwn(PI_TOOLS, tool) ? tools : dropped;
    const name = Object.hasOwn(PI_TOOLS, tool) ? PI_TOOLS[tool] : tool;
    if (!list.includes(name)) list.push(name);
  }
  return { tools, dropped };
}

/** Pi agents carry name, description and tools only. Pi picks the model itself, so
 * `model` is never written.
 */
function renderPiAgent(fields, name) {
  const { tools } = piAgentTools(fields.tools);
  // An empty tools line would widen the role's scope, not narrow it.
  if (fields.tools && !tools.length)
    throw new Error(`Pi agent ${name} has no tool pi can map; add a built-in tool`);
  return [
    '---',
    `name: ${name}`,
    `description: ${JSON.stringify(fields.description.trim())}`,
    ...(tools.length ? [`tools: ${tools.join(', ')}`] : []),
    '---',
    '',
    fields.body,
    '',
  ].join('\n');
}
