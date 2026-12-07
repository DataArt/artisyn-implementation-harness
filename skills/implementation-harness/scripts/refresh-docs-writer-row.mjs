import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { loadManifest } from './provider-adapter.mjs';

const tools = { claude: 'Bash', copilot: 'execute', pi: 'bash' };
// A shared AGENTS.md keys the docs-writer row by host, e.g. `@docs-writer (pi)`.
// Only pi edits a keyed row; Claude and Copilot edit the plain row as before.
const hostKeys = { pi: 'pi' };
const writerRow =
  /^([ \t]*\|[ \t]*`?@?docs-writer`?(?:[ \t]*\(([^)|`\r\n]*)\)`?)?[ \t]*\|[^\r\n|]*\|)([^\r\n|]*)(\|[^\r\n]*)$/;
const tableHeader = /^[ \t]*\|[ \t]*(?:Agent|Role)[ \t]*\|[^|]*\|[ \t]*Tools[ \t]*\|/i;
const fenceMarker = /^ {0,3}(`{3,}|~{3,})(.*)$/;

/** Add `tool` to the row whose host key is `key` (`undefined` means the plain row). */
function addTool(row, tool, key) {
  return row.replace(writerRow, (original, start, host, cell, end) => {
    if (host?.trim().toLowerCase() !== key) return original;
    const current = cell
      .trim()
      .split(',')
      .map((item) => item.replaceAll('`', '').trim());
    if (current.some((item) => item.toLowerCase() === tool.toLowerCase())) return original;
    const value = cell.trimEnd();
    const separator = value.trim() ? ', ' : ' ';
    const suffix = cell.slice(value.length) || ' ';
    return `${start}${value}${separator}${tool}${suffix}${end}`;
  });
}

/** Call `edit` on every Agents-table row outside fenced code; returns the new text. */
function mapCatalogRows(markdown, edit) {
  const lines = markdown.split(/(\r?\n)/);
  let fence;
  let catalog = false;
  for (let index = 0; index < lines.length; index += 2) {
    const line = lines[index];
    const marker = fenceMarker.exec(line);
    if (fence) {
      if (
        marker &&
        marker[1][0] === fence[0] &&
        marker[1].length >= fence.length &&
        !marker[2].trim()
      ) {
        fence = undefined;
      }
      continue;
    }
    if (marker) {
      fence = marker[1];
      catalog = false;
      continue;
    }
    if (tableHeader.test(line)) catalog = true;
    else if (!line.trimStart().startsWith('|')) catalog = false;
    else if (catalog) lines[index] = edit(line);
  }
  return lines.join('');
}

export function refreshDocsWriterRow(markdown, provider) {
  const tool = tools[provider];
  if (!tool) return markdown;
  let keyed = false;
  mapCatalogRows(markdown, (line) => {
    if (writerRow.exec(line)?.[2] !== undefined) keyed = true;
    return line;
  });
  // A file without keyed rows belongs to one host, so pi edits its plain row there.
  const key = keyed ? hostKeys[provider] : undefined;
  return mapCatalogRows(markdown, (line) => addTool(line, tool, key));
}

function run() {
  const { values } = parseArgs({
    options: { dir: { type: 'string' }, provider: { type: 'string', multiple: true } },
  });
  const providers = loadManifest(fileURLToPath(new URL('../', import.meta.url))).providers;
  if (!values.dir || !values.provider?.length || values.provider.some((item) => !providers[item])) {
    throw new Error(
      'Usage: node refresh-docs-writer-row.mjs --dir <project> --provider <provider>'
    );
  }

  for (const provider of new Set(values.provider)) {
    const path = join(values.dir, providers[provider].instructions);
    let before;
    try {
      before = readFileSync(path, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    const after = refreshDocsWriterRow(before, provider);
    if (after !== before) writeFileSync(path, after);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
