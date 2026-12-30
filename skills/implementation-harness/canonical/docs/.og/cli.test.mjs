import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build, index, reindex, query, search, list, unedge } from './cli.mjs';
import * as og from './cli.mjs';
import * as utils from './utils.mjs';
import * as constants from './constants.mjs';
import * as tsv from './tsv.mjs';
import * as graph from './graph.mjs';
import { DocsStore, typeFor } from './docs.mjs';
import {
  EDGES_FILE,
  CACHE_FILE,
  LEGACY_DB_FILE,
  AUTHORITY_FILE,
  EDGE_TYPES,
  SCAN_EDGE_TYPES,
} from './constants.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cliPath = path.join(here, 'cli.mjs');

/** @returns {string} A fresh scratch directory, removed by the caller via cleanup. */
function scratchDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'docs-graph-test-'));
}

/** The exact header line of an empty `edges.tsv`. */
const EDGES_HEADER = 'from_id\tto_id\tedge_type\n';

/** Write `content` to `relPath` under `root`, creating parent directories. */
function writeDoc(root, relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  return full;
}

/** The shipped scope defaults: `canonical/docs/ogignore`, deployed as `docs/.ogignore`. */
const SHIPPED_OGIGNORE = path.join(here, '..', 'ogignore');

/** The non-comment lines of the shipped `ogignore`. */
function shippedIgnoreLines() {
  return fs
    .readFileSync(SHIPPED_OGIGNORE, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

/** Write the shipped defaults to `docs/.ogignore`, as launch and patch apply do. */
function seedIgnoreDefaults(dir) {
  writeDoc(dir, 'docs/.ogignore', fs.readFileSync(SHIPPED_OGIGNORE, 'utf8'));
}

/** Append project lines to `docs/.ogignore`, after any defaults already there. */
function addIgnore(dir, ...lines) {
  const file = path.join(dir, 'docs/.ogignore');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const joined = current && !current.endsWith('\n') ? current + '\n' : current;
  fs.writeFileSync(file, joined + lines.map((line) => line + '\n').join(''));
}

/** Run `fn` against a fresh scratch directory, always removing it afterwards.
 * `seed` writes the header-only `edges.tsv`; `defaults` writes the shipped `.ogignore`. */
async function withDir(fn, { seed = true, defaults = true } = {}) {
  const dir = scratchDir();
  if (seed) writeDoc(dir, EDGES_FILE, EDGES_HEADER);
  if (defaults) seedIgnoreDefaults(dir);
  try {
    return await fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Run the CLI as a child process; `json` is the parsed stdout when it is JSON. */
function runCli(dir, args) {
  const result = spawnSync('node', [cliPath, ...args], { cwd: dir, encoding: 'utf8' });
  let json = null;
  try {
    json = JSON.parse(result.stdout);
  } catch {
    // Not JSON (usage text or empty); callers that need JSON assert on it.
  }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, json };
}

/**
 * The environment for every fixture git call: a fixed identity (a CI runner may
 * have no global one) and fixed author/committer dates so seeded times are predictable.
 */
function gitEnv(date = '2026-01-02T03:04:05+02:00') {
  return {
    ...process.env,
    GIT_AUTHOR_DATE: date,
    GIT_COMMITTER_DATE: date,
    GIT_AUTHOR_NAME: 'Fixture',
    GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
    GIT_COMMITTER_NAME: 'Fixture',
    GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
  };
}

/** Run git in `dir` with the fixture identity and dates; fails the test on a non-zero exit. */
function git(dir, args, date) {
  const result = spawnSync('git', args, { cwd: dir, encoding: 'utf8', env: gitEnv(date) });
  assert.equal(result.status, 0, `git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
}

/** `git init` the scratch dir and commit everything in it. */
function commitAll(dir, message = 'fixture', date) {
  if (!fs.existsSync(path.join(dir, '.git'))) git(dir, ['init', '-q']);
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', message, '--allow-empty'], date);
}

/** Every `.md` file under `dir` (excluding `.git`), as `relPath → content`. */
function snapshotMd(dir) {
  const out = new Map();
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.md'))
        out.set(path.relative(dir, full), fs.readFileSync(full, 'utf8'));
    }
  };
  walk(dir);
  return out;
}

/** Parsed frontmatter data of a file, through the OG parser. */
function fm(file) {
  return utils.parseFrontmatter(fs.readFileSync(file, 'utf8')).data;
}

/** Write `edges.tsv` with the given `[from, to, type]` records, canonical order. */
function writeEdges(dir, records) {
  const edges = records.map(([from_id, to_id, edge_type]) => ({ from_id, to_id, edge_type }));
  writeDoc(dir, EDGES_FILE, tsv.serializeEdges(edges));
}

/** The authored records in `edges.tsv`, as `[from, to, type]` triples. */
function readEdges(dir) {
  const text = fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8');
  return tsv.parseEdges(text).edges.map((e) => [e.from_id, e.to_id, e.edge_type]);
}

/** The project root of the repo this canonical copy lives in, or null in a consumer project. */
function repoRoot() {
  let current = here;
  for (;;) {
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
    const cli = path.join(current, 'docs/.og/cli.mjs');
    if (
      fs.existsSync(cli) &&
      fs.existsSync(path.join(current, 'package.json')) &&
      path.dirname(cli) !== here
    )
      return current;
  }
}

/** A fixture tree exercising the five named graduation edges, plus one
 * HLD/LLD mirror pair (consistent), one mirror gap, and one malformed name. */
function graduationFixture(root) {
  writeDoc(root, 'docs/Target Architecture (HLD)/v1/Containers/Web.md', '# Web\n');
  writeDoc(root, 'docs/System Architecture (LLD)/Web/README.md', '# Web LLD\n');
  writeDoc(root, 'docs/Target Architecture (HLD)/v1/Containers/Auth.md', '# Auth\n');
  // No docs/System Architecture (LLD)/Auth/ — a known mirrors-gap.
  writeDoc(root, 'docs/Target Architecture (HLD)/v1/Containers/-weird name-.md', '# Malformed\n');
  writeDoc(root, 'docs/Stories/[DEV-1] Example/impl/0-intent.md', '# Example intent\n');
  return root;
}

// --- Existing behaviour, on the v1 contract --------------------------------

test('build() writes the JSON cache on an empty tree; a second doc cannot claim an ID already in use', async () => {
  await withDir(async (dir) => {
    await build({ dir });
    assert.ok(fs.existsSync(path.join(dir, CACHE_FILE)));
    assert.equal(fs.existsSync(path.join(dir, LEGACY_DB_FILE)), false);
    const a = writeDoc(dir, 'docs/a.md', '# A\n');
    const b = writeDoc(dir, 'docs/b.md', '# B\n');
    await index({ dir, doc: a, id: 'dup-1' });
    await assert.rejects(() => index({ dir, doc: b, id: 'dup-1' }));
  });
});

test('index() assigns IDs additively, idempotently, and collision-safe', async () => {
  await withDir(async (dir) => {
    const docPath = writeDoc(dir, 'docs/Example.md', '# Example\n\nBody text.\n');
    await build({ dir });
    await index({ dir, doc: docPath });
    const once = fs.readFileSync(docPath, 'utf8');
    assert.match(once, /^---\nid: /);
    await index({ dir, doc: docPath });
    const twice = fs.readFileSync(docPath, 'utf8');
    assert.equal(once, twice, 'idempotent: a second index() must not reassign or touch the doc');
  });
});

test('EDGE_TYPES names exactly the five Documents Flow graduation edges (impl-to-readme retired)', () => {
  assert.deepEqual(
    [...EDGE_TYPES].sort(),
    [
      'impl-to-engineering-guide',
      'impl-to-hld',
      'impl-to-lld',
      'story-to-hld',
      'story-to-product',
    ].sort()
  );
});

test('index() writes an authored (derived=0) graduation edge', async () => {
  await withDir(async (dir) => {
    const story = writeDoc(dir, 'docs/Stories/[DEV-1] Example/impl/0-intent.md', '# Intent\n');
    const hld = writeDoc(dir, 'docs/Target Architecture (HLD)/v1/Containers/Web.md', '# Web\n');
    await build({ dir });
    await index({ dir, doc: story });
    await index({ dir, doc: hld });
    await index({ dir, doc: story, edge: 'story-to-hld', to: hld });
    const edges = await query({ dir, relatedTo: story, edge: 'story-to-hld' });
    assert.equal(edges.length, 1);
    assert.equal(edges[0].derived, 0);
  });
});

test('index() rejects an edge type outside the named types, including the retired impl-to-readme', async () => {
  await withDir(async (dir) => {
    const story = writeDoc(dir, 'docs/Stories/[DEV-1] Example/impl/0-intent.md', '# Intent\n');
    const other = writeDoc(dir, 'docs/Other.md', '# Other\n');
    await build({ dir });
    await index({ dir, doc: story });
    await index({ dir, doc: other });
    await assert.rejects(() => index({ dir, doc: story, edge: 'not-a-real-edge', to: other }));
    await assert.rejects(
      () => index({ dir, doc: story, edge: 'impl-to-readme', to: other }),
      /Unknown edge type/
    );
  });
});

test('index() accepts the "references" scan-edge type, written derived=0, outside the graduation types', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '# A\n\nSee [B](./B.md).\n');
    const b = writeDoc(dir, 'docs/B.md', '# B\n');
    await build({ dir });
    await index({ dir, doc: a });
    await index({ dir, doc: b });
    await index({ dir, doc: a, edge: SCAN_EDGE_TYPES[0], to: b });
    const edges = await query({ dir, relatedTo: a, edge: SCAN_EDGE_TYPES[0] });
    assert.equal(edges.length, 1);
    assert.equal(edges[0].derived, 0);
    assert.ok(!EDGE_TYPES.includes(SCAN_EDGE_TYPES[0]), 'sanity: not a graduation type');
  });
});

test('unedge() retracts a specific edge — the review/stale-edge-cleanup path', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '# A\n');
    const b = writeDoc(dir, 'docs/B.md', '# B\n');
    await build({ dir });
    await index({ dir, doc: a });
    await index({ dir, doc: b });
    await index({ dir, doc: a, edge: SCAN_EDGE_TYPES[0], to: b });
    assert.equal((await query({ dir, relatedTo: a, edge: SCAN_EDGE_TYPES[0] })).length, 1);
    await unedge({ dir, doc: a, edge: SCAN_EDGE_TYPES[0], to: b });
    assert.equal((await query({ dir, relatedTo: a, edge: SCAN_EDGE_TYPES[0] })).length, 0);
    // Retracting an already-gone edge is a no-op, not an error.
    await unedge({ dir, doc: a, edge: SCAN_EDGE_TYPES[0], to: b });
  });
});

test('unedge() rejects an unindexed --doc or --to', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '# A\n');
    await build({ dir }); // indexes A.md; B.md doesn't exist yet, so it stays unindexed
    const b = writeDoc(dir, 'docs/B.md', '# B\n');
    await assert.rejects(() => unedge({ dir, doc: a, edge: SCAN_EDGE_TYPES[0], to: b }));
  });
});

test('reindex() computes mirrors-consistent and mirrors-gap, and skips a malformed name without aborting', async () => {
  await withDir(async (dir) => {
    graduationFixture(dir);
    await build({ dir });
    const result = await reindex({ dir });
    assert.ok(result.skipped?.some((s) => /weird name/.test(s.path)));
    const webEdges = await query({
      dir,
      relatedTo: 'docs/Target Architecture (HLD)/v1/Containers/Web.md',
      edge: 'mirrors-consistent',
    });
    assert.ok(webEdges.length >= 1, 'Web HLD/LLD pair should mirror consistently');
    const authEdges = await query({
      dir,
      relatedTo: 'docs/Target Architecture (HLD)/v1/Containers/Auth.md',
      edge: 'mirrors-gap',
    });
    assert.ok(authEdges.length >= 1, 'Auth has no LLD folder — a known mirrors-gap');
  });
});

test('reindex() computes keyword-match edges from the stored tags column alone — no content read', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\ntags: [marine, tusked]\n---\n\n# A\n');
    const b = writeDoc(dir, 'docs/B.md', '---\ntags: [Marine, finned]\n---\n\n# B\n');
    const c = writeDoc(dir, 'docs/C.md', '---\ntags: [desert]\n---\n\n# C\n');
    await build({ dir });
    await index({ dir, doc: a });
    await index({ dir, doc: b });
    await index({ dir, doc: c });
    await reindex({ dir });
    const abEdges = await query({ dir, relatedTo: a, edge: 'keyword-match' });
    assert.equal(abEdges.length, 1, 'A and B share "marine" (case-insensitive)');
    assert.equal(abEdges[0].derived, 1);
    assert.ok(
      !(await query({ dir, relatedTo: c })).some((e) => e.edge_type === 'keyword-match'),
      'C shares no tags with anything'
    );
  });
});

test('reindex() clears stale keyword-match edges when tags no longer overlap', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\ntags: [marine]\n---\n\n# A\n');
    const b = writeDoc(dir, 'docs/B.md', '---\ntags: [marine]\n---\n\n# B\n');
    await build({ dir });
    await index({ dir, doc: a });
    await index({ dir, doc: b });
    await reindex({ dir });
    assert.equal((await query({ dir, relatedTo: a, edge: 'keyword-match' })).length, 1);
    fs.writeFileSync(a, fs.readFileSync(a, 'utf8').replace('marine', 'desert'));
    await reindex({ dir });
    assert.equal(
      (await query({ dir, relatedTo: a, edge: 'keyword-match' })).length,
      0,
      'stale match should be cleared once tags diverge'
    );
  });
});

test('reindex() never indexes a path listed in docs/.ogignore, and prunes it if it was indexed before', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Guide/01 Mine.md', '# Mine\n');
    const foreign = writeDoc(dir, 'docs/agents/tracker.md', '# Foreign\n');
    writeDoc(dir, 'docs/vendor/README.md', '# Vendor\n');
    await build({ dir });
    assert.equal((await search({ dir, term: 'Foreign' })).length, 1, 'sanity: indexed before');
    addIgnore(dir, '# owned by other tooling', 'docs/agents/tracker.md', 'docs/vendor/');
    const result = await reindex({ dir });
    assert.equal(result.pruned.length, 2, 'both ignored docs leave the graph');
    assert.deepEqual(await search({ dir, term: 'Foreign' }), []);
    assert.deepEqual(await search({ dir, term: 'Vendor' }), []);
    assert.equal((await search({ dir, term: 'Mine' })).length, 1);
    const before = fs.readFileSync(foreign, 'utf8');
    await build({ dir });
    assert.equal(fs.readFileSync(foreign, 'utf8'), before, 'an ignored file is never rewritten');
  });
});

test('reindex() prunes a doc row (and its edges) once the file is deleted', async () => {
  await withDir(async (dir) => {
    const story = writeDoc(dir, 'docs/Stories/[DEV-1] Example/impl/0-intent.md', '# Intent\n');
    const hld = writeDoc(dir, 'docs/Target Architecture (HLD)/v1/Containers/Web.md', '# Web\n');
    await build({ dir });
    await index({ dir, doc: story });
    await index({ dir, doc: hld });
    await index({ dir, doc: story, edge: 'story-to-hld', to: hld });
    assert.ok((await query({ dir, relatedTo: story })).length >= 1, 'sanity: edge written');
    fs.rmSync(story);
    const result = await reindex({ dir });
    assert.equal(result.pruned.length, 1);
    const afterQuery = await query({
      dir,
      relatedTo: 'docs/Stories/[DEV-1] Example/impl/0-intent.md',
    });
    assert.deepEqual(afterQuery, [], 'pruned doc should have no remaining edges');
    const hits = await search({ dir, term: 'Intent' });
    assert.ok(!hits.some((h) => h.path.endsWith('0-intent.md')), 'pruned doc not searchable');
  });
});

test("reindex() updates a moved doc's path in place, preserving its id and edges", async () => {
  await withDir(async (dir) => {
    const story = writeDoc(dir, 'docs/Stories/[DEV-1] Example/impl/0-intent.md', '# Intent\n');
    const hld = writeDoc(dir, 'docs/Target Architecture (HLD)/v1/Containers/Web.md', '# Web\n');
    await build({ dir });
    const { id: storyId } = await index({ dir, doc: story });
    await index({ dir, doc: hld });
    await index({ dir, doc: story, edge: 'story-to-hld', to: hld });
    const edgesBefore = await query({ dir, relatedTo: story });
    assert.ok(edgesBefore.length >= 1, 'sanity: the edge was written before the move');
    const newPath = path.join(dir, 'docs/Stories/archive/[DEV-1] Example/impl/0-intent.md');
    fs.mkdirSync(path.dirname(newPath), { recursive: true });
    fs.renameSync(story, newPath);
    const result = await reindex({ dir });
    assert.deepEqual(result.pruned, [], 'a move is not a deletion; nothing should be pruned');
    const moved = (await search({ dir, term: 'Intent' })).find((h) => h.id === storyId);
    assert.ok(moved, 'moved doc should still be findable by its original id');
    assert.equal(moved.path, 'docs/Stories/archive/[DEV-1] Example/impl/0-intent.md');
    assert.equal((await query({ dir, relatedTo: newPath })).length, edgesBefore.length);
  });
});

test('build() writes no graph.mmd and no SQLite file', async () => {
  await withDir(async (dir) => {
    graduationFixture(dir);
    await build({ dir });
    assert.equal(fs.existsSync(path.join(dir, 'docs/.og/graph.mmd')), false);
    const files = fs.readdirSync(path.join(dir, 'docs/.og'));
    assert.deepEqual(
      files.filter((f) => f.endsWith('.sqlite')),
      []
    );
  });
});

test('frontmatter description:/tags: map to docs.description/docs.tags, surfaced by search()', async () => {
  await withDir(async (dir) => {
    const doc = writeDoc(
      dir,
      'docs/Described.md',
      '---\ndescription: a doc about narwhals\ntags: [marine, tusked]\n---\n\n# Described\n'
    );
    await build({ dir });
    await index({ dir, doc });
    assert.ok(
      (await search({ dir, term: 'narwhals' })).some((h) => h.path.endsWith('Described.md'))
    );
    assert.ok((await search({ dir, term: 'tusked' })).length >= 1);
    const row = (await list({ dir })).find((r) => r.path === 'docs/Described.md');
    assert.equal(row.description, 'a doc about narwhals');
  });
});

test('list({missing}) finds docs lacking description/tags — a pure query, never writes', async () => {
  await withDir(async (dir) => {
    const bare = writeDoc(dir, 'docs/Bare.md', '# Bare\n');
    const described = writeDoc(
      dir,
      'docs/Described.md',
      '---\ndescription: has one\ntags: [a]\n---\n\n# Described\n'
    );
    await build({ dir });
    await index({ dir, doc: bare });
    await index({ dir, doc: described });
    const missingBoth = await list({ dir, missing: 'description,tags' });
    assert.ok(missingBoth.some((row) => row.path.endsWith('Bare.md')));
    assert.ok(!missingBoth.some((row) => row.path.endsWith('Described.md')));
    const before = fs.readFileSync(bare, 'utf8');
    await list({ dir, missing: 'description' });
    assert.equal(fs.readFileSync(bare, 'utf8'), before, 'list() must never write to a doc');
  });
});

test('list() rejects an unknown --missing field, including the retired purpose/keywords', async () => {
  await withDir(async (dir) => {
    await build({ dir });
    await assert.rejects(() => list({ dir, missing: 'purpose' }));
    await assert.rejects(() => list({ dir, missing: 'keywords' }));
    await assert.rejects(() => list({ dir, missing: 'nonsense' }));
  });
});

test('list() with no --missing returns every indexed doc', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '# A\n');
    const b = writeDoc(dir, 'docs/B.md', '---\ndescription: has one\ntags: [x]\n---\n\n# B\n');
    await build({ dir });
    await index({ dir, doc: a });
    await index({ dir, doc: b });
    const all = await list({ dir });
    assert.equal(all.length, 2);
  });
});

test('search() finds a doc by term', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Findable.md', '# Findable\n\nUnique keyword: xylophone.\n');
    await build({ dir });
    await index({ dir, doc: path.join(dir, 'docs/Findable.md') });
    assert.ok(
      (await search({ dir, term: 'xylophone' })).some((h) => h.path.endsWith('Findable.md'))
    );
  });
});

for (const [name, args] of [
  ['build', ['build', '--dir', '.']],
  ['index', ['index', '--dir', '.', '--doc', 'docs/x.md']],
  ['reindex', ['reindex', '--dir', '.']],
  ['query', ['query', '--dir', '.', '--related-to', 'x']],
  ['search', ['search', '--dir', '.', '--term', 'x']],
  ['list', ['list', '--dir', '.', '--missing', 'description,tags']],
  [
    'unedge',
    ['unedge', '--dir', '.', '--doc', 'docs/x.md', '--edge', 'references', '--to', 'docs/y.md'],
  ],
  ['check', ['check', '--dir', '.']],
  ['migrate', ['migrate', '--dir', '.', '--check']],
  ['migrate --dry-run --allow-dirty', ['migrate', '--dir', '.', '--dry-run', '--allow-dirty']],
  ['resolve-edges', ['resolve-edges', '--dir', '.']],
]) {
  test(`CLI subcommand "${name}" parses its flags and dispatches`, () => {
    const dir = scratchDir();
    try {
      const result = spawnSync('node', [cliPath, ...args], { cwd: dir, encoding: 'utf8' });
      assert.doesNotMatch(result.stderr ?? '', /unknown option|ERR_PARSE_ARGS|Unknown command/i);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
}

test('CLI entry prints usage for --help or an unknown subcommand', () => {
  const help = spawnSync('node', [cliPath, '--help'], { encoding: 'utf8' });
  assert.match(help.stdout + help.stderr, /usage/i);
  assert.match(help.stdout, /migrate/);
  assert.match(help.stdout, /check/);
  const unknown = spawnSync('node', [cliPath, 'not-a-command'], { encoding: 'utf8' });
  assert.notEqual(unknown.status, 0);
});

// --- AC-1 · Scope guard ------------------------------------------------------

const OUT_OF_SCOPE = [
  ['apps/x/README.md', 'outside-docs'],
  ['docs/.og/x.md', 'og-internal'],
  ['docs/Engineering Guide/index.md', 'ogignore'],
  ['docs/Engineering Guide/a/log.md', 'ogignore'],
  ['docs/misc/index.md', 'ogignore'],
  ['docs/Harness/index.md', 'ogignore'],
  ['docs/index.md', 'ogignore'],
  ['docs/vendor/a.md', 'ogignore'],
];

test('inScope() applies its rules in order; index.md and log.md leave scope only through .ogignore', () => {
  const ignore = [...shippedIgnoreLines(), 'docs/vendor'];
  for (const [relPath, rule] of OUT_OF_SCOPE) {
    const result = utils.inScope(relPath, ignore);
    assert.equal(result.ok, false, relPath);
    assert.equal(result.rule, rule, relPath);
    assert.match(result.message, new RegExp(`^Out of scope \\[${rule}\\]: `));
  }
  assert.deepEqual(utils.inScope('docs/Harness/07 Operational Graph/01 Ops Model.md', ignore), {
    ok: true,
  });
  assert.equal(utils.inScope('../x.md', []).rule, 'outside-docs');
  // No built-in reserved names: without an ignore list every index.md and log.md is in scope.
  for (const relPath of ['docs/index.md', 'docs/Harness/index.md', 'docs/a/log.md'])
    assert.deepEqual(utils.inScope(relPath, []), { ok: true }, relPath);
  assert.equal(utils.DOCS_HOME, undefined, 'no docs/index.md scope exception');
  // Globs match the exact name, case-sensitively, like prefix lines.
  assert.deepEqual(utils.inScope('docs/a/Index.md', ignore), { ok: true });
  assert.deepEqual(utils.inScope('docs/a/myindex.md', ignore), { ok: true });
});

test('inScope() lets a `!` line put a doc back in scope; the last matching line decides', async () => {
  await withDir(async (dir) => {
    // A project keeps two story artifacts and drops the other story files.
    addIgnore(
      dir,
      'docs/Stories/',
      '!docs/Stories/**/impl/2-report.md',
      '! .\\docs\\Stories\\**\\solution\\Architecture.md',
      '!'
    );
    const ignore = utils.readIgnoreList(path.join(dir, 'docs'));
    assert.deepEqual(ignore.slice(-3), [
      'docs/Stories',
      '!docs/Stories/**/impl/2-report.md',
      '!docs/Stories/**/solution/Architecture.md',
    ]);
    for (const relPath of [
      'docs/Stories/[GH-1] A/impl/0-intent.md',
      'docs/Stories/[GH-1] A/impl/1-plan.md',
      'docs/Stories/archive/[GH-1] A/design/00 Frame.md',
      'docs/Stories/design/approved/[D-1] B/solution/Stack.md',
      'docs/Stories/[GH-1] A/index.md',
    ])
      assert.equal(utils.inScope(relPath, ignore).rule, 'ogignore', relPath);
    for (const relPath of [
      'docs/Stories/[GH-1] A/impl/2-report.md',
      'docs/Stories/archive/[GH-1] A/impl/2-report.md',
      'docs/Stories/design/approved/[D-1] B/solution/Architecture.md',
    ])
      assert.deepEqual(utils.inScope(relPath, ignore), { ok: true }, relPath);
    // Order matters: a `!` line before the rule it would narrow has no effect.
    assert.equal(utils.inScope('docs/a/keep.md', ['!docs/a/keep.md', 'docs/a']).rule, 'ogignore');
    assert.deepEqual(utils.inScope('docs/a/keep.md', ['docs/a', '!docs/a/keep.md']), { ok: true });
  });
});

test('reindex() prunes story working files and keeps the docs a `!` line puts back', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Stories/[GH-1] A/impl/1-plan.md', '# Planwork\n');
    writeDoc(dir, 'docs/Stories/[GH-1] A/impl/2-report.md', '# Reportwork\n');
    await build({ dir });
    assert.equal((await search({ dir, term: 'Planwork' })).length, 1, 'sanity: indexed before');
    addIgnore(dir, 'docs/Stories/', '!docs/Stories/**/impl/2-report.md');
    const result = await reindex({ dir });
    assert.equal(result.pruned.length, 1, 'only the plan leaves the graph');
    assert.deepEqual(await search({ dir, term: 'Planwork' }), []);
    assert.equal((await search({ dir, term: 'Reportwork' })).length, 1);
  });
});

test('inScope() reads .ogignore lines with * as globs and lines without * as prefixes', () => {
  const ignore = ['docs/**/drafts/*.md', 'docs/*/notes.md', 'docs/vendor', 'docs/old/a.md'];
  const cases = [
    ['docs/drafts/x.md', false],
    ['docs/G/drafts/x.md', false],
    ['docs/G/H/drafts/x.md', false],
    ['docs/G/drafts/sub/x.md', true],
    ['docs/G/drafts/x.txt.md', false],
    ['docs/G/notes.md', false],
    ['docs/notes.md', true],
    ['docs/G/H/notes.md', true],
    ['docs/vendor/a/b.md', false],
    ['docs/vendor.md', true],
    ['docs/vendorx/a.md', true],
    ['docs/old/a.md', false],
    ['docs/old/a.md.bak/x.md', true],
  ];
  for (const [relPath, ok] of cases) assert.equal(utils.inScope(relPath, ignore).ok, ok, relPath);
  assert.match(
    utils.inScope('docs/G/drafts/x.md', ignore).message,
    /matches \.ogignore pattern docs\/\*\*\/drafts\/\*\.md$/
  );
  assert.match(
    utils.inScope('docs/vendor/a/b.md', ignore).message,
    /matches \.ogignore prefix docs\/vendor$/
  );
});

test('readIgnoreList keeps glob lines and normalizes prefix lines', async () => {
  await withDir(
    async (dir) => {
      writeDoc(
        dir,
        'docs/.ogignore',
        '# comment\r\n./docs/vendor/\r\n  docs/**/index.md  \n\ndocs\\win\\x.md\n'
      );
      assert.deepEqual(utils.readIgnoreList(path.join(dir, 'docs')), [
        'docs/vendor',
        'docs/**/index.md',
        'docs/win/x.md',
      ]);
    },
    { defaults: false }
  );
});

test('the shipped ogignore holds exactly the two defaults and deploys as docs/.ogignore', () => {
  assert.deepEqual(shippedIgnoreLines(), ['docs/**/index.md', 'docs/**/log.md']);
  assert.match(fs.readFileSync(SHIPPED_OGIGNORE, 'utf8'), /^# /, 'a short comment header');
  const manifest = JSON.parse(
    fs.readFileSync(path.join(here, '..', '..', 'manifest.json'), 'utf8')
  );
  assert.equal(manifest.deployRenames['docs/ogignore'], 'docs/.ogignore');
});

test('index --doc rejects every out-of-scope path, names the rule and leaves the file unchanged', async () => {
  await withDir(async (dir) => {
    addIgnore(dir, 'docs/vendor/');
    await build({ dir });
    for (const [relPath, rule] of OUT_OF_SCOPE) {
      const file = writeDoc(dir, relPath, '# Guarded\n');
      await assert.rejects(
        () => index({ dir, doc: file }),
        new RegExp(`Out of scope \\[${rule}\\]`)
      );
      assert.equal(fs.readFileSync(file, 'utf8'), '# Guarded\n', `${relPath} must not be written`);
    }
    const cli = runCli(dir, ['index', '--dir', '.', '--doc', 'docs/Engineering Guide/index.md']);
    assert.equal(cli.status, 1);
    assert.match(
      cli.stderr,
      /Out of scope \[ogignore\]: docs\/Engineering Guide\/index\.md matches \.ogignore pattern docs\/\*\*\/index\.md/
    );
  });
});

test('without the shipped defaults an index.md or log.md is an ordinary doc, docs/index.md included', async () => {
  await withDir(
    async (dir) => {
      const home = writeDoc(dir, 'docs/index.md', '# Home\n');
      const section = writeDoc(dir, 'docs/Guide/index.md', '# Guide\n');
      const log = writeDoc(dir, 'docs/Guide/log.md', '# Log\n');
      const result = await reindex({ dir });
      assert.deepEqual(result.scopeViolations, []);
      const paths = (await list({ dir })).map((row) => row.path).sort();
      assert.deepEqual(paths, ['docs/Guide/index.md', 'docs/Guide/log.md', 'docs/index.md']);
      for (const file of [home, section, log]) assert.ok(fm(file).id, file);
      const other = writeDoc(dir, 'docs/Other/index.md', '# Other\n');
      const { id } = await index({ dir, doc: other });
      assert.equal(fm(other).id, id);
    },
    { defaults: false }
  );
});

test('with the shipped defaults no index.md or log.md is indexed, stamped or a node', async () => {
  await withDir(async (dir) => {
    addIgnore(dir, 'docs/vendor/');
    const plain = [
      ...OUT_OF_SCOPE.filter(
        ([relPath]) => relPath.startsWith('docs/') && !relPath.startsWith('docs/.og/')
      ),
      ['docs/Guide/a/b/index.md'],
      ['docs/Guide/a/b/log.md'],
    ].map(([relPath]) => relPath);
    for (const relPath of plain) writeDoc(dir, relPath, '# Plain\n');
    writeDoc(dir, 'docs/Engineering Guide/01 Valid.md', '# Valid\n');
    const result = await reindex({ dir });
    assert.deepEqual(result.scopeViolations, []);
    const paths = (await list({ dir })).map((row) => row.path).sort();
    assert.deepEqual(paths, ['docs/Engineering Guide/01 Valid.md']);
    assert.deepEqual(
      graph.calculateGraph(dir).docs.map((doc) => doc.path),
      ['docs/Engineering Guide/01 Valid.md']
    );
    for (const relPath of plain)
      assert.equal(fs.readFileSync(path.join(dir, relPath), 'utf8'), '# Plain\n', relPath);
  });
});

test('glob and prefix lines exclude docs from index, reindex, the graph and check', async () => {
  await withDir(async (dir) => {
    addIgnore(dir, 'docs/vendor/', 'docs/**/drafts/*.md');
    writeDoc(
      dir,
      'docs/Guide/index.md',
      '# Guide\n\n- [A](01%20A.md) - First\n- [Gone](03%20Gone.md)\n'
    );
    writeDoc(
      dir,
      'docs/Guide/01 A.md',
      '---\ntype: Guide\ndescription: A\ntags: [a]\n---\n\n# A\n'
    );
    writeDoc(
      dir,
      'docs/Guide/02 B.md',
      '---\ntype: Guide\ndescription: B\ntags: [b]\n---\n\n# B\n'
    );
    const draft = writeDoc(dir, 'docs/Guide/drafts/wip.md', '# WIP\n');
    const deep = writeDoc(dir, 'docs/Guide/x/drafts/deep.md', '---\nid: deep0001\n---\n\n# Deep\n');
    const vendor = writeDoc(dir, 'docs/vendor/v.md', '# Vendor\n');
    const bytes = [draft, deep, vendor].map((file) => fs.readFileSync(file, 'utf8'));
    await reindex({ dir });
    const paths = (await list({ dir })).map((row) => row.path).sort();
    assert.deepEqual(paths, ['docs/Guide/01 A.md', 'docs/Guide/02 B.md']);
    assert.deepEqual(
      [draft, deep, vendor].map((file) => fs.readFileSync(file, 'utf8')),
      bytes,
      'ignored files are never stamped'
    );
    await assert.rejects(
      () => index({ dir, doc: draft }),
      /Out of scope \[ogignore\]: docs\/Guide\/drafts\/wip\.md matches \.ogignore pattern/
    );
    const report = await og.check({ dir });
    const reported = JSON.stringify(report);
    for (const relPath of ['drafts/wip.md', 'deep.md', 'vendor/v.md'])
      assert.doesNotMatch(reported, new RegExp(relPath.replace(/[./]/g, '\\$&')));
    // The ignored index.md is still checked as the folder's navigation page, by its name.
    assert.deepEqual(report.brokenIndexEntries, [
      { index: 'docs/Guide/index.md', target: '03 Gone.md' },
    ]);
    assert.deepEqual(report.unlistedConcepts, [
      { path: 'docs/Guide/02 B.md', index: 'docs/Guide/index.md' },
    ]);
    assert.equal(report.counts.edgeErrors, 0);
  });
});

test('index --to on an out-of-scope target fails before anything is written to --doc', async () => {
  await withDir(async (dir) => {
    const doc = writeDoc(dir, 'docs/Engineering Guide/01 A.md', '# A\n');
    writeDoc(dir, 'docs/Engineering Guide/index.md', '# Guide\n');
    const before = fs.readFileSync(doc, 'utf8');
    await assert.rejects(
      () => index({ dir, doc, edge: 'references', to: 'docs/Engineering Guide/index.md' }),
      /Out of scope \[ogignore\]/
    );
    assert.equal(fs.readFileSync(doc, 'utf8'), before, 'no id stamped on --doc');
  });
});

test('DocsStore.assign throws the rule message and writes no row or frontmatter', async () => {
  await withDir(async (dir) => {
    addIgnore(dir, 'docs/vendor/');
    await build({ dir });
    const { docs: store } = og.openStore(dir);
    assert.ok(store instanceof DocsStore);
    for (const [relPath, rule] of OUT_OF_SCOPE) {
      const file = writeDoc(dir, relPath, '# Guarded\n');
      assert.throws(() => store.assign(dir, file), new RegExp(`Out of scope \\[${rule}\\]`));
      assert.equal(fs.readFileSync(file, 'utf8'), '# Guarded\n');
    }
    assert.equal(store.all().length, 0);
  });
});

// --- AC-2 · Violations, prune safety, retirements ---------------------------

test('an ignored file that still carries an OG id is skipped silently: no node, no violation', async () => {
  await withDir(async (dir) => {
    const file = writeDoc(
      dir,
      'docs/Engineering Guide/a/index.md',
      '---\nid: 9b41c7e0\n---\n\n# A\n'
    );
    const result = await reindex({ dir });
    assert.deepEqual(result.scopeViolations, []);
    assert.deepEqual(await list({ dir }), []);
    assert.equal(fs.readFileSync(file, 'utf8'), '---\nid: 9b41c7e0\n---\n\n# A\n');
  });
});

test('an authored edge to an ignored index.md is pruned and listed in orphanedAuthored, even while the file keeps its id', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Engineering Guide/a/index.md', '---\nid: 9b41c7e0\n---\n\n# A\n');
    writeDoc(
      dir,
      'docs/Stories/[DEV-1] X/impl/0-intent.md',
      '---\nid: 5d2e8a13\n---\n\n# Intent\n'
    );
    writeEdges(dir, [['5d2e8a13', '9b41c7e0', 'impl-to-engineering-guide']]);
    const pruned = await reindex({ dir });
    assert.deepEqual(pruned.pruned, ['9b41c7e0']);
    assert.deepEqual(
      pruned.orphanedAuthored.map(({ edge, fromId, fromPath, toId, prunedId }) => ({
        edge,
        fromId,
        fromPath,
        toId,
        prunedId,
      })),
      [
        {
          edge: 'impl-to-engineering-guide',
          fromId: '5d2e8a13',
          fromPath: 'docs/Stories/[DEV-1] X/impl/0-intent.md',
          toId: '9b41c7e0',
          prunedId: '9b41c7e0',
        },
      ]
    );
    assert.deepEqual(readEdges(dir), [], 'the pruned authored edge leaves edges.tsv');
    assert.equal((await og.check({ dir })).counts.edgeErrors, 0);
  });
});

test('orphanedAuthored reports an authored edge whose doc became out of scope', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/Guide/A.md', '# A\n');
    const b = writeDoc(dir, 'docs/Guide/B.md', '# B\n');
    await build({ dir });
    const { id: aId } = await index({ dir, doc: a });
    const { id: bId } = await index({ dir, doc: b });
    await index({ dir, doc: a, edge: 'references', to: b });
    fs.renameSync(b, path.join(dir, 'docs/Guide/index.md'));
    const result = await reindex({ dir });
    assert.deepEqual(result.pruned, [bId]);
    assert.equal(result.orphanedAuthored.length, 1);
    assert.equal(result.orphanedAuthored[0].fromId, aId);
    assert.equal(result.orphanedAuthored[0].prunedId, bId);
  });
});

test('AppReadme and APP_README_PATTERN are retired from the OG constants', () => {
  assert.equal(constants.APP_README_PATTERN, undefined);
  assert.equal(Object.hasOwn(constants.TIER_COLORS, 'AppReadme'), false);
  assert.deepEqual(constants.TIER_NAMES, ['HLD', 'LLD', 'EngineeringGuide', 'Product', 'Story']);
});

// --- AC-3 · YAML-subset parser and B+ writer -------------------------------

const ACCEPTED_FORMS = [
  ['plain scalar', 'title: Discuss Container', { title: 'Discuss Container' }],
  ['single-quoted', "description: 'Ops: graph model'", { description: 'Ops: graph model' }],
  ['double-quoted', 'description: "Ops: graph model"', { description: 'Ops: graph model' }],
  ['escaped single quote', "description: 'It''s here'", { description: "It's here" }],
  ['flow list', 'tags: [discuss, giscus, hld]', { tags: ['discuss', 'giscus', 'hld'] }],
  [
    'wrapped flow list',
    'tags:\n  [discuss, giscus,\n   hld]',
    { tags: ['discuss', 'giscus', 'hld'] },
  ],
  [
    'prettier-wrapped flow list',
    'tags:\n  [\n    discuss,\n    giscus,\n    hld,\n  ]',
    { tags: ['discuss', 'giscus', 'hld'] },
  ],
  ['block list', 'tags:\n  - discuss\n  - giscus', { tags: ['discuss', 'giscus'] }],
  [
    'flow mapping',
    'updated: { by: process:okf-migration, at: 2026-11-17T10:00:00Z }',
    { updated: { by: 'process:okf-migration', at: '2026-11-17T10:00:00Z' } },
  ],
  [
    'block mapping',
    'updated:\n  by: artisyn-harness/4.1\n  at: 2026-11-17T10:00:00Z',
    { updated: { by: 'artisyn-harness/4.1', at: '2026-11-17T10:00:00Z' } },
  ],
  ['quoted okf_version', "okf_version: '0.2'", { okf_version: '0.2' }],
  ['blank lines between keys', 'a: 1\n\nb: two', { a: '1', b: 'two' }],
];

for (const [name, yaml, expected] of ACCEPTED_FORMS) {
  test(`parseFrontmatter accepts ${name}`, () => {
    const parsed = utils.parseFrontmatter(`---\n${yaml}\n---\n\n# Body\n`);
    assert.deepEqual(parsed.errors, []);
    assert.deepEqual({ ...parsed.data }, expected);
    assert.equal(parsed.body, '\n# Body\n');
  });
}

const REJECTED_FORMS = [
  ['deeper nesting', 'updated:\n  by:\n    name: x', 3],
  ['anchor', 'generated: &g { by: x, at: y }', 2],
  ['alias', 'updated: *g', 2],
  ['block scalar', 'tagline: >\n  folded text', 2],
  ['document end marker', 'a: 1\n...\nb: 2', 3],
];

for (const [name, yaml, line] of REJECTED_FORMS) {
  test(`parseFrontmatter rejects ${name} with a line number`, () => {
    const parsed = utils.parseFrontmatter(`---\nid: abc12345\n${yaml}\n---\n\n# Body\n`);
    assert.ok(parsed.errors.length >= 1, 'an error is reported');
    assert.equal(parsed.errors[0].line, line + 1, 'line is 1-based in the file');
    assert.ok(parsed.errors[0].reason);
    assert.equal(parsed.data.id, 'abc12345', 'parseable keys are still returned');
  });
}

test('CRLF line endings and a UTF-8 BOM parse to the same values as LF without BOM', () => {
  const lf = '---\nid: abc12345\ntags:\n  [a,\n   b]\ndescription: x\n---\n\n# T\n';
  const crlf = lf.replace(/\n/g, '\r\n');
  const bom = '\uFEFF' + lf;
  const expected = utils.parseFrontmatter(lf).data;
  assert.deepEqual(utils.parseFrontmatter(crlf).data, expected);
  assert.deepEqual(utils.parseFrontmatter(bom).data, expected);
  assert.deepEqual(utils.parseFrontmatter(crlf).errors, []);
});

test('writeFrontmatter emits the B+ key order and round-trips', () => {
  const data = {
    tags: ['a', 'b'],
    aside: 'false',
    description: 'Ops: graph model',
    id: 'f84dc7bb',
    updated: { by: 'process:okf-migration', at: '2026-11-17T10:00:00Z' },
    title: 'Discuss Container',
    type: 'Container',
    generated: { by: 'artisyn-harness/4.1', at: '2026-11-02T09:00:00Z' },
  };
  const block = utils.writeFrontmatter(data);
  assert.equal(
    block,
    [
      '---',
      'id: f84dc7bb',
      'type: Container',
      'title: Discuss Container',
      "description: 'Ops: graph model'",
      'tags: [a, b]',
      'generated: { by: artisyn-harness/4.1, at: 2026-11-02T09:00:00Z }',
      'updated: { by: process:okf-migration, at: 2026-11-17T10:00:00Z }',
      'aside: false',
      '---',
      '',
    ].join('\n')
  );
  assert.deepEqual({ ...utils.parseFrontmatter(block + '\n# T\n').data }, { ...data });
});

test('golden round-trip: every doc in this repo parses, writes and re-parses to equal values', (t) => {
  const root = repoRoot();
  if (!root) return t.skip('not inside the canonical source repo');
  const rejected = [];
  let keywordsDocs = 0;
  let wrapped = 0;
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      const rel = path.relative(root, full).split(path.sep).join('/');
      if (entry.isDirectory()) {
        if (rel !== 'docs/.og') walk(full);
        continue;
      }
      if (!entry.name.endsWith('.md')) continue;
      const content = fs.readFileSync(full, 'utf8');
      const first = utils.parseFrontmatter(content);
      if (first.errors.length) {
        rejected.push(rel);
        continue;
      }
      if (first.raw === null) continue;
      const again = utils.parseFrontmatter(utils.writeFrontmatter(first.data) + first.body);
      assert.deepEqual({ ...again.data }, { ...first.data }, rel);
      assert.deepEqual(again.errors, [], rel);
      const keywords = first.data.keywords ?? first.data.tags;
      if (keywords !== undefined) {
        keywordsDocs += 1;
        if (/^(keywords|tags):\s*$/m.test(first.raw)) wrapped += 1;
        assert.ok(Array.isArray(keywords) && keywords.length > 0, `${rel}: tags parse non-empty`);
      }
    }
  };
  walk(path.join(root, 'docs'));
  assert.deepEqual(
    rejected,
    ['docs/index.md'],
    'only the VitePress home uses YAML outside the subset'
  );
  assert.ok(keywordsDocs > 0);
  t.diagnostic(
    `${keywordsDocs} docs carry tags; ${wrapped} use a wrapped list the old parser read as empty`
  );
});

test('writer output is Prettier-stable', (t) => {
  const root = repoRoot();
  if (!root) return t.skip('not inside the canonical source repo');
  const dir = scratchDir();
  try {
    const long = Array.from({ length: 18 }, (_, i) => `keyword-number-${i}`);
    const file = path.join(dir, 'Doc.md');
    fs.writeFileSync(
      file,
      utils.writeFrontmatter({
        id: 'abc12345',
        type: 'Guide',
        title: 'A title',
        description: "It's: a description",
        tags: long,
        generated: { by: 'process:okf-migration', at: '2026-01-01T00:00:00Z' },
        updated: { by: 'process:okf-migration', at: '2026-01-02T00:00:00Z' },
      }) + '\n# A title\n'
    );
    const run = spawnSync(
      'yarn',
      ['prettier', '--check', '--config', path.join(root, '.prettierrc.json'), file],
      { cwd: root, encoding: 'utf8' }
    );
    assert.equal(run.status, 0, run.stdout + run.stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// --- AC-4 · Type stamping and read-compat -----------------------------------

test('index --doc stamps a missing type from the type map; reindex never does', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/.og/og.config.json', '{"productDir": "docs/Harness"}');
    const cases = [
      ['docs/Target Architecture (HLD)/v1/Containers/Web.md', 'Container'],
      ['docs/Target Architecture (HLD)/README.md', 'Version Router'],
      ['docs/Target Architecture (HLD)/v1/Other.md', 'HLD'],
      ['docs/System Architecture (LLD)/README.md', 'Component Registry'],
      ['docs/System Architecture (LLD)/Web/00. Overview.md', 'Component Design'],
      ['docs/Engineering Guide/Documentation/01 Principles.md', 'Guide'],
      ['docs/Harness/07 Operational Graph/01 Ops Model.md', 'Product Concept'],
      ['docs/Stories/design/approved/[D-1] X/design/00 Frame.md', 'Design Frame'],
      ['docs/Stories/[D-1] X/solution/Design - A.md', 'Solution Design'],
      ['docs/Stories/[D-1] X/impl/1-plan.md', 'Implementation Plan'],
      ['docs/Stories/[D-1] X/notes.md', 'Story Note'],
      ['docs/README.md', 'Reference'],
    ];
    await build({ dir });
    for (const [relPath, type] of cases) {
      const file = writeDoc(dir, relPath, '# Doc\n');
      await index({ dir, doc: file });
      assert.equal(fm(file).type, type, relPath);
    }
    const viaReindex = writeDoc(dir, 'docs/Engineering Guide/02 Later.md', '# Later\n');
    await reindex({ dir });
    const data = fm(viaReindex);
    assert.ok(data.id, 'reindex still stamps id');
    assert.equal(data.type, undefined, 'reindex never stamps type');
    const report = await og.check({ dir });
    assert.ok(
      report.missingFields.some(
        (m) => m.path === 'docs/Engineering Guide/02 Later.md' && m.fields.includes('type')
      )
    );
  });
});

test('index --doc keeps an existing type and exits 1 on unparseable frontmatter, naming the line', async () => {
  await withDir(async (dir) => {
    const kept = writeDoc(dir, 'docs/Engineering Guide/A.md', '---\ntype: Runbook\n---\n\n# A\n');
    const bad = writeDoc(
      dir,
      'docs/Engineering Guide/B.md',
      '---\nid: abc12345\nx: &a 1\n---\n\n# B\n'
    );
    await build({ dir });
    await index({ dir, doc: kept });
    assert.equal(fm(kept).type, 'Runbook');
    const cli = runCli(dir, ['index', '--dir', '.', '--doc', 'docs/Engineering Guide/B.md']);
    assert.equal(cli.status, 1);
    assert.match(cli.stderr, /B\.md.*line 3/);
    assert.equal(fs.readFileSync(bad, 'utf8'), '---\nid: abc12345\nx: &a 1\n---\n\n# B\n');
  });
});

test('reindex indexes the parseable keys of a bad doc and reports frontmatterErrors', async () => {
  await withDir(async (dir) => {
    writeDoc(
      dir,
      'docs/Guide/B.md',
      '---\nid: abc12345\ndescription: still read\nx: &a 1\n---\n\n# B\n'
    );
    const result = await reindex({ dir });
    assert.deepEqual(
      result.frontmatterErrors.map(({ path: p, line }) => ({ path: p, line })),
      [{ path: 'docs/Guide/B.md', line: 4 }]
    );
    const row = (await list({ dir })).find((r) => r.path === 'docs/Guide/B.md');
    assert.equal(row.id, 'abc12345');
    assert.equal(row.description, 'still read');
  });
});

test('read-compat window: an unmigrated doc builds with description/tags read from purpose/keywords', async () => {
  await withDir(async (dir) => {
    writeDoc(
      dir,
      'docs/Old.md',
      "---\nid: old00001\npurpose: 'Legacy: purpose'\nkeywords:\n  [legacy, wrapped]\n---\n\n# Old\n"
    );
    await build({ dir });
    const row = (await list({ dir })).find((r) => r.path === 'docs/Old.md');
    assert.equal(row.description, 'Legacy: purpose');
    assert.deepEqual(utils.parseKeywords(row.tags), ['legacy', 'wrapped']);
    assert.ok((await search({ dir, term: 'wrapped' })).length === 1);
  });
});

// --- Canonical seed ----------------------------------------------------------

test('the canonical seed is a header-only edges.tsv; the shipped gitignore and gitattributes cover the new files', () => {
  assert.equal(fs.readFileSync(path.join(here, 'edges.tsv'), 'utf8'), EDGES_HEADER);
  const ignore = fs.readFileSync(path.join(here, 'gitignore'), 'utf8');
  for (const entry of [
    'graph-cache.json',
    '.edges.lock',
    'docs-operational-graph.pre-tsv.bak.sqlite',
  ])
    assert.match(ignore, new RegExp(`^${entry.replace(/\./g, '\\.')}$`, 'm'), entry);
  const attributes = fs.readFileSync(path.join(here, 'gitattributes'), 'utf8');
  assert.match(attributes, /^edges\.tsv text eol=lf merge=text$/m);
  assert.doesNotMatch(attributes, /merge=union/);
});

// --- AC-6 · og.config.json and CLI renames ----------------------------------

test('og.config.json productDir sets the Product tier with a trailing-slash prefix match', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/.og/og.config.json', '{"productDir": "docs/Harness"}');
    writeDoc(dir, 'docs/Harness/A.md', '# A\n');
    writeDoc(dir, 'docs/HarnessX/B.md', '# B\n');
    await build({ dir });
    const rows = await list({ dir });
    assert.equal(rows.find((r) => r.path === 'docs/Harness/A.md').tier, 'Product');
    assert.equal(rows.find((r) => r.path === 'docs/HarnessX/B.md').tier, null);
  });
});

test('without og.config.json there is no Product tier', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Harness/A.md', '# A\n');
    await build({ dir });
    assert.equal((await list({ dir }))[0].tier, null);
  });
});

for (const [productDir, reason] of [
  ['docs/Stories/Product', /overlaps/],
  ['apps/product', /under docs\//],
  ['docs/.og', /docs\/\.og/],
]) {
  test(`an invalid productDir (${productDir}) is reported as invalidConfig, exit 0; index on it exits 1`, async () => {
    await withDir(async (dir) => {
      writeDoc(dir, 'docs/.og/og.config.json', JSON.stringify({ productDir }));
      writeDoc(dir, 'docs/Guide/A.md', '# A\n');
      const result = await reindex({ dir });
      assert.match(result.invalidConfig?.reason ?? '', reason);
      if (productDir === 'docs/Stories/Product') {
        const file = writeDoc(dir, 'docs/Stories/Product/a.md', '# A\n');
        await assert.rejects(() => index({ dir, doc: file }), /invalidConfig/);
      }
      const cli = runCli(dir, ['reindex', '--dir', '.']);
      assert.equal(cli.status, 0);
    });
  });
}

// --- AC-7 · migrate -----------------------------------------------------------

/** An older-harness project: OG-era frontmatter (authored edges already in edges.tsv), content-bearing index pages,
 * an impl-to-readme/references duplicate pair, a stray id outside docs/, and a
 * stored Q10c answer that names the Product folder. */
function olderHarnessFixture(dir) {
  writeDoc(
    dir,
    '.harness/state/answers.json',
    JSON.stringify({
      schema_version: 1,
      answers: { Q10b: { value: 'Two-track' }, Q10c: { value: 'Harness' } },
    })
  );
  const home =
    '---\nid: home0001\npurpose: Home\nkeywords: [home]\nlayout: home\n\nhero:\n  name: X\n  tagline: >\n    folded\n---\n\n# Home\n\n[Harness](/Harness/)\n';
  writeDoc(dir, 'docs/index.md', home);
  writeDoc(
    dir,
    'docs/README.md',
    '---\nid: readme01\npurpose: Root router\nkeywords: [router]\n---\n\n# Docs\n\n- [Harness](Harness/index.md)\n'
  );
  writeDoc(
    dir,
    'docs/Harness/index.md',
    "---\nid: harn0001\npurpose: 'Harness: overview'\nkeywords:\n  [harness, product]\n---\n\n# Harness\n\nThe harness is a thing.\n\n| a | b |\n| - | - |\n| 1 | 2 |\n"
  );
  writeDoc(
    dir,
    'docs/Harness/01 Concept.md',
    '---\nid: conc0001\npurpose: A concept\nkeywords: [concept]\n---\n\n# Concept One\n'
  );
  writeDoc(
    dir,
    'docs/Harness/05 Principles/index.md',
    '---\nid: prin0001\npurpose: The beliefs\nkeywords: [principles]\n---\n\n# Principles\n\nThe beliefs the harness is built on.\n'
  );
  writeDoc(
    dir,
    'docs/Target Architecture (HLD)/index.md',
    '---\nid: hldi0001\npurpose: HLD landing\nkeywords: [hld]\n---\n\n# Target Architecture\n\nThe target design.\n\n- [Version Router](README.md)\n'
  );
  writeDoc(
    dir,
    'docs/Target Architecture (HLD)/README.md',
    '---\nid: hldr0001\npurpose: Versions\nkeywords: [hld, versions]\n---\n\n# HLD Versions\n'
  );
  writeDoc(
    dir,
    'docs/Target Architecture (HLD)/v1/Containers/Web.md',
    '---\nid: web00001\npurpose: Web container\nkeywords: [web]\n---\n\n# Web\n'
  );
  writeDoc(
    dir,
    'docs/Engineering Guide/index.md',
    '---\nid: egi00001\npurpose: Guide index\nkeywords: [guide]\n---\n\n# Engineering Guide\n\n- [Conventions](01%20Conventions.md) - How we work\n'
  );
  writeDoc(
    dir,
    'docs/Engineering Guide/01 Conventions.md',
    '---\nid: conv0001\npurpose: How we work\nkeywords: [conventions]\n---\n\n# Conventions\n'
  );
  writeDoc(
    dir,
    'docs/System Architecture (LLD)/README.md',
    '---\nid: lldr0001\npurpose: Registry\nkeywords: [lld]\n---\n\n# LLD\n'
  );
  writeDoc(
    dir,
    'docs/Stories/[DEV-1] Ex/impl/0-intent.md',
    '---\nid: stor0001\npurpose: Intent of DEV-1\nkeywords: [intent]\n---\n\n# Intent\n'
  );
  writeDoc(
    dir,
    'docs/Stories/[DEV-1] Ex/design/00 Frame.md',
    '---\nname: Design Frame Template\ndescription: Template for 00 Frame.md\ntype: reference\n---\n\n# Frame\n'
  );
  writeDoc(dir, 'apps/web-explorer/README.md', '---\nid: ffe6a029\n---\n\n# Web Explorer\n');
  writeDoc(dir, 'apps/other/README.md', '---\nid: abcdef12\ntitle: Keep me\n---\n\n# Other\n');
  writeEdges(dir, [
    ['stor0001', 'hldi0001', 'story-to-hld'],
    ['stor0001', 'harn0001', 'story-to-product'],
    ['stor0001', 'readme01', 'references'],
    ['web00001', 'home0001', 'references'],
  ]);
  commitAll(dir);
  return { home };
}

test('migrate takes an older-harness project to the target state and preserves authored edges', async () => {
  await withDir(async (dir) => {
    const { home } = olderHarnessFixture(dir);
    const edgesBefore = readEdges(dir);
    const result = await og.migrate({ dir });

    assert.equal(result.mergedEdges, undefined, 'OKF migrate no longer touches authored edges');
    // The shipped defaults take docs/index.md out of the graph, so the closing reindex
    // prunes the one authored edge that points at it and lists it.
    assert.deepEqual(
      result.orphanedAuthored.map(({ edge, fromId, toId, prunedId }) => ({
        edge,
        fromId,
        toId,
        prunedId,
      })),
      [{ edge: 'references', fromId: 'web00001', toId: 'home0001', prunedId: 'home0001' }]
    );
    assert.deepEqual(result.overviewConflicts, []);
    assert.equal(result.missingConfig, false);
    assert.equal(result.invalidConfig, null);
    assert.deepEqual(
      readEdges(dir),
      edgesBefore.filter(([, to]) => to !== 'home0001')
    );
    assert.ok(result.filesChanged > 0);
    assert.equal(result.pending, false);

    assert.deepEqual(
      JSON.parse(fs.readFileSync(path.join(dir, 'docs/.og/og.config.json'), 'utf8')),
      { productDir: 'docs/Harness' }
    );

    // Prose moved to 00 Overview.md carrying the old id; the bundle root keeps only okf_version.
    const overview = fm(path.join(dir, 'docs/Harness/00 Overview.md'));
    assert.equal(overview.id, 'harn0001');
    assert.equal(overview.type, 'Product Concept');
    assert.equal(overview.description, 'Harness: overview');
    assert.deepEqual(overview.tags, ['harness', 'product']);
    assert.match(
      fs.readFileSync(path.join(dir, 'docs/Harness/00 Overview.md'), 'utf8'),
      /The harness is a thing\./
    );
    const harnessIndex = fs.readFileSync(path.join(dir, 'docs/Harness/index.md'), 'utf8');
    assert.deepEqual({ ...fm(path.join(dir, 'docs/Harness/index.md')) }, { okf_version: '0.2' });
    const bullets = harnessIndex.split('\n').filter((line) => /^[*-] \[/.test(line));
    assert.match(bullets[0], /\]\(00%20Overview\.md\) - Harness: overview$/);
    assert.ok(bullets.some((b) => /\]\(01%20Concept\.md\) - A concept$/.test(b)));
    assert.doesNotMatch(harnessIndex, /The harness is a thing/);

    // A section index (not a bundle root) has no frontmatter at all.
    const principlesIndex = fs.readFileSync(
      path.join(dir, 'docs/Harness/05 Principles/index.md'),
      'utf8'
    );
    assert.doesNotMatch(principlesIndex, /^---/);
    assert.equal(fm(path.join(dir, 'docs/Harness/05 Principles/00 Overview.md')).id, 'prin0001');

    // Graduation edge into the HLD index now lands on its 00 Overview.md.
    const hldOverview = await query({
      dir,
      relatedTo: 'docs/Stories/[DEV-1] Ex/impl/0-intent.md',
      edge: 'story-to-hld',
    });
    assert.equal(hldOverview[0].to_id, 'hldi0001');
    const row = (await list({ dir })).find((r) => r.id === 'hldi0001');
    assert.equal(row.path, 'docs/Target Architecture (HLD)/00 Overview.md');

    // Nav-only bundle root: OG keys stripped, okf_version added, bullet kept, no overview created.
    assert.deepEqual(
      { ...fm(path.join(dir, 'docs/Engineering Guide/index.md')) },
      { okf_version: '0.2' }
    );
    assert.equal(fs.existsSync(path.join(dir, 'docs/Engineering Guide/00 Overview.md')), false);
    assert.match(
      fs.readFileSync(path.join(dir, 'docs/Engineering Guide/index.md'), 'utf8'),
      /01%20Conventions\.md/
    );

    // Missing bundle roots are created.
    for (const root of ['docs/Stories/index.md', 'docs/System Architecture (LLD)/index.md'])
      assert.deepEqual({ ...fm(path.join(dir, root)) }, { okf_version: '0.2' }, root);

    // docs/index.md is byte-identical and, under the shipped defaults, not a node.
    assert.equal(fs.readFileSync(path.join(dir, 'docs/index.md'), 'utf8'), home);
    assert.equal(
      (await list({ dir })).some((row) => row.path === 'docs/index.md'),
      false
    );

    // B+ rewrite with git-seeded UTC times.
    const intent = fm(path.join(dir, 'docs/Stories/[DEV-1] Ex/impl/0-intent.md'));
    assert.equal(intent.type, 'Dev Intent');
    assert.equal(intent.title, 'Intent');
    assert.equal(intent.description, 'Intent of DEV-1');
    assert.deepEqual(intent.tags, ['intent']);
    assert.equal(intent.purpose, undefined);
    assert.equal(intent.keywords, undefined);
    assert.deepEqual(
      { ...intent.generated },
      { by: 'process:okf-migration', at: '2026-01-02T01:04:05Z' }
    );
    assert.deepEqual(
      { ...intent.updated },
      { by: 'process:okf-migration', at: '2026-01-02T01:04:05Z' }
    );

    // Template meta dropped; the doc is listed for a writer.
    const frame = fm(path.join(dir, 'docs/Stories/[DEV-1] Ex/design/00 Frame.md'));
    assert.equal(frame.type, 'Design Frame');
    assert.equal(frame.name, undefined);
    assert.equal(frame.description, undefined);
    for (const reason of ['missing description', 'missing tags'])
      assert.ok(
        result.needsWriter.some(
          (n) => n.path === 'docs/Stories/[DEV-1] Ex/design/00 Frame.md' && n.reason === reason
        ),
        reason
      );

    // Stray id outside docs/ removed only where it is the sole, unowned OG key.
    assert.equal(
      fs.readFileSync(path.join(dir, 'apps/web-explorer/README.md'), 'utf8'),
      '# Web Explorer\n'
    );
    assert.match(fs.readFileSync(path.join(dir, 'apps/other/README.md'), 'utf8'), /id: abcdef12/);
    assert.ok(result.needsWriter.some((n) => n.path === 'apps/other/README.md'));

    // The references edge to the root router survives unchanged.
    const toReadme = (
      await query({ dir, relatedTo: 'docs/Stories/[DEV-1] Ex/impl/0-intent.md' })
    ).filter((e) => e.to_id === 'readme01');
    assert.deepEqual(
      toReadme.map((e) => e.edge_type),
      ['references']
    );
  });
});

test('migrate ignores headings and bullets inside fenced code blocks of an index page', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    writeDoc(
      dir,
      'docs/Harness/05 Principles/index.md',
      '---\nid: prin0001\npurpose: The beliefs\nkeywords: [principles]\n---\n\n# Principles\n\nInstall it:\n\n```bash\n# Plugin marketplace\n- [not a bullet](nowhere.md)\n```\n\n~~~\n## also not a heading\n~~~\n\n## Real heading\n\n- [Concept](../01%20Concept.md) - A concept\n'
    );
    commitAll(dir, 'fenced index');
    await og.migrate({ dir });

    const index = fs.readFileSync(path.join(dir, 'docs/Harness/05 Principles/index.md'), 'utf8');
    assert.doesNotMatch(index, /Plugin marketplace/);
    assert.doesNotMatch(index, /also not a heading/);
    assert.doesNotMatch(index, /not a bullet/);
    assert.match(index, /^## Real heading$/m);

    const overview = fs.readFileSync(
      path.join(dir, 'docs/Harness/05 Principles/00 Overview.md'),
      'utf8'
    );
    assert.match(overview, /```bash\n# Plugin marketplace\n- \[not a bullet\]\(nowhere\.md\)\n```/);
    assert.match(overview, /~~~\n## also not a heading\n~~~/);
  });
});

test('migrate is idempotent: a second run on a committed tree changes nothing', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    await og.migrate({ dir });
    commitAll(dir, 'migrated');
    const again = await og.migrate({ dir });
    assert.equal(again.filesChanged, 0);
    assert.equal(git(dir, ['status', '--porcelain', '--', '*.md']), '');
    assert.equal((await og.migrate({ dir, check: true })).pending, false);
  });
});

test('without the defaults migrate keeps an in-scope index.md a doc: its id moves with the prose, and a rerun changes nothing', async () => {
  await withDir(
    async (dir) => {
      olderHarnessFixture(dir);
      const first = await og.migrate({ dir });
      assert.deepEqual(first.orphanedAuthored, [], 'docs/index.md stays a node');
      // The prose and its id moved to 00 Overview.md; the index page got a new id of its own.
      assert.equal(fm(path.join(dir, 'docs/Harness/00 Overview.md')).id, 'harn0001');
      const harnessIndex = fm(path.join(dir, 'docs/Harness/index.md'));
      assert.ok(harnessIndex.id && harnessIndex.id !== 'harn0001', 'no duplicate id');
      assert.equal(harnessIndex.purpose, undefined);
      // A nav-only index keeps its id but loses the OG-era keys.
      const guideIndex = fm(path.join(dir, 'docs/Engineering Guide/index.md'));
      assert.equal(guideIndex.id, 'egi00001');
      assert.equal(guideIndex.purpose, undefined);
      assert.equal(guideIndex.okf_version, '0.2');
      assert.equal((await og.check({ dir })).counts.edgeErrors, 0);
      commitAll(dir, 'migrated');
      const again = await og.migrate({ dir });
      assert.equal(again.filesChanged, 0);
      assert.equal(git(dir, ['status', '--porcelain', '--', '*.md']), '');
    },
    { defaults: false }
  );
});

test('migrate --check and --dry-run write no doc file; --dry-run matches the real run', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    const before = snapshotMd(dir);
    const checked = await og.migrate({ dir, check: true });
    assert.equal(checked.pending, true);
    assert.ok(checked.counts);
    assert.equal(runCli(dir, ['migrate', '--dir', '.', '--check']).status, 0);
    const dry = await og.migrate({ dir, dryRun: true });
    assert.deepEqual(snapshotMd(dir), before, 'no .md file changed');
    assert.equal(
      fs.existsSync(path.join(dir, 'docs/.og/og.config.json')),
      false,
      'no config written'
    );
    const real = await og.migrate({ dir });
    assert.equal(dry.filesChanged, real.filesChanged);
  });
});

test('migrate refuses dirty .md files (docs/ and stray-id targets) but not uncommitted docs/.og files', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    writeDoc(dir, 'docs/.og/new-module.mjs', '// uncommitted OG code\n');

    fs.appendFileSync(path.join(dir, 'apps/web-explorer/README.md'), '\nEdited.\n');
    const strayDirty = runCli(dir, ['migrate', '--dir', '.']);
    assert.equal(strayDirty.status, 1);
    assert.match(strayDirty.stderr, /apps\/web-explorer\/README\.md/);
    git(dir, ['checkout', '--', 'apps/web-explorer/README.md']);

    fs.appendFileSync(path.join(dir, 'docs/Harness/01 Concept.md'), '\nEdited.\n');
    const dirty = runCli(dir, ['migrate', '--dir', '.']);
    assert.equal(dirty.status, 1);
    assert.match(dirty.stderr, /dirty/i);
    git(dir, ['checkout', '--', 'docs/Harness/01 Concept.md']);

    const clean = runCli(dir, ['migrate', '--dir', '.']);
    assert.equal(clean.status, 0, 'only uncommitted docs/.og files remain: not dirty');
  });
});

test('migrate seeds the current time for a file with no git history', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    const fresh = writeDoc(
      dir,
      'docs/Engineering Guide/02 New.md',
      '---\npurpose: New\nkeywords: [new]\n---\n\n# New\n'
    );
    const startedAt = Date.now();
    await og.migrate({ dir, allowDirty: true });
    const { generated } = fm(fresh);
    assert.match(generated.at, /Z$/);
    assert.ok(Date.parse(generated.at) >= startedAt - 2000);
  });
});

test('migrate seeds updated.at from the last commit date, converted to UTC', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    fs.appendFileSync(path.join(dir, 'docs/Harness/01 Concept.md'), '\nMore.\n');
    commitAll(dir, 'edit', '2026-02-03T10:00:00-05:00');
    await og.migrate({ dir });
    const data = fm(path.join(dir, 'docs/Harness/01 Concept.md'));
    assert.equal(data.generated.at, '2026-01-02T01:04:05Z');
    assert.equal(data.updated.at, '2026-02-03T15:00:00Z');
  });
});

test('an existing 00 Overview.md is an overviewConflict: index.md unchanged, --check pending', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    writeDoc(
      dir,
      'docs/Harness/05 Principles/00 Overview.md',
      '---\ndescription: Already here\ntags: [x]\n---\n\n# Existing\n'
    );
    commitAll(dir, 'collision');
    const before = fs.readFileSync(path.join(dir, 'docs/Harness/05 Principles/index.md'), 'utf8');
    const result = await og.migrate({ dir });
    assert.deepEqual(result.overviewConflicts, [
      {
        folder: 'docs/Harness/05 Principles',
        existing: 'docs/Harness/05 Principles/00 Overview.md',
      },
    ]);
    assert.equal(
      fs.readFileSync(path.join(dir, 'docs/Harness/05 Principles/index.md'), 'utf8'),
      before
    );
    assert.equal(
      (await list({ dir })).some((r) => r.id === 'prin0001'),
      false,
      'an ignored index.md is no node, even while it keeps its id'
    );
    assert.equal(result.pending, true);
    commitAll(dir, 'after');
    assert.equal((await og.migrate({ dir, check: true })).pending, true);
  });
});

test('the index.md OG-key strip falls back to line removal when the parser rejects the frontmatter', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    writeDoc(
      dir,
      'docs/Engineering Guide/a/index.md',
      '---\nid: egai0001\nanchor: &a 1\nkeywords:\n  [a,\n   b]\nother: keep\n---\n\n# A\n\n- [B](B.md)\n'
    );
    writeDoc(dir, 'docs/Engineering Guide/a/B.md', '---\npurpose: B\nkeywords: [b]\n---\n\n# B\n');
    commitAll(dir, 'unparseable index');
    await og.migrate({ dir });
    assert.equal(
      fs.readFileSync(path.join(dir, 'docs/Engineering Guide/a/index.md'), 'utf8'),
      '---\nanchor: &a 1\nother: keep\n---\n\n# A\n\n- [B](B.md)\n'
    );
    commitAll(dir, 'migrated');
    assert.equal((await og.migrate({ dir, check: true })).pending, false);
  });
});

for (const [name, answers, expected] of [
  ['no stored answer', null, { missingConfig: true, config: null }],
  [
    'Project-scoped Q10b',
    { Q10b: { value: 'Project-scoped' } },
    { missingConfig: false, config: {} },
  ],
  [
    '"none" Q10c',
    { Q10b: { value: 'Two-track' }, Q10c: { value: 'none' } },
    { missingConfig: false, config: {} },
  ],
  [
    'free-text Q10c naming no folder',
    {
      Q10b: { value: 'Two-track' },
      Q10c: { value: 'Harness (i.e. docs/Harness/ — the handbook)' },
    },
    { missingConfig: true, config: null },
  ],
  [
    'docs/ path Q10c',
    { Q10b: { value: 'Two-track' }, Q10c: { value: 'docs/Harness' } },
    { missingConfig: false, config: { productDir: 'docs/Harness' } },
  ],
]) {
  test(`migrate config: ${name}`, async () => {
    await withDir(async (dir) => {
      writeDoc(dir, 'docs/Harness/A.md', '---\npurpose: A\nkeywords: [a]\n---\n\n# A\n');
      if (answers)
        writeDoc(
          dir,
          '.harness/state/answers.json',
          JSON.stringify({ schema_version: 1, answers })
        );
      commitAll(dir);
      const checked = await og.migrate({ dir, check: true });
      assert.equal(checked.missingConfig, expected.missingConfig);
      const ran = await og.migrate({ dir });
      const configFile = path.join(dir, 'docs/.og/og.config.json');
      if (expected.config === null) assert.equal(fs.existsSync(configFile), false);
      else assert.deepEqual(JSON.parse(fs.readFileSync(configFile, 'utf8')), expected.config);
      assert.equal(ran.missingConfig, expected.missingConfig);
    });
  });
}

test('migrate reads answers from the launch/ state path too', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Harness/A.md', '# A\n');
    writeDoc(
      dir,
      '.harness/state/launch/answers.json',
      JSON.stringify({
        schema_version: 1,
        answers: { Q10b: { value: 'Two-track' }, Q10c: { value: 'Harness' } },
      })
    );
    commitAll(dir);
    assert.equal((await og.migrate({ dir, check: true })).missingConfig, false);
  });
});

// --- AC-8 · check ---------------------------------------------------------------

test('check reports every conformance category as JSON and exits 0', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/.og/og.config.json', '{}');
    writeDoc(dir, 'docs/index.md', '---\npurpose: Home\n---\n\n# Home\n');
    writeDoc(
      dir,
      'docs/Engineering Guide/index.md',
      "---\nokf_version: '0.2'\n---\n\n# Guide\n\n- [Gone](05%20Old%20Page.md) - Was here\n"
    );
    writeDoc(
      dir,
      'docs/Engineering Guide/06 MCP Setup.md',
      '---\ntype: Guide\ndescription: MCP\ntags: [mcp]\n---\n\n# MCP\n'
    );
    writeDoc(
      dir,
      'docs/Stories/[DEV-1] X/design/00 Frame.md',
      '---\ntype: Design Frame\ntags: [frame]\n---\n\n# Frame\n'
    );
    writeDoc(
      dir,
      'docs/Stories/[DEV-1] X/design/Bad.md',
      '---\ntype: Story Note\ndescription: bad\ntags: [b]\nx: &a 1\n---\n\n# Bad\n'
    );
    const report = await og.check({ dir });
    assert.deepEqual(report.missingFields, [
      { path: 'docs/Stories/[DEV-1] X/design/00 Frame.md', fields: ['description'] },
    ]);
    assert.deepEqual(report.brokenIndexEntries, [
      { index: 'docs/Engineering Guide/index.md', target: '05 Old Page.md' },
    ]);
    assert.deepEqual(report.unlistedConcepts, [
      { path: 'docs/Engineering Guide/06 MCP Setup.md', index: 'docs/Engineering Guide/index.md' },
    ]);
    assert.deepEqual(report.unversionedBundles, [{ root: 'docs/Stories' }]);
    assert.deepEqual(
      report.frontmatterErrors.map(({ path: p, line }) => ({ path: p, line })),
      [{ path: 'docs/Stories/[DEV-1] X/design/Bad.md', line: 5 }]
    );
    assert.deepEqual(report.counts, {
      edgeErrors: 0,
      missingFields: 1,
      brokenIndexEntries: 1,
      unlistedConcepts: 1,
      unversionedBundles: 1,
      frontmatterErrors: 1,
    });
    const cli = runCli(dir, ['check', '--dir', '.']);
    assert.equal(cli.status, 0);
    assert.deepEqual(cli.json.counts, report.counts);
  });
});

test('check accepts single and double quotes and both bullet styles, and never reports docs/index.md', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/index.md', '# Home with no frontmatter at all\n');
    writeDoc(
      dir,
      'docs/Engineering Guide/index.md',
      '---\nokf_version: "0.2"\n---\n\n# Guide\n\n- [A](A.md) - A doc\n* [B](B.md)\n'
    );
    writeDoc(
      dir,
      'docs/Engineering Guide/A.md',
      "---\ntype: Guide\ndescription: 'A: doc'\ntags: [a]\n---\n\n# A\n"
    );
    writeDoc(
      dir,
      'docs/Engineering Guide/B.md',
      '---\ntype: Guide\ndescription: "B doc"\ntags:\n  - b\n---\n\n# B\n'
    );
    const report = await og.check({ dir });
    assert.deepEqual(report.counts, {
      edgeErrors: 0,
      missingFields: 0,
      brokenIndexEntries: 0,
      unlistedConcepts: 0,
      unversionedBundles: 0,
      frontmatterErrors: 0,
    });
  });
});

test('without the defaults check still never reports docs/index.md and checks each index.md as a navigation page', async () => {
  await withDir(
    async (dir) => {
      writeDoc(dir, 'docs/index.md', '# Home with no frontmatter at all\n');
      writeDoc(
        dir,
        'docs/Engineering Guide/index.md',
        "---\ntype: Guide\ndescription: Guide\ntags: [g]\nokf_version: '0.2'\n---\n\n# Guide\n\n- [A](A.md) - A doc\n- [Gone](Gone.md)\n"
      );
      writeDoc(
        dir,
        'docs/Engineering Guide/A.md',
        '---\ntype: Guide\ndescription: A\ntags: [a]\n---\n\n# A\n'
      );
      writeDoc(
        dir,
        'docs/Engineering Guide/B.md',
        '---\ntype: Guide\ndescription: B\ntags: [b]\n---\n\n# B\n'
      );
      await reindex({ dir });
      const report = await og.check({ dir });
      assert.doesNotMatch(JSON.stringify(report), /"docs\/index\.md"/);
      assert.deepEqual(report.brokenIndexEntries, [
        { index: 'docs/Engineering Guide/index.md', target: 'Gone.md' },
      ]);
      assert.deepEqual(report.unlistedConcepts, [
        { path: 'docs/Engineering Guide/B.md', index: 'docs/Engineering Guide/index.md' },
      ]);
      assert.deepEqual(report.missingFields, []);
    },
    { defaults: false }
  );
});

test('check never writes a file', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Engineering Guide/A.md', '# A\n');
    const before = snapshotMd(dir);
    await og.check({ dir });
    assert.deepEqual(snapshotMd(dir), before);
  });
});

// --- AC-9 · Greenfield launch end state (what launch D.6 writes) --------------

/** The docs a greenfield launch writes: B+ concept docs and a versioned index.md per bundle root. */
function greenfieldLaunch(dir, productDir) {
  const bplus = (type, title) =>
    `---\ntype: ${type}\ntitle: ${title}\ndescription: ${title} doc\ntags: [launch]\ngenerated: { by: artisyn-harness/4.2, at: 2026-11-18T10:00:00Z }\nupdated: { by: artisyn-harness/4.2, at: 2026-11-18T10:00:00Z }\n---\n\n# ${title}\n`;
  const root = (heading, bullets) =>
    `---\nokf_version: '0.2'\n---\n\n# ${heading}\n\n${bullets.join('\n')}\n`;
  writeDoc(dir, 'docs/.og/og.config.json', JSON.stringify(productDir ? { productDir } : {}));
  writeDoc(dir, 'docs/README.md', bplus('Reference', 'Docs'));
  writeDoc(
    dir,
    'docs/Target Architecture (HLD)/README.md',
    bplus('Version Router', 'HLD Versions')
  );
  writeDoc(dir, 'docs/Target Architecture (HLD)/v1/Containers/Web.md', bplus('Container', 'Web'));
  writeDoc(
    dir,
    'docs/Target Architecture (HLD)/index.md',
    root('Target Architecture', ['- [HLD Versions](README.md) - HLD Versions doc'])
  );
  writeDoc(
    dir,
    'docs/System Architecture (LLD)/README.md',
    bplus('Component Registry', 'Registry')
  );
  writeDoc(
    dir,
    'docs/System Architecture (LLD)/index.md',
    root('System Architecture', ['- [Registry](README.md) - Registry doc'])
  );
  writeDoc(dir, 'docs/Engineering Guide/01 Conventions.md', bplus('Guide', 'Conventions'));
  writeDoc(
    dir,
    'docs/Engineering Guide/index.md',
    root('Engineering Guide', ['- [Conventions](01%20Conventions.md) - Conventions doc'])
  );
  writeDoc(dir, 'docs/Stories/index.md', root('Stories', []));
  if (productDir) {
    writeDoc(dir, `${productDir}/00 Overview.md`, bplus('Product Concept', 'Product'));
    writeDoc(
      dir,
      `${productDir}/index.md`,
      root('Product', ['- [Product Overview](00%20Overview.md) - Product doc'])
    );
  }
  commitAll(dir, 'launch');
}

for (const productDir of [null, 'docs/Product Context']) {
  test(`greenfield launch (${productDir ? 'with' : 'without'} a Product folder) is conformant and not pending`, async () => {
    await withDir(async (dir) => {
      greenfieldLaunch(dir, productDir);
      await build({ dir });
      const report = await og.check({ dir });
      assert.deepEqual(report.counts, {
        edgeErrors: 0,
        missingFields: 0,
        brokenIndexEntries: 0,
        unlistedConcepts: 0,
        unversionedBundles: 0,
        frontmatterErrors: 0,
      });
      const roots = fs
        .readdirSync(path.join(dir, 'docs'), { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && entry.name !== '.og')
        .filter(
          (entry) => fm(path.join(dir, 'docs', entry.name, 'index.md')).okf_version === '0.2'
        );
      assert.equal(roots.length, productDir ? 5 : 4);
      assert.equal((await og.migrate({ dir, check: true })).pending, false);
    });
  });
}

// --- Test-stage review fixes (DESIGN-20261117-7931) ---------------------------

test('writeAdditiveId keeps $-sequences in the frontmatter literal', async () => {
  await withDir(async (dir) => {
    writeDoc(
      dir,
      'docs/Engineering Guide/Price.md',
      '---\ndescription: Costs $10 and $& more\n---\n\n# Price\n'
    );
    utils.writeAdditiveId(path.join(dir, 'docs/Engineering Guide/Price.md'), 'abcd1234');
    const out = fs.readFileSync(path.join(dir, 'docs/Engineering Guide/Price.md'), 'utf8');
    assert.equal(out, '---\nid: abcd1234\ndescription: Costs $10 and $& more\n---\n\n# Price\n');
  });
});

test('writeFrontmatter round-trips quotes, colons, hashes, newlines and YAML keywords', () => {
  const data = {
    title: 'null',
    description: 'Line one\nline two',
    tags: ["it's", 'x: y', '#h', 'true', 'yes', '~', 'say "hi"'],
  };
  const written = utils.writeFrontmatter(data);
  const back = utils.parseFrontmatter(written);
  assert.deepEqual(back.errors, []);
  assert.deepEqual(back.data, data);
  assert.equal(utils.writeFrontmatter(back.data), written);
});

test('a mid-word apostrophe in a hand-written flow list stays inside its item', () => {
  const { data, errors } = utils.parseFrontmatter("---\ntags: [it's, foo]\n---\n");
  assert.deepEqual(errors, []);
  assert.deepEqual(data.tags, ["it's", 'foo']);
});

test('frontmatter delimiters with trailing whitespace are recognised', async () => {
  const { data } = utils.parseFrontmatter('--- \ntitle: X\n---  \n\n# X\n');
  assert.equal(data.title, 'X');
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/Engineering Guide/Ws.md', '--- \ntitle: X\n--- \n\n# X\n');
    utils.writeAdditiveId(path.join(dir, 'docs/Engineering Guide/Ws.md'), 'abcd1235');
    const out = fs.readFileSync(path.join(dir, 'docs/Engineering Guide/Ws.md'), 'utf8');
    assert.equal(out.match(/^---/gm).length, 2);
    assert.match(out, /^---\nid: abcd1235\ntitle: X\n---\n/);
  });
});

test('encodeLinkPath encodes parentheses so the bullet stays a link bullet', () => {
  const url = utils.encodeLinkPath('Foo (v2).md');
  assert.equal(url, 'Foo%20%28v2%29.md');
  assert.ok(utils.isLinkBullet(`- [Foo](${url}) - x`));
});

test('firstHeading ignores # lines inside fenced code', () => {
  assert.equal(utils.firstHeading('```sh\n# install\n```\n\n# Real\n'), 'Real');
});

test('migrate keeps blank-line runs inside moved code blocks and titles from the real heading', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    writeDoc(
      dir,
      'docs/Harness/05 Principles/index.md',
      '---\nid: prin0001\npurpose: The beliefs\nkeywords: [principles]\n---\n\n```sh\n# install\n```\n\n# Principles\n\nText.\n\n```py\na = 1\n\n\n\nb = 2\n```\n'
    );
    commitAll(dir, 'code index');
    await og.migrate({ dir });
    const overview = fs.readFileSync(
      path.join(dir, 'docs/Harness/05 Principles/00 Overview.md'),
      'utf8'
    );
    assert.match(overview, /a = 1\n\n\n\nb = 2/);
    assert.match(overview, /^title: Principles$/m);
  });
});

test('migrate does not crash on a tracked .md deleted from the worktree', async () => {
  await withDir(async (dir) => {
    olderHarnessFixture(dir);
    fs.rmSync(path.join(dir, 'apps/other/README.md'));
    const result = await og.migrate({ dir, check: true });
    assert.equal(typeof result.pending, 'boolean');
  });
});

test('check ignores bullets inside fenced code in an index', async () => {
  await withDir(async (dir) => {
    writeDoc(
      dir,
      'docs/Engineering Guide/index.md',
      "---\nokf_version: '0.2'\n---\n\n# Guide\n\n```md\n- [Example](missing.md) - shown as code\n```\n"
    );
    const result = await og.check({ dir });
    assert.deepEqual(result.brokenIndexEntries, []);
  });
});

// --- GH-42 · edges.tsv format ------------------------------------------------

/** IDs that legacy SQLite could hold: backslashes, control characters, non-ASCII. */
const AWKWARD_IDS = ['a\\b', 'tab\there', 'line\nfeed', 'cr\rhere', 'é-accent', 'Zeta', 'alpha'];

test('edges.tsv round-trips awkward legacy IDs exactly and sorts in UTF-8 byte order', () => {
  const edges = AWKWARD_IDS.map((id, i) => ({
    from_id: id,
    to_id: AWKWARD_IDS[(i + 1) % AWKWARD_IDS.length],
    edge_type: 'references',
  }));
  const text = tsv.serializeEdges(edges);
  assert.ok(text.startsWith(EDGES_HEADER));
  assert.ok(text.endsWith('\n'));
  assert.doesNotMatch(text, /\r/);
  assert.match(text, /a\\\\b/, 'backslash escaped as \\\\');
  assert.match(text, /tab\\there/, 'tab escaped as \\t');
  const parsed = tsv.parseEdges(text);
  assert.deepEqual(parsed.errors, []);
  const key = (e) => [e.from_id, e.to_id, e.edge_type].join('\u0000');
  assert.deepEqual(parsed.edges.map(key).sort(), edges.map(key).sort());
  const order = parsed.edges.map((e) => e.from_id);
  const bytes = [...order].sort((x, y) => Buffer.compare(Buffer.from(x), Buffer.from(y)));
  assert.deepEqual(order, bytes, 'rows sorted by UTF-8 bytes, not locale');
  assert.equal(tsv.serializeEdges([...edges, ...edges]), text, 'duplicates written once');
});

test('a header-only edges.tsv holds no edges', () => {
  assert.deepEqual(tsv.parseEdges(EDGES_HEADER), { edges: [], errors: [] });
  assert.equal(tsv.serializeEdges([]), EDGES_HEADER);
});

for (const [name, text, reason] of [
  ['a BOM', '\uFEFF' + EDGES_HEADER, /BOM/],
  ['a wrong header', 'from_id\tedge_type\tto_id\n', /header/],
  ['a raw CR', EDGES_HEADER + 'a\tb\treferences\r\n', /CR/],
  ['an extra field', EDGES_HEADER + 'a\tb\treferences\tx\n', /field/],
  ['a missing field', EDGES_HEADER + 'a\tb\n', /field/],
  ['an empty field', EDGES_HEADER + '\tb\treferences\n', /empty/],
  ['an unknown escape', EDGES_HEADER + 'a\\x\tb\treferences\n', /escape/],
  ['an incomplete escape', EDGES_HEADER + 'a\\\tb\treferences\n', /escape/],
  ['a duplicate record', EDGES_HEADER + 'a\tb\treferences\na\tb\treferences\n', /duplicate/],
  ['noncanonical order', EDGES_HEADER + 'b\ta\treferences\na\tb\treferences\n', /order/],
  ['an unknown type', EDGES_HEADER + 'a\tb\tlinks-to\n', /type/],
  ['a derived type', EDGES_HEADER + 'a\tb\tkeyword-match\n', /type/],
  ['the retired type', EDGES_HEADER + 'a\tb\timpl-to-readme\n', /type/],
  ['a missing final LF', EDGES_HEADER + 'a\tb\treferences', /LF/],
]) {
  test(`edges.tsv validation rejects ${name} with a line number`, () => {
    const { errors } = tsv.parseEdges(text);
    assert.ok(errors.length >= 1, `expected an error for ${name}`);
    assert.match(errors[0].reason, reason);
    assert.equal(typeof errors[0].line, 'number');
  });
}

test('a missing edges.tsv is an error; no command but launch creates it', async () => {
  await withDir(
    async (dir) => {
      writeDoc(dir, 'docs/A.md', '# A\n');
      await assert.rejects(() => build({ dir }), /edges\.tsv/);
      const cli = runCli(dir, ['list', '--dir', '.']);
      assert.equal(cli.status, 1);
      assert.match(cli.stderr, /edges\.tsv/);
      assert.equal(fs.existsSync(path.join(dir, EDGES_FILE)), false);
    },
    { seed: false }
  );
});

// --- GH-42 · authoring writes ------------------------------------------------

test('index --edge and unedge rewrite edges.tsv canonically and touch nothing else', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\ntype: Guide\n---\n\n# A\n');
    const b = writeDoc(dir, 'docs/B.md', '---\nid: bbbb0001\ntype: Guide\n---\n\n# B\n');
    const c = writeDoc(dir, 'docs/C.md', '---\nid: cccc0001\ntype: Guide\n---\n\n# C\n');
    await build({ dir });
    const docsBefore = snapshotMd(dir);
    await index({ dir, doc: c, edge: 'references', to: a });
    await index({ dir, doc: a, edge: 'references', to: b });
    await index({ dir, doc: a, edge: 'references', to: b });
    assert.deepEqual(readEdges(dir), [
      ['aaaa0001', 'bbbb0001', 'references'],
      ['cccc0001', 'aaaa0001', 'references'],
    ]);
    await unedge({ dir, doc: c, edge: 'references', to: a });
    assert.deepEqual(readEdges(dir), [['aaaa0001', 'bbbb0001', 'references']]);
    assert.deepEqual(snapshotMd(dir), docsBefore, 'edge writes never touch Markdown');
    assert.equal(fs.existsSync(path.join(dir, 'docs/.og/.edges.lock')), false, 'lock released');
  });
});

/** Run the CLI asynchronously, so two writers can overlap. */
function runCliAsync(dir, args) {
  return new Promise((resolve) => {
    const child = spawn('node', [cliPath, ...args], { cwd: dir });
    let stderr = '';
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('close', (status) => resolve({ status, stderr }));
  });
}

test('concurrent authoring writers serialize and both edges survive', async () => {
  await withDir(async (dir) => {
    const ids = ['aaaa0001', 'bbbb0001', 'cccc0001', 'dddd0001', 'eeee0001'];
    for (const id of ids) writeDoc(dir, `docs/${id}.md`, `---\nid: ${id}\n---\n\n# ${id}\n`);
    await build({ dir });
    const writers = ids
      .slice(1)
      .map((id) =>
        runCliAsync(dir, [
          'index',
          '--dir',
          '.',
          '--doc',
          'docs/aaaa0001.md',
          '--edge',
          'references',
          '--to',
          `docs/${id}.md`,
        ])
      );
    for (const result of await Promise.all(writers)) assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(
      readEdges(dir),
      ids.slice(1).map((id) => ['aaaa0001', id, 'references'])
    );
  });
});

test('a stale lock left by a dead process is recovered; a failed write keeps the previous file', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\n---\n\n# A\n');
    const b = writeDoc(dir, 'docs/B.md', '---\nid: bbbb0001\n---\n\n# B\n');
    await build({ dir });
    fs.writeFileSync(path.join(dir, 'docs/.og/.edges.lock'), '999999999\n');
    await index({ dir, doc: a, edge: 'references', to: b });
    assert.deepEqual(readEdges(dir), [['aaaa0001', 'bbbb0001', 'references']]);
    const before = fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8');
    await assert.rejects(() => index({ dir, doc: a, edge: 'not-a-type', to: b }));
    assert.equal(fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8'), before);
  });
});

// --- GH-42 · reads, cache and validation ------------------------------------

test('a missing, stale or corrupt JSON cache is rebuilt on read; inputs keep their bytes', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\ntags: [marine]\n---\n\n# A\n');
    writeDoc(dir, 'docs/B.md', '---\nid: bbbb0001\ntags: [marine]\n---\n\n# B\n');
    writeEdges(dir, [['aaaa0001', 'bbbb0001', 'references']]);
    const cache = path.join(dir, CACHE_FILE);
    const inputs = () => [snapshotMd(dir), fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8')];
    const before = inputs();

    assert.equal(fs.existsSync(cache), false);
    assert.equal((await query({ dir, relatedTo: a })).length, 2, 'missing: rebuilt');
    assert.ok(fs.existsSync(cache));
    assert.ok(JSON.parse(fs.readFileSync(cache, 'utf8')).fingerprint);

    fs.writeFileSync(a, fs.readFileSync(a, 'utf8').replace('marine', 'desert'));
    const stale = await query({ dir, relatedTo: a });
    assert.deepEqual(
      stale.map((e) => e.edge_type),
      ['references'],
      'stale: keyword-match gone'
    );

    fs.writeFileSync(cache, '{ not json');
    assert.equal((await list({ dir })).length, 2, 'corrupt: rebuilt');
    JSON.parse(fs.readFileSync(cache, 'utf8'));

    fs.writeFileSync(cache, JSON.stringify({ version: 1 }));
    assert.equal((await search({ dir, term: 'B' })).length >= 1, true, 'schema-invalid: rebuilt');

    const after = inputs();
    assert.notDeepEqual(after[0], before[0], 'sanity: this test edited A.md itself');
    assert.equal(after[1], before[1], 'edges.tsv bytes unchanged by reads');
    assert.deepEqual(
      fs.readdirSync(path.join(dir, 'docs/.og')).filter((f) => f.endsWith('.tmp')),
      [],
      'no temp files left behind'
    );
  });
});

test('a same-size edit that keeps the cached mtime is still seen while the mtime is racy', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\ntags: [marine]\n---\n\n# A\n');
    writeDoc(dir, 'docs/B.md', '---\nid: bbbb0001\ntags: [marine]\n---\n\n# B\n');
    // A whole-millisecond mtime, so utimesSync can restore it exactly.
    const stamp = new Date(Math.floor(Date.now()));
    fs.utimesSync(a, stamp, stamp);
    const cache = path.join(dir, CACHE_FILE);
    const recorded = () =>
      JSON.parse(fs.readFileSync(cache, 'utf8')).fingerprint.files['docs/A.md'];

    assert.equal(graph.loadGraph(dir).fromCache, false, 'first read builds the cache');
    const [mtimeMs, size, hash] = recorded();
    assert.equal(mtimeMs, stamp.getTime());
    assert.equal(
      graph.loadGraph(dir).fromCache,
      true,
      'unchanged racy file: hash matches, cache reused'
    );

    // Same size, mtime forced back to the cached value: only the content differs.
    fs.writeFileSync(a, fs.readFileSync(a, 'utf8').replace('marine', 'desert'));
    fs.utimesSync(a, stamp, stamp);
    assert.equal(fs.statSync(a).mtimeMs, mtimeMs);
    assert.equal(fs.statSync(a).size, size);

    const read = graph.loadGraph(dir);
    assert.equal(read.fromCache, false, 'racy mtime: content hash compared, cache rebuilt');
    assert.notEqual(recorded()[2], hash, 'the new cache records the new content hash');
    assert.ok(!read.edges.some((e) => e.edge_type === 'keyword-match'), 'tags diverged');
  });
});

test('a file whose cached mtime is settled is trusted by mtime and size without hashing', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\ntags: [marine]\n---\n\n# A\n');
    writeDoc(dir, 'docs/B.md', '---\nid: bbbb0001\ntags: [marine]\n---\n\n# B\n');
    const old = new Date(Math.floor(Date.now()) - 60_000);
    fs.utimesSync(a, old, old);
    assert.equal(graph.loadGraph(dir).fromCache, false);

    // The same forged edit as above, but on a settled mtime: the fast path skips hashing.
    fs.writeFileSync(a, fs.readFileSync(a, 'utf8').replace('marine', 'desert'));
    fs.utimesSync(a, old, old);
    assert.equal(graph.loadGraph(dir).fromCache, true, 'settled mtime and size: cache trusted');
  });
});

test('a cache from before builtAtMs (version 1) is rebuilt on read', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\n---\n\n# A\n');
    const cache = path.join(dir, CACHE_FILE);
    assert.equal(graph.loadGraph(dir).fromCache, false);
    const current = JSON.parse(fs.readFileSync(cache, 'utf8'));
    delete current.fingerprint.builtAtMs;
    fs.writeFileSync(cache, JSON.stringify({ ...current, version: 1 }));
    assert.equal(graph.loadGraph(dir).fromCache, false, 'old cache shape: rebuilt');
    assert.equal(typeof JSON.parse(fs.readFileSync(cache, 'utf8')).fingerprint.builtAtMs, 'number');
  });
});

test('reads never write Markdown: a doc without an id is reported, not stamped', async () => {
  await withDir(async (dir) => {
    const bare = writeDoc(dir, 'docs/Bare.md', '# Bare\n');
    const rows = await list({ dir });
    assert.deepEqual(rows, []);
    assert.equal(fs.readFileSync(bare, 'utf8'), '# Bare\n');
  });
});

test('check validates edges.tsv and endpoints, and writes no cache', async () => {
  await withDir(async (dir) => {
    writeDoc(
      dir,
      'docs/A.md',
      '---\nid: aaaa0001\ndescription: a\ntags: [a]\ntype: Guide\n---\n\n# A\n'
    );
    writeEdges(dir, [['aaaa0001', 'gone0001', 'references']]);
    const report = await og.check({ dir });
    assert.equal(report.counts.edgeErrors, 1);
    assert.match(report.edgeErrors[0].reason, /unresolved/);
    assert.equal(report.edgeErrors[0].line, 2);
    assert.equal(fs.existsSync(path.join(dir, CACHE_FILE)), false);
    fs.writeFileSync(
      path.join(dir, EDGES_FILE),
      EDGES_HEADER + 'b\ta\treferences\na\tb\treferences\n'
    );
    const bad = await og.check({ dir });
    assert.ok(bad.edgeErrors.some((e) => /order/.test(e.reason)));
  });
});

test('an unresolved endpoint fails a read with a clear error and keeps the usable cache', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\n---\n\n# A\n');
    writeDoc(dir, 'docs/B.md', '---\nid: bbbb0001\n---\n\n# B\n');
    writeEdges(dir, [['aaaa0001', 'bbbb0001', 'references']]);
    await list({ dir });
    const cache = fs.readFileSync(path.join(dir, CACHE_FILE), 'utf8');
    writeEdges(dir, [['aaaa0001', 'zzzz0001', 'references']]);
    await assert.rejects(() => list({ dir }), /unresolved.*zzzz0001/s);
    assert.equal(fs.readFileSync(path.join(dir, CACHE_FILE), 'utf8'), cache);
  });
});

test('a duplicate frontmatter id is an ambiguous endpoint and is rejected', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/A.md', '---\nid: same0001\n---\n\n# A\n');
    writeDoc(dir, 'docs/B.md', '---\nid: same0001\n---\n\n# B\n');
    await assert.rejects(() => list({ dir }), /duplicate id.*same0001/is);
    const report = await og.check({ dir });
    assert.ok(report.edgeErrors.some((e) => /duplicate id/i.test(e.reason)));
  });
});

test('a moved doc with the same id keeps its edges on the next read, with no reindex', async () => {
  await withDir(async (dir) => {
    const a = writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\n---\n\n# A\n');
    writeDoc(dir, 'docs/B.md', '---\nid: bbbb0001\n---\n\n# B\n');
    writeEdges(dir, [['aaaa0001', 'bbbb0001', 'references']]);
    assert.equal((await query({ dir, relatedTo: 'aaaa0001' })).length, 1);
    const moved = path.join(dir, 'docs/Archive/A.md');
    fs.mkdirSync(path.dirname(moved), { recursive: true });
    fs.renameSync(a, moved);
    assert.equal((await query({ dir, relatedTo: 'docs/Archive/A.md' })).length, 1);
    assert.deepEqual(readEdges(dir), [['aaaa0001', 'bbbb0001', 'references']]);
  });
});

// --- GH-42 · legacy gate -----------------------------------------------------

test('legacy SQLite without an authority record blocks every graph command and writes nothing', async () => {
  await withDir(async (dir) => {
    writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\n---\n\n# A\n');
    writeDoc(dir, LEGACY_DB_FILE, 'legacy bytes');
    const before = [snapshotMd(dir), fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8')];
    for (const args of [
      ['build', '--dir', '.'],
      ['reindex', '--dir', '.'],
      ['list', '--dir', '.'],
      ['search', '--dir', '.', '--term', 'A'],
      ['query', '--dir', '.', '--related-to', 'aaaa0001'],
      ['check', '--dir', '.'],
      ['index', '--dir', '.', '--doc', 'docs/A.md'],
      ['migrate', '--dir', '.', '--check'],
      ['resolve-edges', '--dir', '.'],
    ]) {
      const cli = runCli(dir, args);
      assert.equal(cli.status, 1, args[0]);
      assert.match(
        cli.stderr,
        /Run: node <implementation-harness package>\/scripts\/migrate-edges\.mjs --dir \./,
        args[0]
      );
    }
    assert.deepEqual(
      [snapshotMd(dir), fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8')],
      before
    );
    assert.equal(fs.existsSync(path.join(dir, CACHE_FILE)), false);
    writeDoc(dir, AUTHORITY_FILE, '{}\n');
    assert.equal(runCli(dir, ['list', '--dir', '.']).status, 0, 'authority lifts the gate');
  });
});

test('no deployed graph module imports node:sqlite; migrate-edges lives in the package', () => {
  for (const file of fs.readdirSync(here)) {
    if (!file.endsWith('.mjs') || file.endsWith('.test.mjs')) continue;
    assert.doesNotMatch(fs.readFileSync(path.join(here, file), 'utf8'), /node:sqlite/, file);
  }
  assert.equal(fs.existsSync(path.join(here, 'migrate-edges.mjs')), false);
  assert.ok(fs.existsSync(path.join(here, '..', '..', '..', 'scripts', 'migrate-edges.mjs')));
});

// --- GH-42 · real Git merges -------------------------------------------------

/** A Git repo with ten docs, the shipped edge attributes and a sorted base edge list. */
function mergeFixture(dir) {
  const ids = Array.from({ length: 12 }, (_, i) => `id${String(i).padStart(2, '0')}0000`);
  for (const id of ids) writeDoc(dir, `docs/${id}.md`, `---\nid: ${id}\n---\n\n# ${id}\n`);
  fs.copyFileSync(path.join(here, 'gitattributes'), path.join(dir, 'docs/.og/.gitattributes'));
  const base = [];
  for (let i = 0; i < 10; i++) base.push([ids[i], ids[i + 1], 'references']);
  writeEdges(dir, base);
  commitAll(dir, 'base');
  git(dir, ['branch', '-M', 'main']);
  return { ids, base };
}

/** Commit `records` as the branch's edges.tsv. */
function commitEdges(dir, branch, records, from = 'main') {
  git(dir, ['checkout', '-q', '-B', branch, from]);
  writeEdges(dir, records);
  commitAll(dir, branch);
}

/** Run `git merge` in `dir` with the fixture identity; returns the git exit status. */
function gitMerge(dir, args) {
  return spawnSync('git', ['merge', ...args], { cwd: dir, encoding: 'utf8', env: gitEnv() }).status;
}

/** Merge `branch` into main; returns the git exit status. */
function mergeInto(dir, branch) {
  git(dir, ['checkout', '-q', 'main']);
  return gitMerge(dir, ['--no-edit', '-q', branch]);
}

test('git merges edges added on two branches in different places without a conflict', async () => {
  await withDir(async (dir) => {
    const { ids, base } = mergeFixture(dir);
    commitEdges(dir, 'x', [[ids[0], ids[5], 'references'], ...base]);
    commitEdges(dir, 'y', [...base, [ids[9], ids[0], 'references']]);
    assert.equal(mergeInto(dir, 'x'), 0);
    assert.equal(mergeInto(dir, 'y'), 0);
    const merged = readEdges(dir);
    assert.equal(merged.length, base.length + 2);
    assert.equal((await og.check({ dir })).counts.edgeErrors, 0);
  });
});

test('an edge deleted on one branch stays deleted after the merge', async () => {
  await withDir(async (dir) => {
    const { ids, base } = mergeFixture(dir);
    commitEdges(dir, 'x', base.slice(1));
    commitEdges(dir, 'y', [...base, [ids[9], ids[0], 'references']]);
    assert.equal(mergeInto(dir, 'x'), 0);
    assert.equal(mergeInto(dir, 'y'), 0);
    const merged = readEdges(dir);
    assert.ok(!merged.some(([f, t]) => f === base[0][0] && t === base[0][1]), 'deletion kept');
    assert.ok(
      merged.some(([f, t]) => f === ids[9] && t === ids[0]),
      'addition kept'
    );
  });
});

test('same-gap additions conflict, and resolve-edges merges them by edge identity', async () => {
  await withDir(async (dir) => {
    const { ids, base } = mergeFixture(dir);
    commitEdges(dir, 'x', [...base, [ids[4], ids[0], 'references']]);
    commitEdges(dir, 'y', [...base, [ids[4], ids[1], 'references']]);
    assert.equal(mergeInto(dir, 'x'), 0);
    assert.notEqual(mergeInto(dir, 'y'), 0, 'git keeps the overlap as a conflict');
    const resolved = runCli(dir, ['resolve-edges', '--dir', '.']);
    assert.equal(resolved.status, 0, resolved.stderr);
    const merged = readEdges(dir);
    assert.equal(merged.length, base.length + 2);
    assert.deepEqual(
      tsv.parseEdges(fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8')).errors,
      []
    );
  });
});

test('resolve-edges keeps a deletion when the other side left that edge untouched', async () => {
  await withDir(async (dir) => {
    const { ids, base } = mergeFixture(dir);
    commitEdges(dir, 'x', [...base.filter((_, i) => i !== 4), [ids[4], ids[0], 'references']]);
    commitEdges(dir, 'y', [...base, [ids[4], ids[2], 'references']]);
    assert.equal(mergeInto(dir, 'x'), 0);
    if (mergeInto(dir, 'y') !== 0)
      assert.equal(runCli(dir, ['resolve-edges', '--dir', '.']).status, 0);
    const merged = readEdges(dir);
    assert.ok(!merged.some(([f, t]) => f === base[4][0] && t === base[4][1]), 'deletion kept');
    assert.ok(merged.some(([f, t]) => f === ids[4] && t === ids[0]));
    assert.ok(merged.some(([f, t]) => f === ids[4] && t === ids[2]));
  });
});

test('an edge added to a doc deleted on the other branch fails validation after the merge', async () => {
  await withDir(async (dir) => {
    const { ids, base } = mergeFixture(dir);
    git(dir, ['checkout', '-q', '-B', 'x', 'main']);
    fs.rmSync(path.join(dir, `docs/${ids[11]}.md`));
    commitAll(dir, 'drop doc');
    commitEdges(dir, 'y', [...base, [ids[0], ids[11], 'references']]);
    assert.equal(mergeInto(dir, 'x'), 0);
    if (mergeInto(dir, 'y') !== 0) runCli(dir, ['resolve-edges', '--dir', '.']);
    const report = await og.check({ dir });
    assert.ok(
      report.edgeErrors.some((e) => /unresolved/.test(e.reason) && e.reason.includes(ids[11]))
    );
  });
});

test('resolve-edges works when the project root is a subfolder of the Git repository', async () => {
  await withDir(
    async (top) => {
      git(top, ['init', '-q']);
      const dir = path.join(top, 'project');
      writeDoc(dir, EDGES_FILE, EDGES_HEADER);
      const ids = Array.from({ length: 6 }, (_, i) => `sub${i}0000`);
      for (const id of ids) writeDoc(dir, `docs/${id}.md`, `---\nid: ${id}\n---\n\n# ${id}\n`);
      fs.copyFileSync(path.join(here, 'gitattributes'), path.join(dir, 'docs/.og/.gitattributes'));
      const base = [
        [ids[0], ids[1], 'references'],
        [ids[2], ids[3], 'references'],
      ];
      const commit = (message) => {
        git(top, ['add', '-A']);
        git(top, ['commit', '-q', '-m', message]);
      };
      writeEdges(dir, base);
      commit('base');
      git(top, ['branch', '-M', 'main']);
      for (const [branch, extra] of [
        ['x', [ids[1], ids[4], 'references']],
        ['y', [ids[1], ids[5], 'references']],
      ]) {
        git(top, ['checkout', '-q', '-B', branch, 'main']);
        writeEdges(dir, [...base, extra]);
        commit(branch);
      }
      git(top, ['checkout', '-q', 'main']);
      assert.equal(gitMerge(top, ['-q', 'x']), 0);
      assert.equal(gitMerge(top, ['--no-edit', '-q', 'y']), 1, 'y conflicts with x');
      const resolved = runCli(dir, ['resolve-edges', '--dir', '.']);
      assert.equal(resolved.status, 0, resolved.stderr);
      assert.deepEqual(readEdges(dir), [
        [ids[0], ids[1], 'references'],
        [ids[1], ids[4], 'references'],
        [ids[1], ids[5], 'references'],
        [ids[2], ids[3], 'references'],
      ]);
    },
    { seed: false }
  );
});

test('atomicWrite retries a rename that fails for a moment with EPERM/EBUSY/EACCES', () => {
  const dir = scratchDir();
  try {
    const file = path.join(dir, 'out.json');
    let calls = 0;
    const flaky = (from, to) => {
      calls += 1;
      if (calls < 3)
        throw Object.assign(new Error('busy'), { code: calls === 1 ? 'EPERM' : 'EBUSY' });
      fs.renameSync(from, to);
    };
    utils.atomicWrite(file, 'one\n', { rename: flaky, delayMs: 1 });
    assert.equal(calls, 3);
    assert.equal(fs.readFileSync(file, 'utf8'), 'one\n');

    const stuck = () => {
      throw Object.assign(new Error('denied'), { code: 'EACCES' });
    };
    assert.throws(
      () => utils.atomicWrite(file, 'two\n', { rename: stuck, attempts: 3, delayMs: 1 }),
      /denied/
    );
    assert.equal(fs.readFileSync(file, 'utf8'), 'one\n', 'target unchanged after giving up');

    const other = () => {
      throw Object.assign(new Error('gone'), { code: 'ENOENT' });
    };
    assert.throws(() => utils.atomicWrite(file, 'three\n', { rename: other, delayMs: 1 }), /gone/);
    assert.deepEqual(
      fs.readdirSync(dir).filter((f) => f.endsWith('.tmp')),
      [],
      'temp files removed on failure'
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('an empty or unparsable young lock counts as held; once old it is removed as stale', () => {
  const dir = scratchDir();
  try {
    const lock = path.join(dir, constants.LOCK_FILE);
    fs.mkdirSync(path.dirname(lock), { recursive: true });
    fs.writeFileSync(lock, '');
    let ran = false;
    assert.throws(
      () => tsv.withEdgeLock(dir, () => (ran = true), { timeoutMs: 200 }),
      /being taken by another process/
    );
    assert.equal(ran, false, 'an empty young lock is not taken over');
    assert.equal(fs.readFileSync(lock, 'utf8'), '', 'the young lock is left in place');

    const old = new Date(Date.now() - 10_000);
    fs.utimesSync(lock, old, old);
    assert.match(
      tsv.withEdgeLock(dir, () => fs.readFileSync(lock, 'utf8')),
      new RegExp(`^${process.pid}\\n[0-9a-f]{32}\\n$`)
    );
    assert.equal(fs.existsSync(lock), false, 'released');
    assert.deepEqual(
      fs.readdirSync(path.dirname(lock)).filter((f) => f.endsWith('.tmp')),
      [],
      'no temp or tombstone files left'
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('releasing the lock never deletes a lock file that another process now owns', () => {
  const dir = scratchDir();
  try {
    const lock = path.join(dir, constants.LOCK_FILE);
    tsv.withEdgeLock(dir, () => {
      fs.rmSync(lock);
      fs.writeFileSync(lock, '1\n'); // Another holder's lock (PID 1 is always alive).
    });
    assert.equal(fs.readFileSync(lock, 'utf8'), '1\n');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('releasing the lock keeps a newer lock that reuses our inode (Linux inode reuse)', () => {
  const dir = scratchDir();
  try {
    const lock = path.join(dir, constants.LOCK_FILE);
    let ino;
    tsv.withEdgeLock(dir, () => {
      ino = fs.statSync(lock).ino;
      // Rewrite in place: the same inode now holds another holder's lock, as when
      // a file system hands the inode we freed to the next process's lock.
      fs.writeFileSync(lock, '1\nnewer-token\n');
    });
    assert.equal(fs.statSync(lock).ino, ino, 'same inode as our lock');
    assert.equal(fs.readFileSync(lock, 'utf8'), '1\nnewer-token\n', 'the newer lock is kept');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('a lock in the old PID-only format is honoured while its process lives and cleared once dead', () => {
  const dir = scratchDir();
  try {
    const lock = path.join(dir, constants.LOCK_FILE);
    fs.mkdirSync(path.dirname(lock), { recursive: true });
    fs.writeFileSync(lock, '1\n'); // PID 1 is always alive.
    assert.throws(
      () => tsv.withEdgeLock(dir, () => {}, { timeoutMs: 100 }),
      /held by process 1; retry/
    );
    fs.writeFileSync(lock, '999999999\n');
    assert.equal(
      tsv.withEdgeLock(dir, () => 'ran'),
      'ran'
    );
    assert.equal(fs.existsSync(lock), false, 'released');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('writers racing to clear the same stale lock still serialize; every edge survives', async () => {
  await withDir(async (dir) => {
    const ids = Array.from({ length: 7 }, (_, i) => `race${i}000`);
    for (const id of ids) writeDoc(dir, `docs/${id}.md`, `---\nid: ${id}\n---\n\n# ${id}\n`);
    await build({ dir });
    fs.writeFileSync(path.join(dir, constants.LOCK_FILE), '999999999\n');
    const writers = ids
      .slice(1)
      .map((id) =>
        runCliAsync(dir, [
          'index',
          '--dir',
          '.',
          '--doc',
          `docs/${ids[0]}.md`,
          '--edge',
          'references',
          '--to',
          `docs/${id}.md`,
        ])
      );
    for (const result of await Promise.all(writers)) assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(
      readEdges(dir),
      ids.slice(1).map((id) => [ids[0], id, 'references'])
    );
    assert.equal(fs.existsSync(path.join(dir, constants.LOCK_FILE)), false);
  });
});

test('a changed tool module makes the next read rebuild the cache', async () => {
  await withDir(async (dir) => {
    const og = path.join(dir, 'docs/.og');
    for (const file of fs.readdirSync(here))
      if (file.endsWith('.mjs') && !file.endsWith('.test.mjs'))
        fs.copyFileSync(path.join(here, file), path.join(og, file));
    writeDoc(dir, 'docs/A.md', '---\nid: aaaa0001\n---\n\n# A\n');
    const read = () =>
      spawnSync('node', ['docs/.og/cli.mjs', 'list', '--dir', '.'], { cwd: dir, encoding: 'utf8' });
    const cache = path.join(dir, CACHE_FILE);
    const fingerprint = () => JSON.parse(fs.readFileSync(cache, 'utf8')).fingerprint.tool;

    assert.equal(read().status, 0);
    const first = fingerprint();
    assert.match(first, /^[0-9a-f]{64}$/);
    const stamp = fs.statSync(cache).mtimeMs;
    assert.equal(read().status, 0);
    assert.equal(fs.statSync(cache).mtimeMs, stamp, 'unchanged tool: cache reused');

    fs.appendFileSync(path.join(og, 'edges.mjs'), '\n// patched rule\n');
    assert.equal(read().status, 0);
    assert.notEqual(fingerprint(), first, 'patched module: cache rebuilt with a new tool hash');

    const second = fingerprint();
    fs.writeFileSync(path.join(og, 'extra.test.mjs'), '// a test file is not tool code\n');
    assert.equal(read().status, 0);
    assert.equal(fingerprint(), second, 'test files do not count');
  });
});

test('typeFor() types nested and flat Non-Functional Concerns docs as Non-Functional Requirements, not a Containers near-miss', () => {
  const hld = 'docs/Target Architecture (HLD)/v1';
  const NFR = 'Non-Functional Requirements';
  assert.equal(typeFor(`${hld}/Non-Functional Concerns/Well Architected/Reliability.md`), NFR);
  assert.equal(typeFor(`${hld}/Non-Functional Concerns/Web/Accessibility.md`), NFR);
  assert.equal(
    typeFor(`${hld}/Non-Functional Concerns/Requirements.md`),
    NFR,
    'flat legacy layout'
  );
  assert.notEqual(typeFor(`${hld}/Containers/Non-Functional Concerns.md`), NFR);
});
