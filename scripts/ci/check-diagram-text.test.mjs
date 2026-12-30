import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { check, findMissing, isExcluded, SRC_EXCLUDE, REPO_ROOT } from './check-diagram-text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, 'check-diagram-text.mjs');

/** Makes a temp dir that is removed when the test `t` ends. */
const tempDir = (t, prefix) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

const block = (after = '') =>
  ['# Doc', '', '```mermaid', 'flowchart LR', '  A --> B', '```', after].join('\n');

test('a Mermaid block with a text version directly after it passes', () => {
  const md = block('\n::: details Text version\n\nA leads to B.\n\n:::\n');
  assert.deepEqual(findMissing(md), []);
});

test('a Mermaid block without a text version is reported at its opening line', () => {
  assert.deepEqual(findMissing(block('\nSome prose.\n')), [3]);
});

test('a text version that is not the first thing after the block does not count', () => {
  const md = block('\nProse first.\n\n::: details Text version\n\nA leads to B.\n\n:::\n');
  assert.deepEqual(findMissing(md), [3]);
});

test('a block at the end of the file without a text version is reported', () => {
  assert.deepEqual(findMissing(block()), [3]);
});

test('a Mermaid fence inside a longer outer fence is an example, not a diagram', () => {
  const md = ['````markdown', '```mermaid', 'flowchart LR', '```', '````', ''].join('\n');
  assert.deepEqual(findMissing(md), []);
});

test('an indented Mermaid fence (in a list item) is checked too', () => {
  const missing = ['- Item', '', '  ```mermaid', '  flowchart LR', '  ```', '', 'Prose.'].join(
    '\n'
  );
  assert.deepEqual(findMissing(missing), [3]);
  const covered = [
    '- Item',
    '',
    '  ```mermaid',
    '  flowchart LR',
    '  ```',
    '',
    '  ::: details Text version',
    '  A list item diagram.',
    '  :::',
  ].join('\n');
  assert.deepEqual(findMissing(covered), []);
});

test('a top-level Mermaid fence indented 4 spaces is an indented code block, not a diagram', () => {
  const md = ['# Doc', '', '    ```mermaid', '    flowchart LR', '    ```', '', 'Prose.'].join(
    '\n'
  );
  assert.deepEqual(findMissing(md), []);
});

test('a Mermaid fence 4 spaces in under a list item is still checked', () => {
  const md = ['- Item', '', '    ```mermaid', '    flowchart LR', '    ```', '', 'Prose.'].join(
    '\n'
  );
  assert.deepEqual(findMissing(md), [3]);
});

test('a fence too far past the list item content indent is a code block', () => {
  const md = ['- Item', '', '      ```mermaid', '      flowchart LR', '      ```', ''].join('\n');
  assert.deepEqual(findMissing(md), []);
});

test('a text version indented 4 or more past its fence renders as code and fails', () => {
  const md = block('\n    ::: details Text version\n    A leads to B.\n    :::\n');
  assert.deepEqual(findMissing(md), [3]);
});

test('a text version indented up to 3 past its fence passes', () => {
  const md = block('\n   ::: details Text version\n   A leads to B.\n   :::\n');
  assert.deepEqual(findMissing(md), []);
});

test('a text version opened with four colons passes', () => {
  const md = block('\n:::: details Text version\n\nA leads to B.\n\n::::\n');
  assert.deepEqual(findMissing(md), []);
});

test('"```mermaid```" on one line is inline code, not a fence', () => {
  const md = ['Write ```mermaid``` to start a diagram.', '', 'Prose.'].join('\n');
  assert.deepEqual(findMissing(md), []);
});

test('other fenced languages are ignored', () => {
  assert.deepEqual(findMissing('```ts\nconst a = 1;\n```\n'), []);
});

test('paths under srcExclude are skipped', () => {
  assert.equal(isExcluded('Stories/archive/x.md'), true);
  assert.equal(isExcluded('Harness/x.md'), false);
});

test('SRC_EXCLUDE matches srcExclude in the Web Docs VitePress config', () => {
  const config = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web-docs/.vitepress/config.ts'),
    'utf8'
  );
  const match = config.match(/srcExclude:\s*\[([^\]]*)\]/);
  assert.ok(match, 'srcExclude not found in config.ts');
  const fromConfig = [...match[1].matchAll(/'([^']+)'|"([^"]+)"/g)].map((m) => m[1] ?? m[2]);
  assert.deepEqual(fromConfig, SRC_EXCLUDE);
});

test('check() scans a docs tree, skips excluded and dot folders, and reports repo-relative paths', (t) => {
  const root = tempDir(t, 'diagram-text-');
  const docs = path.join(root, 'docs');
  const write = (rel, content) => {
    fs.mkdirSync(path.dirname(path.join(docs, rel)), { recursive: true });
    fs.writeFileSync(path.join(docs, rel), content);
  };
  write('Harness/A.md', block());
  write('Harness/B.md', block('\n::: details Text version\nok\n:::\n'));
  write('Stories/S.md', block());
  write('.og/G.md', block());
  assert.deepEqual(check([docs], { docsRoot: docs, repoRoot: root }), [
    { file: 'docs/Harness/A.md', line: 3 },
  ]);
});

test('check() skips dist and node_modules folders', (t) => {
  const root = tempDir(t, 'diagram-text-dist-');
  const docs = path.join(root, 'docs');
  for (const rel of ['Harness/dist/D.md', 'Harness/node_modules/N.md', 'Harness/A.md']) {
    fs.mkdirSync(path.dirname(path.join(docs, rel)), { recursive: true });
    fs.writeFileSync(path.join(docs, rel), block());
  }
  assert.deepEqual(check([docs], { docsRoot: docs, repoRoot: root }), [
    { file: 'docs/Harness/A.md', line: 3 },
  ]);
});

test('the CLI exits 1 and names the file and line of each finding', (t) => {
  const root = tempDir(t, 'diagram-text-cli-');
  fs.writeFileSync(path.join(root, 'A.md'), block());
  const run = spawnSync(process.execPath, [cli, '--dir', root], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /A\.md:3: Mermaid block has no/);
});
