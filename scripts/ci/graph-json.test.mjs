import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildProjection, validateProjection, SCHEMA_VERSION } from './graph-json.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, 'graph-json.mjs');
const HEADER = 'from_id\tto_id\tedge_type\n';

function writeDoc(root, rel, content) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

/** A small project: three docs, one HLD container (a mirrors placeholder edge), two authored edges. */
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'graph-json-'));
  writeDoc(root, 'docs/.og/og.config.json', '{"productDir": "docs/Harness"}\n');
  writeDoc(
    root,
    'docs/Harness/A.md',
    '---\nid: aaaa0001\ntitle: <script>alert(1)</script>\ntags: [graph]\n---\n\n# A\n'
  );
  writeDoc(
    root,
    'docs/Harness/B.md',
    '---\nid: bbbb0001\ntags: [graph]\n---\n\n# B title from heading\n'
  );
  writeDoc(
    root,
    'docs/Target Architecture (HLD)/v1/Containers/Web.md',
    '---\nid: web00001\n---\n\n# Web\n'
  );
  writeDoc(root, 'docs/Stories/[GH-1] X/impl/0-intent.md', '---\nid: stor0001\n---\n\n# Intent\n');
  writeDoc(
    root,
    'docs/.og/edges.tsv',
    HEADER + 'aaaa0001\tbbbb0001\treferences\nstor0001\tweb00001\tstory-to-hld\n'
  );
  return root;
}

function inputs(root) {
  const out = {};
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else out[path.relative(root, full)] = fs.readFileSync(full, 'utf8');
    }
  };
  walk(path.join(root, 'docs'));
  return out;
}

test('web-docs projection: allowlisted fields, authored and derived edges between published docs only', () => {
  const root = fixture();
  const data = buildProjection('web-docs', { dir: root });
  assert.equal(data.schemaVersion, SCHEMA_VERSION);
  assert.match(data.revision, /^[0-9a-f]{16}$/);
  for (const doc of data.docs)
    assert.deepEqual(Object.keys(doc).sort(), ['id', 'path', 'tier', 'title']);
  for (const edge of data.edges)
    assert.deepEqual(Object.keys(edge).sort(), ['edge_type', 'from_id', 'to_id']);
  const types = data.edges.map((e) => e.edge_type).sort();
  assert.deepEqual(types, ['keyword-match', 'references', 'story-to-hld']);
  assert.ok(
    !data.edges.some((e) => e.to_id.startsWith('lld-folder:')),
    'placeholders stay internal'
  );
  assert.ok(data.docs.every((d) => d.path.startsWith('docs/') && d.path.endsWith('.md')));
});

test('dogfood projection: authored edges only, as triples, paths relative to docs/ with title and tier fallbacks', () => {
  const root = fixture();
  const data = buildProjection('dogfood', { dir: root });
  assert.equal(data.schemaVersion, SCHEMA_VERSION);
  assert.match(data.revision, /^[0-9a-f]{16}$/);
  for (const node of data.nodes)
    assert.deepEqual(Object.keys(node).sort(), ['id', 'path', 'tier', 'title']);
  assert.deepEqual(data.edges, [
    ['aaaa0001', 'bbbb0001', 'references'],
    ['stor0001', 'web00001', 'story-to-hld'],
  ]);
  const web = data.nodes.find((n) => n.id === 'web00001');
  assert.equal(web.path, 'Target Architecture (HLD)/v1/Containers/Web.md');
  assert.equal(web.tier, 'HLD');
  assert.equal(data.nodes.find((n) => n.id === 'bbbb0001').title, 'B title from heading');
});

test('unsafe titles stay plain strings; the adapter never builds HTML', () => {
  const data = buildProjection('web-docs', { dir: fixture() });
  assert.equal(data.docs.find((d) => d.id === 'aaaa0001').title, '<script>alert(1)</script>');
});

test('the revision is stable for the same inputs and changes when an input changes', () => {
  const root = fixture();
  const first = buildProjection('web-docs', { dir: root });
  assert.deepEqual(buildProjection('web-docs', { dir: root }), first);
  writeDoc(root, 'docs/.og/edges.tsv', HEADER + 'aaaa0001\tbbbb0001\treferences\n');
  assert.notEqual(buildProjection('web-docs', { dir: root }).revision, first.revision);
});

test('a build leaves every input byte unchanged and writes no cache', () => {
  const root = fixture();
  const before = inputs(root);
  buildProjection('web-docs', { dir: root });
  buildProjection('dogfood', { dir: root });
  assert.deepEqual(inputs(root), before);
});

test('invalid graph inputs fail the projection', () => {
  const root = fixture();
  writeDoc(root, 'docs/.og/edges.tsv', HEADER + 'aaaa0001\tzzzz0001\treferences\n');
  assert.throws(() => buildProjection('web-docs', { dir: root }), /zzzz0001/);
  writeDoc(root, 'docs/Harness/C.md', '---\nid: aaaa0001\n---\n\n# Duplicate\n');
  assert.throws(() => buildProjection('dogfood', { dir: root }), /duplicate id/i);
});

for (const [name, mutate, reason] of [
  ['a duplicate node id', (d) => d.docs.push({ ...d.docs[0] }), /duplicate/],
  [
    'an edge to an unpublished node',
    (d) =>
      d.edges.push({ from_id: d.docs[0].id, to_id: 'lld-folder:Web', edge_type: 'mirrors-gap' }),
    /unpublished/,
  ],
  [
    'an unknown edge type',
    (d) => d.edges.push({ from_id: d.docs[0].id, to_id: d.docs[1].id, edge_type: 'links' }),
    /type/,
  ],
  ['an external path', (d) => (d.docs[0].path = 'https://example.com/x.md'), /path/],
  ['a traversing path', (d) => (d.docs[0].path = 'docs/../secret.md'), /path/],
  ['an extra field', (d) => (d.docs[0].description = 'x'), /field/],
  ['a duplicate edge', (d) => d.edges.push({ ...d.edges[0] }), /duplicate edge/],
  ['a wrong schema version', (d) => (d.schemaVersion = 99), /schema/],
]) {
  test(`validation rejects ${name}`, () => {
    const data = buildProjection('web-docs', { dir: fixture() });
    mutate(data);
    assert.throws(() => validateProjection('web-docs', data), reason);
  });
}

test('the CLI writes the projection to --out atomically and twice gives identical bytes', () => {
  const root = fixture();
  const out = path.join(root, 'out', 'graph.json');
  for (let i = 0; i < 2; i++) {
    const run = spawnSync('node', [cli, '--view', 'dogfood', '--dir', root, '--out', out], {
      encoding: 'utf8',
    });
    assert.equal(run.status, 0, run.stderr);
  }
  const first = fs.readFileSync(out, 'utf8');
  assert.equal(JSON.parse(first).schemaVersion, SCHEMA_VERSION);
  spawnSync('node', [cli, '--view', 'dogfood', '--dir', root, '--out', out]);
  assert.equal(fs.readFileSync(out, 'utf8'), first);
  assert.deepEqual(fs.readdirSync(path.dirname(out)), ['graph.json']);
});
