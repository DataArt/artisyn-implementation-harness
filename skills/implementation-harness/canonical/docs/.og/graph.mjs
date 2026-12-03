// The calculated graph: nodes from in-scope Markdown frontmatter, authored edges
// from `edges.tsv`, derived edges from the rules in `edges.mjs`. `calculateGraph`
// is read-only; `loadGraph` adds the ignored, fingerprint-checked JSON cache.
// See `02 Storage and Build Model.md`, "JSON cache" and "Graph model".
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  need,
  atomicWrite,
  walkMarkdownFiles,
  readIgnoreList,
  parseFrontmatter,
  toPosixRelative,
  inScope,
} from './utils.mjs';
import { loadConfig, rowValues, tierOf } from './docs.mjs';
import { computeMirrors, computeKeywordMatches } from './edges.mjs';
import { readEdgesFile, canonicalEdges, compareEdges } from './tsv.mjs';
import {
  CACHE_FILE,
  CONFIG_FILE,
  EDGES_FILE,
  LEGACY_DB_FILE,
  AUTHORITY_FILE,
  LLD_ROOT,
} from './constants.mjs';

/** Bump when a derived rule or a node field changes, so every cache rebuilds. */
export const GRAPH_RULES_VERSION = 1;

/** Shape version of the JSON cache file. 2 adds `fingerprint.builtAtMs`. */
const CACHE_VERSION = 2;

/**
 * A file whose recorded mtime is not at least this much older than the moment
 * its fingerprint was taken is "racy": an edit in the same clock tick keeps the
 * same mtime (Linux uses a coarse kernel clock; FAT and some network file
 * systems keep 2-second times). Racy files are compared by content hash.
 */
const RACY_WINDOW_MS = 2000;

/** Errors in the graph inputs: the command fails, inputs and any usable cache stay as they are. */
export class GraphInputError extends Error {}

/**
 * Refuse to run while the legacy SQLite graph is present and no migration
 * authority record exists: until the package's `migrate-edges` verifies the export, the
 * SQLite file still holds the project's only authored edges.
 */
export function assertMigrated(root) {
  const legacy = path.join(root, LEGACY_DB_FILE);
  need(
    !fs.existsSync(legacy) || fs.existsSync(path.join(root, AUTHORITY_FILE)),
    `${LEGACY_DB_FILE} is present and ${AUTHORITY_FILE} is not. ` +
      'Graph commands are blocked until the authored edges move to edges.tsv. ' +
      'Run: node <implementation-harness package>/scripts/migrate-edges.mjs --dir .'
  );
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

/** Hash of a file's bytes, or null when it is absent. */
function hashFile(file) {
  return fs.existsSync(file) ? sha256(fs.readFileSync(file)) : null;
}

/** This tool's own folder: the deployed `docs/.og/` holding graph.mjs. */
const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));

let toolHash = null;

/**
 * Hash of the tool's code: every `*.mjs` in its own folder except tests, by
 * name and bytes. A patched module changes it, so the next read rebuilds the
 * cache even when GRAPH_RULES_VERSION was not bumped. Computed once per process.
 */
export function toolFingerprint() {
  if (toolHash) return toolHash;
  const hash = createHash('sha256');
  const modules = fs
    .readdirSync(TOOL_DIR)
    .filter((name) => name.endsWith('.mjs') && !name.endsWith('.test.mjs'))
    .sort();
  for (const name of modules) {
    hash.update(`${name}\0`);
    hash.update(fs.readFileSync(path.join(TOOL_DIR, name)));
    hash.update('\0');
  }
  toolHash = hash.digest('hex');
  return toolHash;
}

/** Top-level LLD folder names: mirrors edges depend on which ones exist. */
function lldFolders(root) {
  const dir = path.join(root, LLD_ROOT);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/**
 * The cheap half of the fingerprint: every Markdown path under `docs/` with
 * its mtime and size, plus the small inputs, hashed. Markdown contents are not
 * read. `builtAtMs` is the clock before any input is read, for the racy rule.
 */
function statInputs(root) {
  const builtAtMs = Date.now();
  const files = {};
  for (const file of walkMarkdownFiles(path.join(root, 'docs'))) {
    const stat = fs.statSync(file);
    files[toPosixRelative(root, file)] = [stat.mtimeMs, stat.size];
  }
  return {
    rules: GRAPH_RULES_VERSION,
    tool: toolFingerprint(),
    config: hashFile(path.join(root, CONFIG_FILE)),
    ogignore: hashFile(path.join(root, 'docs/.ogignore')),
    edges: hashFile(path.join(root, EDGES_FILE)),
    lld: sha256(lldFolders(root).join('\n')),
    builtAtMs,
    files,
  };
}

/** Add each file's content hash to a stat fingerprint. */
function withContentHashes(root, stats) {
  const files = {};
  for (const [rel, [mtimeMs, size]] of Object.entries(stats.files))
    files[rel] = [mtimeMs, size, hashFile(path.join(root, rel))];
  return { ...stats, files };
}

/**
 * Whether the cached fingerprint still describes the inputs. Paths and the
 * small inputs (all content hashes) must match exactly. A Markdown file is
 * trusted by mtime and size only when its recorded mtime is safely older than
 * the cached `builtAtMs` (Git's racily-clean rule); otherwise, or when its mtime
 * or size changed, it is hashed and still matches when its bytes are the same.
 */
function fresh(root, cached, stats) {
  for (const key of ['rules', 'tool', 'config', 'ogignore', 'edges', 'lld'])
    if (cached[key] !== stats[key]) return false;
  const paths = Object.keys(stats.files);
  if (paths.length !== Object.keys(cached.files).length) return false;
  for (const rel of paths) {
    const before = cached.files[rel];
    if (!Array.isArray(before)) return false;
    const [mtimeMs, size] = stats.files[rel];
    const settled = before[0] < cached.builtAtMs - RACY_WINDOW_MS;
    if (settled && before[0] === mtimeMs && before[1] === size) continue;
    if (before[2] !== hashFile(path.join(root, rel))) return false;
  }
  return true;
}

/**
 * Calculate the graph from the project's inputs. Never writes anything.
 * @param {string} dir Project root.
 * @param {{authored?: {from_id: string, to_id: string, edge_type: string}[], allowLegacy?: boolean}} [opts]
 *   `authored` replaces `edges.tsv` (migration staging); `allowLegacy` skips the
 *   legacy gate (only `migrate-edges` passes it).
 * @returns {{docs: import('./docs.mjs').DocRow[], edges: {from_id: string, to_id: string, edge_type: string, derived: number}[],
 *   problems: {edgeErrors: {line: number|null, reason: string}[], frontmatterErrors: object[],
 *   scopeViolations: {path: string, rule: string}[], unindexed: string[], skipped: object[]}}}
 */
export function calculateGraph(dir, { authored, allowLegacy = false } = {}) {
  const root = path.resolve(dir);
  if (!allowLegacy) assertMigrated(root);
  const config = loadConfig(root);
  const ignore = readIgnoreList(path.join(root, 'docs'));
  const problems = {
    edgeErrors: [],
    frontmatterErrors: [],
    scopeViolations: [],
    unindexed: [],
    skipped: [],
  };

  let records;
  if (authored) records = authored.map((e, i) => ({ ...e, line: i + 2 }));
  else {
    const file = readEdgesFile(root);
    problems.edgeErrors.push(...file.errors);
    records = file.edges;
  }

  const nodes = [];
  const outOfScope = [];
  for (const file of walkMarkdownFiles(path.join(root, 'docs'))) {
    const relPath = toPosixRelative(root, file);
    const scope = inScope(relPath, ignore);
    // An `.ogignore` match is skipped silently, even when the file still has an id.
    if (!scope.ok && scope.rule === 'ogignore') continue;
    const { data, body, errors } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    if (!scope.ok) {
      if (!data.id) continue;
      problems.scopeViolations.push({ path: relPath, rule: scope.rule });
      outOfScope.push({ id: String(data.id), relPath, data, body });
      continue;
    }
    for (const error of errors) problems.frontmatterErrors.push({ path: relPath, ...error });
    if (!data.id) {
      problems.unindexed.push(relPath);
      continue;
    }
    nodes.push({ id: String(data.id), relPath, data, body });
  }
  // An out-of-scope file that still carries an id stays a node until a writer
  // removes the id, so its authored edges are not silently orphaned.
  nodes.push(...outOfScope);

  const docs = nodes
    .map(({ id, relPath, data, body }) => {
      const values = rowValues(data, body);
      return {
        id,
        tier: tierOf(relPath, config)?.tier ?? null,
        type: values.type,
        path: relPath,
        title: values.title,
        description: values.description,
        tags: values.tags,
        created_at: values.created_at,
        modified_at: values.modified_at,
      };
    })
    .sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)));

  const byId = new Map();
  for (const doc of docs) {
    if (!byId.has(doc.id)) byId.set(doc.id, []);
    byId.get(doc.id).push(doc.path);
  }
  for (const [id, paths] of byId)
    if (paths.length > 1)
      problems.edgeErrors.push({
        line: null,
        reason: `duplicate id ${id} in ${paths.join(', ')}: an ambiguous edge endpoint; give one doc a new id`,
      });

  const edges = [];
  for (const record of records) {
    const missing = [record.from_id, record.to_id].filter((id) => !byId.has(id));
    if (missing.length) {
      problems.edgeErrors.push({
        line: record.line,
        reason: `unresolved endpoint ${missing.join(', ')} in ${EDGES_FILE}; no in-scope doc carries that id (run reindex to prune a deleted doc's edges)`,
      });
      continue;
    }
    edges.push({
      from_id: record.from_id,
      to_id: record.to_id,
      edge_type: record.edge_type,
      derived: 0,
    });
  }

  const byPath = new Map(docs.map((doc) => [doc.path, doc]));
  const { edges: mirrors, skipped } = computeMirrors(root);
  problems.skipped.push(...skipped);
  const derived = [];
  for (const edge of mirrors) {
    const from = byPath.get(edge.fromPath);
    if (from)
      derived.push({ from_id: from.id, to_id: edge.toPlaceholder, edge_type: edge.edgeType });
  }
  for (const { fromId, toId } of computeKeywordMatches(docs))
    derived.push({ from_id: fromId, to_id: toId, edge_type: 'keyword-match' });
  edges.push(...canonicalEdges(derived).map((e) => ({ ...e, derived: 1 })));
  edges.sort((a, b) => a.derived - b.derived || compareEdges(a, b));

  return { docs, edges, problems };
}

/** The problems that make a graph unusable for reads. */
function fatal(problems) {
  return problems.edgeErrors;
}

/** Throw a GraphInputError listing each fatal problem. */
function assertUsable(problems) {
  const errors = fatal(problems);
  if (!errors.length) return;
  const lines = errors.map((e) => (e.line ? `line ${e.line}: ${e.reason}` : e.reason));
  throw new GraphInputError(`Graph inputs are invalid:\n  ${lines.join('\n  ')}`);
}

/** Parse the cache file; null when missing, unparsable or the wrong shape. */
function readCache(root) {
  const file = path.join(root, CACHE_FILE);
  if (!fs.existsSync(file)) return null;
  try {
    const cache = JSON.parse(fs.readFileSync(file, 'utf8'));
    const ok =
      cache?.version === CACHE_VERSION &&
      cache.fingerprint &&
      typeof cache.fingerprint.builtAtMs === 'number' &&
      typeof cache.fingerprint.files === 'object' &&
      Array.isArray(cache.docs) &&
      Array.isArray(cache.edges);
    return ok ? cache : null;
  } catch {
    return null;
  }
}

/** The docs of the last cache, fresh or not: what a reindex prunes against. */
export function previousDocs(dir) {
  return readCache(path.resolve(dir))?.docs ?? [];
}

/**
 * The graph for a read: the JSON cache when its fingerprint matches the inputs,
 * otherwise a fresh calculation written back atomically. Invalid inputs throw a
 * GraphInputError and leave any existing cache in place.
 * @param {string} dir Project root.
 * @param {{writeCache?: boolean}} [opts] `false` calculates without touching the cache.
 */
export function loadGraph(dir, { writeCache = true } = {}) {
  const root = path.resolve(dir);
  assertMigrated(root);
  need(
    fs.existsSync(path.join(root, EDGES_FILE)),
    `${EDGES_FILE} is missing. Only launch creates it; restore it from Git, or run launch for a new project.`
  );
  const cached = readCache(root);
  const before = statInputs(root);
  if (cached && fresh(root, cached.fingerprint, before))
    return { docs: cached.docs, edges: cached.edges, fromCache: true };
  for (let attempt = 0; attempt < 3; attempt++) {
    const stats = attempt === 0 ? before : statInputs(root);
    const fingerprint = withContentHashes(root, stats);
    const graph = calculateGraph(root);
    assertUsable(graph.problems);
    if (!writeCache) return { docs: graph.docs, edges: graph.edges, fromCache: false };
    const after = statInputs(root);
    if (!fresh(root, fingerprint, after)) continue; // Inputs changed while building: retry.
    atomicWrite(
      path.join(root, CACHE_FILE),
      JSON.stringify({
        version: CACHE_VERSION,
        fingerprint,
        docs: graph.docs,
        edges: graph.edges,
      }) + '\n'
    );
    return { docs: graph.docs, edges: graph.edges, fromCache: false };
  }
  throw new GraphInputError('Graph inputs kept changing while the cache was rebuilt; retry.');
}
