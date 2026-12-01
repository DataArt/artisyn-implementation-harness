import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { loadManifest } from './provider-adapter.mjs';

const tools = { claude: 'Bash', copilot: 'execute' };
const writerRow = /^([ \t]*\|[ \t]*`?@?docs-writer`?[ \t]*\|[^\r\n|]*\|)([^\r\n|]*)(\|[^\r\n]*)$/;
const tableHeader = /^[ \t]*\|[ \t]*(?:Agent|Role)[ \t]*\|[^|]*\|[ \t]*Tools[ \t]*\|/i;
const fenceMarker = /^ {0,3}(`{3,}|~{3,})(.*)$/;

function addTool(row, tool) {
  return row.replace(writerRow, (original, start, cell, end) => {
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

export function refreshDocsWriterRow(markdown, provider) {
  const tool = tools[provider];
  if (!tool) return markdown;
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
    else if (catalog) lines[index] = addTool(line, tool);
  }
  return lines.join('');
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
