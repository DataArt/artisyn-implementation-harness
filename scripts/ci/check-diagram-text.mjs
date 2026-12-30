#!/usr/bin/env node
// check-diagram-text — every Mermaid block in the published docs needs a text version
// (NFR-A2). A text version is a VitePress `::: details Text version` container that starts
// on the first non-blank line after the block's closing fence.
//
// Usage: node scripts/ci/check-diagram-text.mjs [--dir docs] [--dir docs/Harness ...]
// Scans the given folders (default `docs`) for `*.md`, skipping what the Web Docs site does
// not publish (`srcExclude` in apps/web-docs/.vitepress/config.ts), dot-folders and
// node_modules. Prints one line per finding and exits 1 when there is any.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(here, '../..');
export const DOCS_ROOT = path.join(REPO_ROOT, 'docs');

/** Mirrors `srcExclude` in apps/web-docs/.vitepress/config.ts; a unit case keeps them equal. */
export const SRC_EXCLUDE = ['Stories/**'];

export const TEXT_VERSION = /^\s*:::\s*details\s+Text version\b/;

const FENCE_OPEN = /^( {0,3}|\s*)(`{3,}|~{3,})\s*([^`\s]*)?.*$/;

/**
 * Line numbers (1-based) of Mermaid blocks with no text version after them.
 * A Mermaid fence nested inside a longer outer fence is example text, not a diagram.
 */
export function findMissing(markdown) {
  const lines = markdown.split(/\r?\n/);
  const missing = [];
  let i = 0;
  while (i < lines.length) {
    const open = lines[i].match(FENCE_OPEN);
    if (!open) {
      i += 1;
      continue;
    }
    const fence = open[2];
    const info = (open[3] ?? '').toLowerCase();
    const start = i;
    // Find the closing fence: same character, at least as long, nothing else on the line.
    const close = new RegExp(`^\\s*${fence[0] === '`' ? '`' : '~'}{${fence.length},}\\s*$`);
    let j = i + 1;
    while (j < lines.length && !close.test(lines[j])) j += 1;
    if (info === 'mermaid') {
      let k = j + 1;
      while (k < lines.length && lines[k].trim() === '') k += 1;
      if (!(k < lines.length && TEXT_VERSION.test(lines[k]))) missing.push(start + 1);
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
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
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
