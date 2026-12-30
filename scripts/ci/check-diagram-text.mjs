#!/usr/bin/env node
// check-diagram-text — every Mermaid block in the published docs needs a text version
// (NFR-A2). A text version is a VitePress `::: details Text version` container that starts
// on the first non-blank line after the block's closing fence.
//
// Usage: node scripts/ci/check-diagram-text.mjs [--dir docs] [--dir docs/Harness ...]
// Scans the given folders (default `docs`) for `*.md`, skipping what the Web Docs site does
// not publish (`srcExclude` in apps/web-docs/.vitepress/config.ts), dot-folders,
// node_modules and dist. Prints one line per finding and exits 1 when there is any.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(here, '../..');
export const DOCS_ROOT = path.join(REPO_ROOT, 'docs');

/** Mirrors `srcExclude` in apps/web-docs/.vitepress/config.ts; a unit case keeps them equal. */
export const SRC_EXCLUDE = ['Stories/**'];

/** A `details Text version` container: three or more colons (markdown-it-container). */
export const TEXT_VERSION = /^(\s*):{3,}\s*details\s+Text version\b/;

// A fence run, then the rest of the line. A backtick fence's info string cannot hold a
// backtick ("```mermaid```" on one line is inline code); that is checked in fenceAt().
const FENCE_OPEN = /^(\s*)(`{3,}|~{3,})(.*)$/;
// A list item: bullet or ordered marker, 1-4 spaces, then content.
const LIST_ITEM = /^(\s*)([-*+]|\d{1,9}[.)])( {1,4})\S/;

/** Indent width in columns; a tab advances to the next multiple of 4. */
function indentOf(whitespace) {
  let width = 0;
  for (const ch of whitespace) width = ch === '\t' ? width + 4 - (width % 4) : width + 1;
  return width;
}

/**
 * Whether a fence indented `indent` columns at line `i` opens a fence, not an indented
 * code block. Rule: it opens when the indent is 0-3 columns (CommonMark), or when the
 * nearest earlier non-blank line indented less than the fence is a list item and the
 * fence sits at most 3 columns past that item's content indent (a fence in a list item).
 */
function opensFence(lines, i, indent) {
  if (indent <= 3) return true;
  for (let k = i - 1; k >= 0; k -= 1) {
    if (lines[k].trim() === '') continue;
    const lineIndent = indentOf(lines[k].match(/^\s*/)[0]);
    if (lineIndent >= indent) continue;
    const item = lines[k].match(LIST_ITEM);
    if (!item) return false;
    const contentIndent = indentOf(item[1]) + item[2].length + item[3].length;
    return indent <= contentIndent + 3;
  }
  return false;
}

/** The fence opening at line `i`, or null: `{ fence, info, indent }`. */
function fenceAt(lines, i) {
  const open = lines[i].match(FENCE_OPEN);
  if (!open) return null;
  const [, lead, fence, rest] = open;
  if (fence[0] === '`' && rest.includes('`')) return null;
  const indent = indentOf(lead);
  if (!opensFence(lines, i, indent)) return null;
  const info = (rest.trim().split(/\s+/)[0] ?? '').toLowerCase();
  return { fence, info, indent };
}

/**
 * Line numbers (1-based) of Mermaid blocks with no text version after them.
 * A Mermaid fence nested inside a longer outer fence is example text, not a diagram.
 * The text version's `:::` may be indented at most 3 columns past the Mermaid fence;
 * further in, it renders as an indented code block, not a container.
 */
export function findMissing(markdown) {
  const lines = markdown.split(/\r?\n/);
  const missing = [];
  let i = 0;
  while (i < lines.length) {
    const open = fenceAt(lines, i);
    if (!open) {
      i += 1;
      continue;
    }
    const { fence, info } = open;
    const start = i;
    // Find the closing fence: same character, at least as long, nothing else on the line.
    const close = new RegExp(`^\\s*${fence[0] === '`' ? '`' : '~'}{${fence.length},}\\s*$`);
    let j = i + 1;
    while (j < lines.length && !close.test(lines[j])) j += 1;
    if (info === 'mermaid') {
      let k = j + 1;
      while (k < lines.length && lines[k].trim() === '') k += 1;
      const container = k < lines.length ? lines[k].match(TEXT_VERSION) : null;
      if (!(container && indentOf(container[1]) <= open.indent + 3)) missing.push(start + 1);
    }
    i = j + 1;
  }
  return missing;
}

/** True when a docs-relative path (POSIX separators) is excluded from the published site. */
export function isExcluded(relPath, patterns = SRC_EXCLUDE) {
  return patterns.some((pattern) => {
    if (!pattern.endsWith('/**')) throw new Error(`Unsupported srcExclude pattern: ${pattern}`);
    const prefix = pattern.slice(0, -2);
    return relPath.startsWith(prefix);
  });
}

function* markdownFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    // VitePress also ignores `**/node_modules/**` and `**/dist/**`.
    if (entry.isDirectory() && (entry.name === 'node_modules' || entry.name === 'dist')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* markdownFiles(full);
    else if (entry.isFile() && entry.name.endsWith('.md')) yield full;
  }
}

/** Findings for the given folders: `{ file, line }`, file relative to the repo root. */
export function check(dirs = [DOCS_ROOT], { docsRoot = DOCS_ROOT, repoRoot = REPO_ROOT } = {}) {
  const findings = [];
  for (const dir of dirs) {
    for (const file of markdownFiles(dir)) {
      const rel = path.relative(docsRoot, file).split(path.sep).join('/');
      if (!rel.startsWith('..') && isExcluded(rel)) continue;
      for (const line of findMissing(fs.readFileSync(file, 'utf8'))) {
        findings.push({ file: path.relative(repoRoot, file).split(path.sep).join('/'), line });
      }
    }
  }
  return findings;
}

function main(argv) {
  const dirs = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dir') dirs.push(path.resolve(REPO_ROOT, argv[(i += 1)]));
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  const findings = check(dirs.length ? dirs : [DOCS_ROOT]);
  for (const { file, line } of findings) {
    console.error(`${file}:${line}: Mermaid block has no "::: details Text version" after it`);
  }
  if (findings.length) {
    console.error(`check-diagram-text: ${findings.length} Mermaid block(s) without a text version`);
    process.exit(1);
  }
  console.log('check-diagram-text: ok');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main(process.argv.slice(2));
