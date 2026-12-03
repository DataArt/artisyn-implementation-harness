// Shared site adapter: turns the operational graph (in-scope Markdown plus
// docs/.og/edges.tsv) into the public JSON each dogfood site renders. Read-only:
// it calculates the graph without the CLI's JSON cache and never writes Markdown,
// edges.tsv or the cache. Repo-local; not part of the harness payload.
//
//   node scripts/ci/graph-json.mjs --view web-docs|dogfood --out <file> [--dir <project root>]
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { calculateGraph } from '../../docs/.og/graph.mjs';
import { ALL_EDGE_TYPES, AUTHORED_EDGE_TYPES } from '../../docs/.og/constants.mjs';

/** Version of the public shape. Browsers refuse any other value. */
export const SCHEMA_VERSION = 1;

const VIEWS = ['web-docs', 'dogfood'];
const DOC_FIELDS = ['id', 'path', 'tier', 'title'];
const WEB_EDGE_FIELDS = ['edge_type', 'from_id', 'to_id'];

/** A repository-relative Markdown path under docs/, with no scheme or traversal. */
function safeDocPath(p, { relative }) {
  if (typeof p !== 'string' || !p.endsWith('.md') || p.includes('\\') || p.includes('://'))
    return false;
  const parts = p.split('/');
  if (parts.some((part) => part === '..' || part === '.' || part === '')) return false;
  return relative ? !p.startsWith('docs/') : p.startsWith('docs/');
}

/** Short content hash of the projection body, so pages can pin the data they were built with. */
function revisionOf(body) {
  return createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 16);
}

/** Calculate the graph, failing on the same input errors a CLI read fails on. */
function graphFor(dir) {
  const graph = calculateGraph(path.resolve(dir));
  const errors = graph.problems.edgeErrors;
  if (errors.length)
    throw new Error(
      `Graph inputs are invalid:\n  ${errors.map((e) => (e.line ? `line ${e.line}: ${e.reason}` : e.reason)).join('\n  ')}`
    );
  return graph;
}

function projectWebDocs(graph) {
  const docs = graph.docs.map(({ id, tier, path: p, title }) => ({ id, tier, path: p, title }));
  const published = new Set(docs.map((d) => d.id));
  const edges = graph.edges
    .filter((e) => published.has(e.from_id) && published.has(e.to_id))
    .map(({ from_id, to_id, edge_type }) => ({ from_id, to_id, edge_type }));
  const body = { docs, edges };
  return { schemaVersion: SCHEMA_VERSION, revision: revisionOf(body), ...body };
}

function projectDogfood(graph) {
  const nodes = graph.docs.map((d) => ({
    id: d.id,
    tier: d.tier ?? 'Other',
    title: d.title || path.posix.basename(d.path, '.md'),
    path: d.path.replace(/^docs\//, ''),
  }));
  const indexed = new Set(nodes.map((n) => n.id));
  const edges = graph.edges
    .filter((e) => e.derived === 0 && indexed.has(e.from_id) && indexed.has(e.to_id))
    .map((e) => [e.from_id, e.to_id, e.edge_type]);
  const body = { nodes, edges };
  return { schemaVersion: SCHEMA_VERSION, revision: revisionOf(body), ...body };
}

/**
 * Check a projection against the public contract: exact fields, unique node
 * ids, known edge types, endpoints among the published nodes, safe paths.
 * Throws on the first problem.
 */
export function validateProjection(view, data) {
  const fail = (message) => {
    throw new Error(`${view} graph projection: ${message}`);
  };
  if (!VIEWS.includes(view)) fail(`unknown view (expected ${VIEWS.join(' or ')})`);
  if (data?.schemaVersion !== SCHEMA_VERSION)
    fail(`schema version ${data?.schemaVersion} is not ${SCHEMA_VERSION}`);
  if (typeof data.revision !== 'string' || !/^[0-9a-f]{16}$/.test(data.revision))
    fail('missing or malformed revision');
  const nodes = view === 'web-docs' ? data.docs : data.nodes;
  if (!Array.isArray(nodes) || !Array.isArray(data.edges)) fail('nodes and edges must be arrays');
  const ids = new Set();
  for (const node of nodes) {
    const keys = Object.keys(node).sort();
    if (keys.join() !== DOC_FIELDS.join()) fail(`unexpected node field set: ${keys.join(', ')}`);
    if (typeof node.id !== 'string' || !node.id) fail('a node has no id');
    if (ids.has(node.id)) fail(`duplicate node id ${node.id}`);
    ids.add(node.id);
    if (!safeDocPath(node.path, { relative: view === 'dogfood' }))
      fail(`unsafe or malformed path for ${node.id}: ${node.path}`);
    for (const field of ['tier', 'title'])
      if (node[field] !== null && typeof node[field] !== 'string')
        fail(`${field} of ${node.id} must be text`);
  }
  const allowed = view === 'web-docs' ? ALL_EDGE_TYPES : AUTHORED_EDGE_TYPES;
  const seenEdges = new Set();
  for (const edge of data.edges) {
    let from, to, type;
    if (view === 'web-docs') {
      const keys = Object.keys(edge).sort();
      if (keys.join() !== WEB_EDGE_FIELDS.join())
        fail(`unexpected edge field set: ${keys.join(', ')}`);
      ({ from_id: from, to_id: to, edge_type: type } = edge);
    } else {
      if (!Array.isArray(edge) || edge.length !== 3)
        fail('a dogfood edge must be [from, to, type]');
      [from, to, type] = edge;
    }
    if (!allowed.includes(type)) fail(`unknown edge type ${type}`);
    if (!ids.has(from) || !ids.has(to)) fail(`edge ${from} → ${to} points at an unpublished node`);
    const key = `${from}\t${to}\t${type}`;
    if (seenEdges.has(key)) fail(`duplicate edge ${from} → ${to} (${type})`);
    seenEdges.add(key);
  }
  const body =
    view === 'web-docs'
      ? { docs: data.docs, edges: data.edges }
      : { nodes: data.nodes, edges: data.edges };
  if (revisionOf(body) !== data.revision) fail('revision does not match the content');
  return data;
}

/**
 * The validated public JSON for one view.
 * @param {'web-docs'|'dogfood'} view
 * @param {{dir?: string}} [opts] Project root; defaults to the working directory.
 */
export function buildProjection(view, { dir = '.' } = {}) {
  if (!VIEWS.includes(view))
    throw new Error(`Unknown --view ${view} (expected ${VIEWS.join(' or ')})`);
  const graph = graphFor(dir);
  const data = view === 'web-docs' ? projectWebDocs(graph) : projectDogfood(graph);
  return validateProjection(view, data);
}

/** Write via a same-directory temp file and rename, so readers never see half a file. */
function writeAtomic(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = path.join(
    path.dirname(file),
    `.${path.basename(file)}.${randomBytes(4).toString('hex')}.tmp`
  );
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { values } = parseArgs({
      options: {
        view: { type: 'string' },
        out: { type: 'string' },
        dir: { type: 'string', default: '.' },
      },
    });
    if (!values.view || !values.out)
      throw new Error('Usage: graph-json.mjs --view web-docs|dogfood --out <file> [--dir <root>]');
    const data = buildProjection(values.view, { dir: values.dir });
    writeAtomic(path.resolve(values.out), JSON.stringify(data) + '\n');
    const count = values.view === 'web-docs' ? data.docs.length : data.nodes.length;
    console.log(
      `${values.out}: ${count} docs, ${data.edges.length} edges, revision ${data.revision}`
    );
  } catch (error) {
    console.error(`graph-json: ${error.message}`);
    process.exitCode = 1;
  }
}
