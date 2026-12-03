#!/usr/bin/env node
// Operational-graph tool: a deterministic knowledge graph over the repo's doc
// tiers. CLI entry (parseArgs, dispatch map, mirrors timing.mjs's own shape) and
// the programmatic module imported by lifecycle skills and the site builds.
// Zero runtime dependencies. Nodes come from Markdown frontmatter, authored edges
// from `edges.tsv` (tsv.mjs), the calculated graph from graph.mjs and its JSON
// cache. This file is orchestration only — it operates on a DocsStore and an
// EdgesStore instance and writes edges only through tsv.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { AUTHORED_EDGE_TYPES, OKF_VERSION, CONFIG_FILE, EDGES_FILE } from './constants.mjs';
import {
  need,
  atomicWrite,
  walkMarkdownFiles,
  readIgnoreList,
  toPosixRelative,
  inScope,
  parseFrontmatter,
  parseIndexBullets,
  resolveLink,
  linkTargetExists,
  writeFrontmatter,
  normalizeText,
  splitFrontmatter,
  isContentBearing,
  isLinkBullet,
  isHeading,
  fencedLines,
  encodeLinkPath,
  firstHeading,
} from './utils.mjs';
import { DocsStore, loadConfig, configFrom, tierRoots, typeFor } from './docs.mjs';
import { EdgesStore } from './edges.mjs';
import { assertMigrated, calculateGraph, loadGraph, previousDocs } from './graph.mjs';
import {
  readEdgesFile,
  updateEdges,
  edgeKey,
  parseEdges,
  mergeEdges,
  serializeEdges,
  withEdgeLock,
  edgesPath,
} from './tsv.mjs';

/** The folder this tool lives in (`<project>/docs/.og`). */
const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));

/** The VitePress home. `check` never reports it and `migrate` never touches it. */
const DOCS_HOME = 'docs/index.md';

/** @returns {boolean} Whether a POSIX path is an `index.md` navigation page, by its name. */
function isIndexPage(relPath) {
  return path.posix.basename(relPath).toLowerCase() === 'index.md';
}

/** `--dir` must be the project root, never `docs/` or `docs/.og/` themselves. */
function projectRoot(dir) {
  const root = path.resolve(dir);
  need(
    root !== TOOL_DIR && root !== path.dirname(TOOL_DIR) && path.basename(root) !== '.og',
    `--dir must be the project root (the folder that contains docs/), not docs/ or docs/.og/ (got "${dir}")`
  );
  return root;
}

/**
 * The graph at `dir` as a `{ docs, edges }` store pair. Reads (`read: true`)
 * go through the JSON cache and fail on invalid inputs; authoring commands
 * calculate the graph fresh, so they can still repair it. Both refuse while
 * the legacy SQLite graph is unmigrated, and both need `edges.tsv`.
 * @param {string} dir
 * @param {{read?: boolean}} [opts]
 * @returns {{root: string, config: import('./docs.mjs').ProjectConfig, docs: DocsStore, edges: EdgesStore}}
 */
export function openStore(dir, { read = false } = {}) {
  const root = projectRoot(dir);
  assertMigrated(root);
  readEdgesFile(root);
  const graph = read ? loadGraph(root) : calculateGraph(root);
  const config = loadConfig(root);
  return {
    root,
    config,
    docs: new DocsStore(graph.docs, config),
    edges: new EdgesStore(graph.edges),
  };
}

/**
 * Assign/confirm a doc's ID via `DocsStore.assign()` and, when `--edge` is
 * given, add the authored edge to `edges.tsv`. The edge type and the `--to`
 * scope are checked before `assign()`, so an out-of-scope target never leaves
 * an ID behind on `--doc`. A `--to` that is in scope but not indexed is still
 * checked after `assign()`; that side effect is harmless, since assignment is
 * additive-only and safe to retry.
 * @param {{dir: string, doc: string, id?: string, edge?: string, to?: string}} opts
 */
export async function index({ dir, doc, id, edge, to }) {
  let relTo;
  if (edge) {
    need(
      AUTHORED_EDGE_TYPES.includes(edge),
      `Unknown edge type: ${edge} (expected one of ${AUTHORED_EDGE_TYPES.join(', ')})`
    );
    need(to, '--edge requires --to');
    relTo = toPosixRelative(dir, path.isAbsolute(to) ? to : path.join(dir, to));
    const scope = inScope(relTo, readIgnoreList(path.join(dir, 'docs')));
    need(scope.ok, scope.message);
  }
  const { root, config, docs } = openStore(dir);
  const absDoc = path.isAbsolute(doc) ? doc : path.join(dir, doc);
  const relDoc = toPosixRelative(dir, absDoc);
  const configured = config.rawProductDir;
  need(
    !(config.invalidConfig && configured && relDoc.startsWith(configured + '/')),
    `invalidConfig: ${config.invalidConfig?.reason}; fix docs/.og/og.config.json before indexing ${relDoc}`
  );
  const assigned = docs.assign(dir, absDoc, { id, stampType: true });
  if (edge) {
    const toRow = need(docs.findByPath(relTo), `--to target is not indexed: ${relTo}`);
    const added = { from_id: assigned.id, to_id: toRow.id, edge_type: edge };
    updateEdges(root, (records) => [...records, added]);
  }
  return assigned;
}

/**
 * Retract a specific authored edge from `edges.tsv` — the review/stale-edge
 * cleanup path (`reindex-graph.md`'s Step 2c). Both `doc` and `to` must already
 * be indexed; a no-op if the edge is already gone.
 * @param {{dir: string, doc: string, edge: string, to: string}} opts
 */
export async function unedge({ dir, doc, edge, to }) {
  need(
    AUTHORED_EDGE_TYPES.includes(edge),
    `Unknown edge type: ${edge} (expected one of ${AUTHORED_EDGE_TYPES.join(', ')})`
  );
  const { root, docs } = openStore(dir);
  const absDoc = path.isAbsolute(doc) ? doc : path.join(dir, doc);
  const absTo = path.isAbsolute(to) ? to : path.join(dir, to);
  const fromRow = need(
    docs.findByPath(toPosixRelative(dir, absDoc)),
    `--doc is not indexed: ${doc}`
  );
  const toRow = need(docs.findByPath(toPosixRelative(dir, absTo)), `--to is not indexed: ${to}`);
  const gone = edgeKey({ from_id: fromRow.id, to_id: toRow.id, edge_type: edge });
  updateEdges(root, (records) => records.filter((record) => edgeKey(record) !== gone));
}

/**
 * The explicit authoring pass. Assign IDs to every in-scope doc still missing
 * one, then prune: an authored edge whose endpoint no longer resolves leaves
 * `edges.tsv` (under the edge lock), and is listed in `orphanedAuthored`.
 * Derived edges are always recalculated, so nothing derived is stored. Ends by
 * rebuilding the JSON cache. Idempotent: a second run with nothing changed on
 * disk changes nothing.
 *
 * Scope: out-of-scope files are skipped silently, `.ogignore` matches included,
 * even when they still carry an `id:`; an authored edge to one is pruned and
 * listed in `orphanedAuthored`. `scopeViolations` lists only a doc outside
 * `docs/` or inside `docs/.og/` that carries an OG `id:`, or was pruned for it.
 * `pruned` lists ids that were in the last graph (or in `edges.tsv`) and no
 * longer resolve.
 * @param {{dir: string}} opts
 */
export async function reindex({ dir }) {
  const { root, config, docs } = openStore(dir);
  const ignore = readIgnoreList(path.join(root, 'docs'));
  const frontmatterErrors = [];
  const before = calculateGraph(root);
  for (const relPath of before.problems.unindexed) {
    const { errors } = docs.assign(root, path.join(root, relPath));
    for (const error of errors) frontmatterErrors.push({ path: relPath, ...error });
  }
  const after = calculateGraph(root);
  frontmatterErrors.push(
    ...after.problems.frontmatterErrors.filter(
      (e) => !frontmatterErrors.some((f) => f.path === e.path && f.line === e.line)
    )
  );
  const live = new Set(after.docs.map((doc) => doc.id));
  const previous = previousDocs(root);
  const known = new Map([...previous, ...before.docs].map((doc) => [doc.id, doc]));
  const authored = readEdgesFile(root).edges;
  const prunedIds = new Set(previous.map((doc) => doc.id).filter((id) => !live.has(id)));
  for (const edge of authored)
    for (const id of [edge.from_id, edge.to_id]) if (!live.has(id)) prunedIds.add(id);
  const pruned = [...prunedIds];
  const orphanedAuthored = authored
    .filter((edge) => prunedIds.has(edge.from_id) || prunedIds.has(edge.to_id))
    .map((edge) => ({
      edge: edge.edge_type,
      fromId: edge.from_id,
      fromPath: known.get(edge.from_id)?.path ?? null,
      toId: edge.to_id,
      toPath: known.get(edge.to_id)?.path ?? null,
      prunedId: prunedIds.has(edge.to_id) ? edge.to_id : edge.from_id,
    }));
  if (orphanedAuthored.length)
    updateEdges(root, (records) =>
      records.filter((r) => !prunedIds.has(r.from_id) && !prunedIds.has(r.to_id))
    );
  const scopeViolations = [...after.problems.scopeViolations];
  for (const id of pruned) {
    const relPath = known.get(id)?.path;
    if (!relPath || !fs.existsSync(path.join(root, relPath))) continue;
    const scope = inScope(relPath, ignore);
    if (!scope.ok && scope.rule !== 'ogignore' && !scopeViolations.some((v) => v.path === relPath))
      scopeViolations.push({ path: relPath, rule: scope.rule });
  }
  loadGraph(root);
  return {
    skipped: after.problems.skipped,
    pruned,
    scopeViolations,
    orphanedAuthored,
    frontmatterErrors,
    invalidConfig: config.invalidConfig,
  };
}

/**
 * Full (re)build: reindex every doc (assign, prune authored edges of deleted
 * docs) and rebuild the JSON cache. Writes no other artifact.
 * @param {{dir: string}} opts
 * @returns {Promise<{skipped: {path: string, reason: string}[], pruned: string[]}>}
 */
export async function build({ dir }) {
  try {
    return await reindex({ dir });
  } catch (error) {
    throw new Error(`build() failed: ${error.message}`, { cause: error });
  }
}

/**
 * Resolve a Git conflict in `edges.tsv` by edge identity: read the merge base
 * and both sides from the index (stages 1–3), keep every record both sides kept
 * or one side added, keep deletions, and write the canonical file. The result
 * is checked against the merged documents; unresolved endpoints are listed and
 * the command exits 1, leaving the file unstaged for review.
 * @param {{dir: string}} opts
 */
export async function resolveEdges({ dir }) {
  const root = projectRoot(dir);
  assertMigrated(root);
  const stage = (n) => git(root, ['show', `:${n}:./${EDGES_FILE}`]); // `./`: relative to root, not the Git top level
  const [base, ours, theirs] = [stage(1), stage(2), stage(3)];
  need(ours !== null && theirs !== null, `${EDGES_FILE} has no merge conflict to resolve`);
  const sides = { base: base ?? serializeEdges([]), ours, theirs };
  const parsed = {};
  for (const [side, text] of Object.entries(sides)) {
    const { edges, errors } = parseEdges(text);
    need(
      errors.length === 0,
      `${side} side of ${EDGES_FILE} is invalid (line ${errors[0]?.line}: ${errors[0]?.reason}); resolve it by hand`
    );
    parsed[side] = edges;
  }
  const merged = mergeEdges(parsed.base, parsed.ours, parsed.theirs);
  withEdgeLock(root, () => atomicWrite(edgesPath(root), serializeEdges(merged)));
  const { problems } = calculateGraph(root);
  return {
    ok: problems.edgeErrors.length === 0,
    edges: merged.length,
    endpointErrors: problems.edgeErrors,
    next:
      problems.edgeErrors.length === 0
        ? `Review and stage it: git add ${EDGES_FILE}`
        : `Fix the listed records (or run reindex to prune deleted docs' edges), then git add ${EDGES_FILE}`,
  };
}

/**
 * @param {{dir: string, relatedTo: string, edge?: string}} opts
 * @returns {Promise<import('./edges.mjs').EdgeRow[]>}
 */
export async function query({ dir, relatedTo, edge }) {
  const { docs, edges } = openStore(dir, { read: true });
  const abs = path.isAbsolute(relatedTo) ? relatedTo : path.join(dir, relatedTo);
  const relPath = fs.existsSync(abs) ? toPosixRelative(dir, abs) : relatedTo;
  const doc = docs.findByPath(relPath) ?? docs.findById(relatedTo);
  return doc ? edges.queryFrom(doc.id, edge) : [];
}

/**
 * @param {{dir: string, term: string}} opts
 * @returns {Promise<{id: string, path: string, title: string|null}[]>}
 */
export async function search({ dir, term }) {
  const { docs } = openStore(dir, { read: true });
  const needle = term.toLowerCase();
  return docs
    .all()
    .filter((row) => {
      const haystack = [row.title, row.description, row.tags]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (haystack.includes(needle)) return true;
      const abs = path.join(dir, row.path);
      return fs.existsSync(abs) && fs.readFileSync(abs, 'utf8').toLowerCase().includes(needle);
    })
    .map(({ id, path: p, title }) => ({ id, path: p, title }));
}

/** @returns {boolean} Whether a frontmatter value counts as present. */
function filled(value) {
  if (Array.isArray(value)) return value.length > 0;
  return typeof value === 'string' && value.trim() !== '';
}

const REQUIRED_FIELDS = ['type', 'description', 'tags'];

/**
 * The OKF conformance report: in-scope docs missing a required B+ field,
 * `index.md` bullets to missing files, concept docs their folder's `index.md`
 * does not list, present bundle roots without a versioned `index.md`, and
 * frontmatter outside the YAML subset, plus `edgeErrors`: every invalid
 * `edges.tsv` row, unresolved or ambiguous endpoint, with its line. Every
 * `index.md` is its folder's navigation page, found by name whether or not
 * `.ogignore` excludes it. Reads files only; never writes, not even the JSON
 * cache. `docs/index.md` (the VitePress home) is never reported.
 * @param {{dir: string}} opts
 */
export async function check({ dir }) {
  const root = projectRoot(dir);
  assertMigrated(root);
  const docsRoot = path.join(root, 'docs');
  const ignore = readIgnoreList(docsRoot);
  const report = {
    edgeErrors: calculateGraph(root).problems.edgeErrors,
    missingFields: [],
    brokenIndexEntries: [],
    unlistedConcepts: [],
    unversionedBundles: [],
    frontmatterErrors: [],
  };
  const concepts = [];
  const indexes = new Map();
  for (const file of walkMarkdownFiles(docsRoot)) {
    const relPath = toPosixRelative(root, file);
    if (relPath === DOCS_HOME) continue;
    if (isIndexPage(relPath)) indexes.set(path.dirname(file), file);
    if (!inScope(relPath, ignore).ok) continue;
    concepts.push(file);
    const { data, errors } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    for (const error of errors) report.frontmatterErrors.push({ path: relPath, ...error });
    const fields = REQUIRED_FIELDS.filter((field) => !filled(data[field]));
    if (fields.length) report.missingFields.push({ path: relPath, fields });
  }
  const listed = new Map();
  for (const [folder, indexFile] of indexes) {
    const linked = new Set();
    const { body } = parseFrontmatter(fs.readFileSync(indexFile, 'utf8'));
    for (const bullet of parseIndexBullets(body)) {
      const target = resolveLink(indexFile, bullet.url);
      if (!target) continue;
      linked.add(target);
      if (!linkTargetExists(target))
        report.brokenIndexEntries.push({
          index: toPosixRelative(root, indexFile),
          target: path.relative(folder, target).split(path.sep).join('/'),
        });
    }
    listed.set(folder, linked);
  }
  for (const file of concepts) {
    const folder = path.dirname(file);
    if (folder === docsRoot || !indexes.has(folder) || indexes.get(folder) === file) continue;
    if (!listed.get(folder).has(file))
      report.unlistedConcepts.push({
        path: toPosixRelative(root, file),
        index: toPosixRelative(root, indexes.get(folder)),
      });
  }
  for (const [bundleRoot] of tierRoots(loadConfig(root))) {
    const absRoot = path.join(root, bundleRoot);
    if (!fs.existsSync(absRoot)) continue;
    const indexFile = path.join(absRoot, 'index.md');
    const version = fs.existsSync(indexFile)
      ? parseFrontmatter(fs.readFileSync(indexFile, 'utf8')).data.okf_version
      : undefined;
    if (version !== OKF_VERSION) report.unversionedBundles.push({ root: bundleRoot });
  }
  for (const list of Object.values(report))
    list.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  report.counts = Object.fromEntries(
    Object.entries(report).map(([key, list]) => [key, list.length])
  );
  return report;
}

// --- migrate -------------------------------------------------------------------

const MIGRATION_ACTOR = 'process:okf-migration';
const OG_KEY_LINE = /^(id|purpose|keywords):/;
const LEGACY_KEY_LINE = /^(purpose|keywords):/;
const OG_ID = /^[0-9a-f]{8}(-\d+)?$/;
const ANSWER_FILES = ['.harness/state/answers.json', '.harness/state/launch/answers.json'];

/** Run git in `root`; null when git fails or `root` is not a repository. */
function git(root, args) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return result.status === 0 ? result.stdout : null;
}

/** ISO 8601 in UTC with a `Z` suffix and whole seconds. */
function utcSeconds(date) {
  return new Date(date).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/** First and last author dates of a file, in UTC; `now` when it has no history. */
function gitDates(root, relPath, now) {
  const dates = (git(root, ['log', '--follow', '--format=%aI', '--', relPath]) ?? '')
    .split('\n')
    .filter(Boolean);
  if (!dates.length) return { first: now, last: now };
  return { first: utcSeconds(dates[dates.length - 1]), last: utcSeconds(dates[0]) };
}

/**
 * The `og.config.json` content implied by the stored launch answers, or null
 * when no answer settles it. Q10b Project-scoped or a Q10c "none" → `{}`. A Q10c
 * value counts only when it names an existing folder under `docs/`.
 */
function configFromAnswers(root) {
  const file = ANSWER_FILES.map((rel) => path.join(root, rel)).find((f) => fs.existsSync(f));
  if (!file) return null;
  let answers;
  try {
    answers = JSON.parse(fs.readFileSync(file, 'utf8')).answers ?? {};
  } catch {
    return null;
  }
  const scope = String(answers.Q10b?.value ?? '');
  if (/project/i.test(scope) && !/two|product/i.test(scope)) return {};
  const value = typeof answers.Q10c?.value === 'string' ? answers.Q10c.value.trim() : '';
  if (/^none$/i.test(value)) return {};
  if (!value) return null;
  const candidate = (value.startsWith('docs/') ? value : `docs/${value}`).replace(/\/+$/, '');
  const abs = path.join(root, candidate);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isDirectory()) return null;
  return { productDir: candidate };
}

function isTemplateMeta(data) {
  return 'name' in data && data.type === 'reference';
}

/** A tags value as a list, whatever form an OG-era doc wrote it in. */
function toList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
  return value
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** A doc's frontmatter in B+ form: renamed keys, template meta dropped, seeds filled. */
function migratedData(root, relPath, data, body, config, now) {
  const next = { ...data };
  if (isTemplateMeta(data)) for (const key of ['name', 'description', 'type']) delete next[key];
  const description = next.description ?? next.purpose;
  const tags = next.tags ?? next.keywords;
  delete next.purpose;
  delete next.keywords;
  if (filled(description)) next.description = description;
  else delete next.description;
  if (toList(tags).length) next.tags = toList(tags);
  else delete next.tags;
  if (!filled(next.type)) next.type = typeFor(relPath, config);
  if (!filled(next.title)) next.title = firstHeading(body) ?? path.posix.basename(relPath, '.md');
  if (!next.generated || !next.updated) {
    const dates = gitDates(root, relPath, now);
    next.generated ??= { by: MIGRATION_ACTOR, at: dates.first };
    next.updated ??= { by: MIGRATION_ACTOR, at: dates.last };
  }
  return next;
}

/** Collapse runs of blank lines and trim, ending with one newline. */
/** Collapse blank-line runs and trim the ends, leaving fenced code as written. */
function tidy(text) {
  const lines = text.split('\n');
  const fenced = fencedLines(lines);
  const kept = lines.filter(
    (line, i) => fenced[i] || line.trim() || i === 0 || fenced[i - 1] || lines[i - 1].trim()
  );
  return kept.join('\n').replace(/^\n+/, '').replace(/\s+$/, '') + '\n';
}

/** Remove the top-level lines `keyLine` matches (by default `id`/`purpose`/`keywords`)
 * and the continuation lines of a wrapped value from the frontmatter by line,
 * without a YAML parse. A block left empty is removed with the blank line after it. */
function stripOgKeys(content, keyLine = OG_KEY_LINE) {
  const { block, body } = splitFrontmatter(content);
  if (!block) return normalizeText(content);
  const lines = block
    .replace(/^---\n/, '')
    .replace(/---\n?$/, '')
    .split('\n');
  const kept = [];
  for (let i = 0; i < lines.length; i++) {
    if (!keyLine.test(lines[i])) {
      kept.push(lines[i]);
      continue;
    }
    while (i + 1 < lines.length && /^[ \t]/.test(lines[i + 1])) i += 1;
  }
  const remaining = kept.filter((line) => line.trim());
  if (!remaining.length) return body.replace(/^\n/, '');
  return `---\n${kept.join('\n').replace(/\n+$/, '')}\n---\n${body}`;
}

/** Content without its frontmatter block (and the blank line after it). */
function withoutFrontmatter(content) {
  return splitFrontmatter(content).body.replace(/^\n/, '');
}

/** Add `okf_version` to a bundle root `index.md`, keeping its other keys. */
function withOkfVersion(content) {
  const { block, body } = splitFrontmatter(content);
  const line = `okf_version: '${OKF_VERSION}'`;
  if (!block) return `---\n${line}\n---\n\n${body.replace(/^\n+/, '')}`;
  const inner = block
    .replace(/^---\n/, '')
    .replace(/---\n?$/, '')
    .split('\n')
    .filter((l) => !/^okf_version:/.test(l) && l !== '');
  return `---\n${[line, ...inner].join('\n')}\n---\n${body}`;
}

/** `* [title](url) - description` for a doc, from its (planned) frontmatter. */
function bulletFor(title, url, description) {
  return `- [${title}](${url})${filled(description) ? ` - ${description}` : ''}`;
}

/**
 * Work out every change `migrate` would make, without writing anything. The
 * same plan drives `--check` (pending or not), `--dry-run` (the report) and a
 * real run (the writes).
 */
function planMigration(root, docs, initialConfig) {
  const now = utcSeconds(Date.now());
  const docsRoot = path.join(root, 'docs');
  const ignore = readIgnoreList(docsRoot);
  const plan = {
    writes: new Map(),
    stray: new Set(),
    configToWrite: null,
    missingConfig: false,
    invalidConfig: initialConfig.invalidConfig,
    needsWriter: [],
    overviewConflicts: [],
  };
  const read = (rel) =>
    plan.writes.has(rel) ? plan.writes.get(rel) : fs.readFileSync(path.join(root, rel), 'utf8');

  // Step 1 — config.
  let config = initialConfig;
  if (!initialConfig.present) {
    const resolved = configFromAnswers(root);
    if (resolved) {
      plan.configToWrite = resolved;
      config = configFrom(resolved);
      plan.invalidConfig = config.invalidConfig;
    } else plan.missingConfig = true;
  }

  // Navigation pages are found by name; concepts are the other in-scope docs.
  const files = walkMarkdownFiles(docsRoot).map((file) => toPosixRelative(root, file));
  const indexes = files.filter((rel) => rel !== DOCS_HOME && isIndexPage(rel));
  const concepts = files.filter(
    (rel) => rel !== DOCS_HOME && !isIndexPage(rel) && inScope(rel, ignore).ok
  );
  const bundles = tierRoots(config).map(([bundleRoot]) => bundleRoot);
  const inBundle = (rel) => bundles.some((bundleRoot) => rel.startsWith(bundleRoot + '/'));
  const writerGaps = (rel, data) => {
    if (!filled(data.description))
      plan.needsWriter.push({ path: rel, reason: 'missing description' });
    if (!filled(data.tags)) plan.needsWriter.push({ path: rel, reason: 'missing tags' });
  };

  // Step 4 — frontmatter rewrite (planned first, so navigation bullets use final values).
  for (const rel of concepts) {
    const { data, body, raw, errors } = parseFrontmatter(read(rel));
    const legacy =
      'purpose' in data || 'keywords' in data || !filled(data.type) || isTemplateMeta(data);
    if (!legacy) continue;
    if (errors.length) {
      plan.needsWriter.push({ path: rel, reason: 'unsupported YAML', line: errors[0].line });
      continue;
    }
    const next = migratedData(root, rel, data, body, config, now);
    writerGaps(rel, next);
    plan.writes.set(rel, writeFrontmatter(next) + (raw === null ? '\n' : '') + body);
  }

  // Step 2 — move index prose to 00 Overview.md and write the navigation bullets.
  const conflictFolders = new Set();
  const movedFolders = new Set();
  for (const rel of indexes.filter(inBundle)) {
    const { data, body } = parseFrontmatter(read(rel));
    if (!isContentBearing(body)) continue;
    const folder = path.posix.dirname(rel);
    const overviewRel = `${folder}/00 Overview.md`;
    if (fs.existsSync(path.join(root, overviewRel))) {
      plan.overviewConflicts.push({ folder, existing: overviewRel });
      conflictFolders.add(folder);
      continue;
    }
    const title =
      (filled(data.title) && data.title) || firstHeading(body) || path.posix.basename(folder);
    const description = data.description ?? data.purpose;
    const tags = toList(data.tags ?? data.keywords);
    const dates = gitDates(root, rel, now);
    const overview = {
      ...(data.id ? { id: data.id } : {}),
      type: typeFor(overviewRel, config),
      title,
      ...(filled(description) ? { description } : {}),
      ...(tags.length ? { tags } : {}),
      generated: { by: MIGRATION_ACTOR, at: dates.first },
      updated: { by: MIGRATION_ACTOR, at: dates.last },
    };
    writerGaps(overviewRel, overview);
    movedFolders.add(folder);
    const bodyLines = body.split('\n');
    const fenced = fencedLines(bodyLines);
    const prose = bodyLines.filter((line, i) => fenced[i] || !isLinkBullet(line)).join('\n');
    plan.writes.set(overviewRel, writeFrontmatter(overview) + '\n' + tidy(prose));

    const absIndex = path.join(root, rel);
    const kept = bodyLines.filter(
      (line, i) => !fenced[i] && (!line.trim() || isHeading(line) || isLinkBullet(line))
    );
    const linked = new Set(
      kept
        .filter(isLinkBullet)
        .flatMap((line) => parseIndexBullets(line))
        .map((bullet) => resolveLink(absIndex, bullet.url))
        .filter(Boolean)
    );
    const h1 = kept.findIndex((line) => /^#\s/.test(line));
    const overviewBullet = bulletFor(
      `${title} Overview`,
      encodeLinkPath('00 Overview.md'),
      description
    );
    const lines =
      h1 === -1
        ? [overviewBullet, ...kept]
        : [kept[h1], '', overviewBullet, ...kept.filter((_, i) => i !== h1)];
    const siblings = concepts
      .filter((c) => path.posix.dirname(c) === folder)
      .sort((a, b) => path.posix.basename(a).localeCompare(path.posix.basename(b)));
    for (const conceptRel of siblings) {
      if (linked.has(path.join(root, conceptRel))) continue;
      const meta = parseFrontmatter(read(conceptRel));
      const conceptTitle =
        meta.data.title ?? firstHeading(meta.body) ?? path.posix.basename(conceptRel, '.md');
      lines.push(
        bulletFor(
          conceptTitle,
          encodeLinkPath(path.posix.basename(conceptRel)),
          meta.data.description ?? meta.data.purpose
        )
      );
    }
    const nearest = (i, step) => {
      for (let j = i + step; j >= 0 && j < lines.length; j += step)
        if (lines[j].trim()) return lines[j];
      return '';
    };
    const joined = lines.filter(
      (line, i) => line.trim() || !(isLinkBullet(nearest(i, -1)) && isLinkBullet(nearest(i, 1)))
    );
    plan.writes.set(rel, splitFrontmatter(read(rel)).block + '\n' + tidy(joined.join('\n')));
  }

  // Step 5 — strip OG keys from every index.md (never docs/index.md, never a conflict
  // folder). An index.md that `.ogignore` leaves in scope is an ordinary doc: it keeps
  // its id unless Step 2 moved that id to 00 Overview.md.
  for (const rel of indexes) {
    const folder = path.posix.dirname(rel);
    if (conflictFolders.has(folder)) continue;
    const keepId = inScope(rel, ignore).ok && !movedFolders.has(folder);
    const content = normalizeText(read(rel));
    const stripped = stripOgKeys(content, keepId ? LEGACY_KEY_LINE : OG_KEY_LINE);
    if (stripped !== content) plan.writes.set(rel, stripped);
  }

  // Step 6 — bundle roots carry a versioned index.md.
  for (const bundleRoot of bundles) {
    const absRoot = path.join(root, bundleRoot);
    if (!fs.existsSync(absRoot) || !fs.statSync(absRoot).isDirectory()) continue;
    const rel = `${bundleRoot}/index.md`;
    if (conflictFolders.has(bundleRoot)) continue;
    const exists = plan.writes.has(rel) || fs.existsSync(path.join(root, rel));
    if (!exists) {
      const bullets = concepts
        .filter((c) => path.posix.dirname(c) === bundleRoot)
        .sort((a, b) => path.posix.basename(a).localeCompare(path.posix.basename(b)))
        .map((conceptRel) => {
          const meta = parseFrontmatter(read(conceptRel));
          const title =
            meta.data.title ?? firstHeading(meta.body) ?? path.posix.basename(conceptRel, '.md');
          return bulletFor(
            title,
            encodeLinkPath(path.posix.basename(conceptRel)),
            meta.data.description ?? meta.data.purpose
          );
        });
      const heading = `# ${path.posix.basename(bundleRoot)}`;
      plan.writes.set(rel, withOkfVersion(tidy([heading, '', ...bullets].join('\n'))));
      continue;
    }
    const content = read(rel);
    if (parseFrontmatter(content).data.okf_version !== OKF_VERSION)
      plan.writes.set(rel, withOkfVersion(content));
  }

  // Step 7 — stray OG ids outside docs/ (git-tracked .md files only).
  const tracked = (git(root, ['ls-files', '-z', '--', '*.md']) ?? '').split('\0').filter(Boolean);
  for (const rel of tracked) {
    if (rel.startsWith('docs/') || !fs.existsSync(path.join(root, rel))) continue;
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    const { data } = parseFrontmatter(content);
    if (data.id === undefined) continue;
    const onlyOgId =
      Object.keys(data).length === 1 && OG_ID.test(String(data.id)) && !docs.findById(data.id);
    if (onlyOgId) {
      plan.writes.set(rel, withoutFrontmatter(content));
      plan.stray.add(rel);
    } else plan.needsWriter.push({ path: rel, reason: 'OG id outside docs/ left in place' });
  }

  plan.config = config;
  plan.pending =
    plan.overviewConflicts.length > 0 ||
    [...plan.writes.keys()].some((rel) => !plan.stray.has(rel));
  return plan;
}

/**
 * Whether the OKF migration still has work to do, judged against the given
 * nodes instead of the project's graph. The package's `migrate-edges` uses it to check the
 * baseline while legacy SQLite still blocks the normal graph commands.
 * @param {string} dir Project root.
 * @param {import('./docs.mjs').DocRow[]} docRows
 * @returns {boolean}
 */
export function okfPending(dir, docRows) {
  const root = path.resolve(dir);
  const config = loadConfig(root);
  return planMigration(root, new DocsStore(docRows, config), config).pending;
}

/** Refuse a real run over uncommitted `.md` work: under docs/ (except docs/.og/) and the stray-id targets. */
function refuseDirty(root, plan) {
  const status = git(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  need(
    status !== null,
    `Refusing to migrate: ${root} is not a git repository (git is the rollback); pass --allow-dirty to run anyway`
  );
  const entries = status.split('\0');
  const dirty = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (!entry) continue;
    const rel = entry.slice(3);
    if (entry[0] === 'R' || entry[0] === 'C') i += 1;
    const inDocs = rel.startsWith('docs/') && !rel.startsWith('docs/.og/');
    if (rel.endsWith('.md') && (inDocs || plan.stray.has(rel))) dirty.push(rel);
  }
  need(
    !dirty.length,
    `Refusing to migrate: dirty .md files (commit or stash them, or pass --allow-dirty): ${dirty.join(', ')}`
  );
}

/**
 * Bring a project's docs to B+ frontmatter and the OKF bundle layout in one
 * idempotent pass: config, index prose to `00 Overview.md` with navigation
 * bullets, frontmatter
 * rewrite seeded from git, OG keys stripped from every `index.md`, bundle roots
 * versioned, stray ids outside `docs/` removed, reindex, report. `docs/index.md`
 * is never touched. `check` and `dryRun` write no doc file; a real run refuses
 * dirty `.md` files unless `allowDirty`. Authored edges are never touched:
 * they live in `edges.tsv`, and the closing reindex prunes only edges whose
 * endpoint no longer resolves.
 * @param {{dir: string, check?: boolean, dryRun?: boolean, allowDirty?: boolean}} opts
 */
export async function migrate({
  dir,
  check: checkOnly = false,
  dryRun = false,
  allowDirty = false,
}) {
  const { root, config, docs, edges } = openStore(dir);
  const before = { nodes: docs.all().length, edges: edges.counts() };
  const plan = planMigration(root, docs, config);
  if (checkOnly)
    return {
      pending: plan.pending,
      counts: before,
      missingConfig: plan.missingConfig,
      invalidConfig: plan.invalidConfig,
    };
  if (!dryRun && !allowDirty) refuseDirty(root, plan);
  const report = {
    pending: plan.pending,
    counts: { before, after: null },
    filesChanged: plan.writes.size + (plan.configToWrite ? 1 : 0),
    missingConfig: plan.missingConfig,
    invalidConfig: plan.invalidConfig,
    needsWriter: plan.needsWriter,
    overviewConflicts: plan.overviewConflicts,
    orphanedAuthored: [],
  };
  if (dryRun) {
    const ignore = readIgnoreList(path.join(root, 'docs'));
    const finalDocs = new Set(
      walkMarkdownFiles(path.join(root, 'docs')).map((file) => toPosixRelative(root, file))
    );
    for (const rel of plan.writes.keys()) if (rel.startsWith('docs/')) finalDocs.add(rel);
    report.counts.after = {
      nodes: [...finalDocs].filter((rel) => inScope(rel, ignore).ok).length,
      edges: { authored: before.edges.authored, derived: null },
    };
    return report;
  }
  if (plan.configToWrite)
    atomicWrite(path.join(root, CONFIG_FILE), JSON.stringify(plan.configToWrite, null, 2) + '\n');
  for (const [rel, content] of plan.writes) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    atomicWrite(path.join(root, rel), content);
  }
  const indexed = await reindex({ dir: root });
  const reopened = openStore(root);
  report.counts.after = { nodes: reopened.docs.all().length, edges: reopened.edges.counts() };
  report.orphanedAuthored = indexed.orphanedAuthored;
  report.pending = planMigration(root, reopened.docs, reopened.config).pending;
  return report;
}

const MISSING_FIELDS = ['description', 'tags'];

/**
 * Every indexed doc, or (with `missing`) only those still missing `description`
 * and/or `tags`. A pure query, no writes. The caller (an agent, following
 * `reindex-graph.md`'s intelligent-scan step) reads what comes back and
 * writes frontmatter/edges itself; this script never derives or writes
 * `description`/`tags`/content-reference edges on its own.
 * @param {{dir: string, missing?: string}} opts `missing`, when given, is a
 *   comma-separated subset of `description,tags`; omitted means every doc.
 * @returns {Promise<import('./docs.mjs').DocRow[]>}
 */
export async function list({ dir, missing }) {
  const fields = missing ? missing.split(',').map((field) => field.trim()) : [];
  for (const field of fields)
    need(
      MISSING_FIELDS.includes(field),
      `Unknown --missing field: ${field} (expected description, tags)`
    );
  const { docs } = openStore(dir, { read: true });
  return fields.length ? docs.missing(fields) : docs.all();
}

// --- CLI entry -------------------------------------------------------------

const USAGE = `Usage: cli.mjs <command> [options]

Commands:
  build   --dir <root>
  index   --dir <root> --doc <path> [--edge <type> --to <path>] [--id <id>]
  reindex --dir <root>
  query   --dir <root> --related-to <id|path> [--edge <type>]
  search  --dir <root> --term <text>
  list    --dir <root> [--missing <description|tags|description,tags>]
  unedge  --dir <root> --doc <path> --edge <type> --to <path>
  check   --dir <root>
  migrate --dir <root> [--check] [--dry-run] [--allow-dirty]
  resolve-edges --dir <root>
`;

async function runCli() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || command === '--help' || command === '-h') {
    console.log(USAGE);
    return command ? 0 : 1;
  }
  const { values } = parseArgs({
    args: rest,
    options: {
      dir: { type: 'string' },
      doc: { type: 'string' },
      id: { type: 'string' },
      edge: { type: 'string' },
      to: { type: 'string' },
      'related-to': { type: 'string' },
      term: { type: 'string' },
      missing: { type: 'string' },
      check: { type: 'boolean' },
      'dry-run': { type: 'boolean' },
      'allow-dirty': { type: 'boolean' },
    },
  });
  const dir = need(values.dir, '--dir is required');
  const handlers = {
    build: () => build({ dir }),
    index: () =>
      index({
        dir,
        doc: need(values.doc, '--doc is required'),
        id: values.id,
        edge: values.edge,
        to: values.to,
      }),
    reindex: () => reindex({ dir }),
    query: () =>
      query({
        dir,
        relatedTo: need(values['related-to'], '--related-to is required'),
        edge: values.edge,
      }),
    search: () => search({ dir, term: need(values.term, '--term is required') }),
    list: () => list({ dir, missing: values.missing }),
    check: () => check({ dir }),
    migrate: () =>
      migrate({
        dir,
        check: values.check,
        dryRun: values['dry-run'],
        allowDirty: values['allow-dirty'],
      }),
    'resolve-edges': () => resolveEdges({ dir }),
    unedge: () =>
      unedge({
        dir,
        doc: need(values.doc, '--doc is required'),
        edge: need(values.edge, '--edge is required'),
        to: need(values.to, '--to is required'),
      }),
  };
  const handler = handlers[command];
  if (!handler) {
    console.error(`Unknown command: ${command}\n\n${USAGE}`);
    return 1;
  }
  const result = await handler();
  console.log(JSON.stringify(result, null, 2));
  return result?.ok === false ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(`cli.mjs: ${error.message}`);
      process.exitCode = 1;
    });
}
