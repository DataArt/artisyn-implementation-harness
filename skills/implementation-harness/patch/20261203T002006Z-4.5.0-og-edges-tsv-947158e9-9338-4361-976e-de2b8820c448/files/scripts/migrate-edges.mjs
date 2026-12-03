#!/usr/bin/env node
// One-time 4.5.0 upgrade: move a project's authored edges from the legacy
// SQLite graph to `docs/.og/edges.tsv`, record that the move was verified, then
// remove the legacy SQLite and `graph.mmd`. The only code that reads SQLite.
// It ships in the package and is never deployed into the project. It runs the
// project's own deployed graph tool, so apply the 4.5.0 patch bundle first.
// See `docs/Harness/09 Distribution/02 Update.md`, "Cutover".
//
//   node <package>/scripts/migrate-edges.mjs --dir .            migrate, record, remove
//   node <package>/scripts/migrate-edges.mjs --dir . --verify   check the record, write nothing
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

/** The deployed graph modules this script runs, from `<dir>/docs/.og/`. */
const MODULES = ['constants', 'utils', 'docs', 'graph', 'tsv', 'cli'];

/** The legacy Mermaid mindmap the 4.4 tool wrote next to the SQLite graph. */
const LEGACY_MMD_FILE = 'docs/.og/graph.mmd';

/** The package command, as the graph gate and the reports name it. */
const COMMAND = 'node <implementation-harness package>/scripts/migrate-edges.mjs --dir .';

/** Node fields compared between the legacy graph and the graph rebuilt from TSV. */
const NODE_FIELDS = [
  'tier',
  'type',
  'path',
  'title',
  'description',
  'tags',
  'created_at',
  'modified_at',
];

/** A refusal: nothing was written; the legacy source and any existing TSV are intact. */
export class MigrationRefused extends Error {}

function refuse(summary, details = []) {
  const lines = details.slice(0, 20).map((d) => `  - ${d}`);
  if (details.length > 20) lines.push(`  - … and ${details.length - 20} more`);
  throw new MigrationRefused([summary, ...lines].join('\n'));
}

function sha256(file) {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/**
 * Import the project's deployed graph tool. Refuses when `docs/.og/` does not
 * hold the 4.5.0 modules yet (the patch bundle was not applied).
 * @returns {Promise<Record<string, any>>} The modules, keyed by name.
 */
async function loadTool(root) {
  const og = path.join(root, 'docs', '.og');
  const missing = MODULES.filter((name) => !fs.existsSync(path.join(og, `${name}.mjs`)));
  if (missing.length)
    refuse(
      `docs/.og/ does not hold the 4.5.0 graph tool (missing ${missing.map((m) => `${m}.mjs`).join(', ')}). Apply the 4.5.0 patch bundle first, then rerun.`
    );
  const tool = {};
  for (const name of MODULES)
    tool[name] = await import(pathToFileURL(path.join(og, `${name}.mjs`)).href);
  if (!tool.constants.AUTHORITY_FILE || !tool.graph.calculateGraph)
    refuse('docs/.og/ holds an older graph tool. Apply the 4.5.0 patch bundle first, then rerun.');
  return tool;
}

/** Read the legacy rows. Read-only: the file is never modified. */
function readLegacy(file) {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const version = db.prepare('PRAGMA user_version').get().user_version;
    if (version !== 1)
      refuse(
        `Legacy graph schema is v${version}, expected v1. Finish the 4.2 OKF migration with 4.2 tooling first.`
      );
    const docs = db
      .prepare(`SELECT id, ${NODE_FIELDS.join(', ')} FROM docs`)
      .all()
      .map((row) => ({ ...row }));
    const edges = db
      .prepare('SELECT from_id, to_id, edge_type, derived FROM edges')
      .all()
      .map((row) => ({ ...row, derived: Number(row.derived) }));
    return { version, docs, edges };
  } finally {
    db.close();
  }
}

/**
 * Check the verified OKF baseline and the exact parity of the rebuilt graph.
 * A legacy node whose path `.ogignore` now excludes (the shipped defaults take
 * `docs/index.md` out) is expected to leave: its authored edges are still
 * exported, and listed in `leavingScope` for the next `reindex` to prune.
 */
function audit(root, legacy, tool) {
  const { AUTHORED_EDGE_TYPES, RETIRED_EDGE_TYPE } = tool.constants;
  const config = tool.docs.loadConfig(root);
  if (config.invalidConfig) refuse(`og.config.json is invalid: ${config.invalidConfig.reason}`);
  const retired = legacy.edges.filter((e) => e.edge_type === RETIRED_EDGE_TYPE);
  if (retired.length)
    refuse(
      `The legacy graph still has ${retired.length} ${RETIRED_EDGE_TYPE} edge(s): the 4.2 OKF migration is incomplete.`
    );
  const authored = legacy.edges
    .filter((e) => e.derived === 0)
    .map(({ from_id, to_id, edge_type }) => ({ from_id, to_id, edge_type }));
  const unknown = authored.filter((e) => !AUTHORED_EDGE_TYPES.includes(e.edge_type));
  if (unknown.length)
    refuse(
      'The legacy graph has authored edges of unknown types.',
      unknown.map((e) => `${e.from_id} → ${e.to_id} (${e.edge_type})`)
    );

  const ignore = tool.utils.readIgnoreList(path.join(root, 'docs'));
  const leftScope = new Map(
    legacy.docs
      .filter((d) => tool.utils.inScope(d.path, ignore).rule === 'ogignore')
      .map((d) => [d.id, d.path])
  );
  const touchesLeft = (e) => leftScope.has(e.from_id) || leftScope.has(e.to_id);
  const leavingScope = authored.filter(touchesLeft).map((e) => ({
    edge: e.edge_type,
    fromId: e.from_id,
    toId: e.to_id,
    leftPath: leftScope.get(e.to_id) ?? leftScope.get(e.from_id),
  }));

  const candidate = tool.graph.calculateGraph(root, {
    authored: authored.filter((e) => !touchesLeft(e)),
    allowLegacy: true,
  });
  if (tool.cli.okfPending(root, candidate.docs))
    refuse(
      'The OKF migration is still pending (`node docs/.og/cli.mjs migrate --check` would report it). Finish it with the 4.2 path first.'
    );
  if (candidate.problems.edgeErrors.length)
    refuse(
      'Authored edges would be lost: their endpoints do not resolve to an in-scope document id.',
      candidate.problems.edgeErrors.map((e) => e.reason)
    );

  const legacyById = new Map(legacy.docs.filter((d) => !leftScope.has(d.id)).map((d) => [d.id, d]));
  const candidateById = new Map(candidate.docs.map((d) => [d.id, d]));
  const nodeDiffs = [];
  for (const [id, before] of legacyById) {
    const after = candidateById.get(id);
    if (!after) nodeDiffs.push(`${id} (${before.path}) is in the legacy graph only`);
    else
      for (const field of NODE_FIELDS)
        if ((before[field] ?? null) !== (after[field] ?? null))
          nodeDiffs.push(
            `${id} ${field}: legacy ${JSON.stringify(before[field])}, Markdown ${JSON.stringify(after[field])}`
          );
  }
  for (const [id, after] of candidateById)
    if (!legacyById.has(id)) nodeDiffs.push(`${id} (${after.path}) is in Markdown only`);
  if (nodeDiffs.length)
    refuse(
      [
        'Node parity failed: the legacy graph does not match the Markdown. Rebuild the legacy graph with the 4.4 tooling, then rerun.',
        'Your patched docs/.og/ stays as it is; the 4.4 tooling runs from a temporary folder in the project root:',
        '  1. mkdir -p .og-4.4/og && git archive <commit>:./docs/.og | tar -x -C .og-4.4/og',
        '     (<commit> is HEAD while the patch is uncommitted, otherwise the last commit before it)',
        '  2. node .og-4.4/og/cli.mjs build --dir .   (updates the legacy SQLite; authored edges are kept)',
        `  3. rm -rf .og-4.4, then rerun ${COMMAND}`,
      ].join('\n'),
      nodeDiffs
    );

  // Derived parity follows the old rules: keyword-match was cleared and recomputed
  // on every reindex, so it must match exactly. Mirrors edges were only ever
  // added, never removed, so a legacy-only mirrors row is stale history: it is
  // reported and dropped. A mirrors edge only the rebuild has is a real difference.
  // Derived edges of a node that left scope are not compared.
  const { edgeKey, parseEdges, serializeEdges } = tool.tsv;
  const keys = (edges) => new Set(edges.map(edgeKey));
  const label = (k) => k.split('\u0000').join(' ');
  const isMirrors = (k) =>
    k.endsWith('\u0000mirrors-consistent') || k.endsWith('\u0000mirrors-gap');
  const legacyDerived = keys(legacy.edges.filter((e) => e.derived === 1 && !touchesLeft(e)));
  const candidateDerived = keys(candidate.edges.filter((e) => e.derived === 1));
  const legacyOnly = [...legacyDerived].filter((k) => !candidateDerived.has(k));
  const droppedStaleMirrors = legacyOnly.filter(isMirrors).map(label).sort();
  const derivedDiffs = [
    ...legacyOnly.filter((k) => !isMirrors(k)).map((k) => `legacy only: ${label(k)}`),
    ...[...candidateDerived]
      .filter((k) => !legacyDerived.has(k))
      .map((k) => `rebuilt only: ${label(k)}`),
  ];
  if (derivedDiffs.length)
    refuse(
      'Derived-edge parity failed between the legacy graph and the graph rebuilt from TSV.',
      derivedDiffs
    );

  const text = serializeEdges(authored);
  const exported = keys(parseEdges(text).edges);
  const legacyAuthored = keys(authored);
  tool.utils.need(
    exported.size === legacyAuthored.size && [...legacyAuthored].every((k) => exported.has(k)),
    'internal error: the staged TSV does not round-trip the legacy authored edges'
  );
  return {
    text,
    authored: authored.length,
    nodes: candidate.docs.length,
    derived: candidateDerived.size,
    droppedStaleMirrors,
    leavingScope,
  };
}

/** Whether `root` is inside a Git work tree. */
function inGit(root) {
  const result = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], {
    cwd: root,
    encoding: 'utf8',
  });
  return result.status === 0 && result.stdout.trim() === 'true';
}

/**
 * Untrack, then delete, the legacy SQLite and `graph.mmd`. Untracking runs
 * first, so a failure leaves both files on disk for the rerun to finish.
 * The protected backup, the JSON cache and `edges.tsv` are never touched.
 * @returns {string[]} The project-relative paths that were removed or untracked.
 */
function removeLegacy(root, legacyDbFile) {
  const files = [legacyDbFile, LEGACY_MMD_FILE];
  const removed = new Set();
  if (inGit(root)) {
    const tracked = spawnSync('git', ['ls-files', '--', ...files], { cwd: root, encoding: 'utf8' });
    for (const rel of tracked.stdout.split('\n').filter(Boolean)) removed.add(rel);
    const result = spawnSync('git', ['rm', '--cached', '--ignore-unmatch', '-q', '--', ...files], {
      cwd: root,
      encoding: 'utf8',
    });
    if (result.status !== 0)
      refuse(
        `git rm --cached failed: ${(result.stderr || result.stdout).trim()}. The authority record is written; rerun to finish the removal.`
      );
  }
  for (const rel of files) {
    const file = path.join(root, rel);
    if (fs.existsSync(file)) {
      fs.rmSync(file, { force: true });
      removed.add(rel);
    }
  }
  return files.filter((rel) => removed.has(rel));
}

/**
 * Stage, verify, switch, then remove the legacy files. Refuses (throws
 * MigrationRefused) on any mismatch before the switch, writing nothing and
 * leaving the legacy source, Markdown and any existing `edges.tsv` unchanged.
 * The protected backup is copied only after the audit passes, under the edge
 * lock, just before `edges.tsv` is installed. A rerun with the authority record
 * present verifies it, finishes an interrupted removal and changes nothing else.
 * @param {{dir: string}} opts
 */
export async function migrateEdges({ dir }) {
  const root = path.resolve(dir);
  const tool = await loadTool(root);
  const { AUTHORITY_FILE, EDGES_FILE, LEGACY_DB_FILE, PRE_TSV_BACKUP_FILE } = tool.constants;
  const legacyPath = path.join(root, LEGACY_DB_FILE);
  const authorityPath = path.join(root, AUTHORITY_FILE);
  if (fs.existsSync(authorityPath)) {
    const verified = await verifyMigration({ dir: root, tool });
    if (!verified.ok) refuse('An authority record exists but does not verify.', verified.problems);
    return {
      status: 'already-migrated',
      authority: AUTHORITY_FILE,
      removed: removeLegacy(root, LEGACY_DB_FILE),
    };
  }
  if (!fs.existsSync(legacyPath))
    refuse(
      `${LEGACY_DB_FILE} is missing. Restore it from Git or from ${PRE_TSV_BACKUP_FILE}; an empty edge file belongs only to a new install.`
    );

  const sourceSha = sha256(legacyPath);
  const backupPath = path.join(root, PRE_TSV_BACKUP_FILE);
  const legacy = readLegacy(legacyPath);
  const staged = audit(root, legacy, tool);
  const target = tool.tsv.edgesPath(root);
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') !== staged.text)
    refuse(
      `A divergent ${EDGES_FILE} already exists. Both sources are kept; reconcile them by hand (compare by from_id, to_id and edge_type), then rerun.`
    );

  const result = tool.tsv.withEdgeLock(root, () => {
    if (sha256(legacyPath) !== sourceSha)
      refuse(
        `${LEGACY_DB_FILE} changed during the migration. Rerun when no other graph write is running.`
      );
    // The protected backup is taken only for a run that passed the audit, so a
    // refused run never leaves a backup that blocks the rerun after a rebuild.
    if (!fs.existsSync(backupPath)) {
      const tmp = `${backupPath}.${process.pid}.tmp`;
      fs.copyFileSync(legacyPath, tmp);
      fs.renameSync(tmp, backupPath);
    } else if (sha256(backupPath) !== sourceSha)
      refuse(
        `${PRE_TSV_BACKUP_FILE} exists and differs from ${LEGACY_DB_FILE}. Keep it, compare the two, and move it aside only if the current source is the right one.`
      );
    if (!fs.existsSync(target)) tool.utils.atomicWrite(target, staged.text);
    else if (fs.readFileSync(target, 'utf8') !== staged.text)
      refuse(`${EDGES_FILE} changed during the migration. Both sources are kept; rerun.`);
    const record = {
      schemaVersion: 1,
      migratedAt: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
      source: { path: LEGACY_DB_FILE, sha256: sourceSha, schemaVersion: legacy.version },
      backup: { path: PRE_TSV_BACKUP_FILE },
      export: { path: EDGES_FILE, sha256: sha256(target), authored: staged.authored },
      parity: {
        nodes: staged.nodes,
        derived: staged.derived,
        droppedStaleMirrors: staged.droppedStaleMirrors,
        leavingScope: staged.leavingScope,
      },
    };
    tool.utils.atomicWrite(authorityPath, JSON.stringify(record, null, 2) + '\n');
    return {
      status: 'migrated',
      counts: { authored: staged.authored, nodes: staged.nodes, derived: staged.derived },
      droppedStaleMirrors: staged.droppedStaleMirrors,
      leavingScope: staged.leavingScope,
      authority: AUTHORITY_FILE,
    };
  });
  result.removed = removeLegacy(root, LEGACY_DB_FILE);
  result.next =
    `Commit ${EDGES_FILE}, ${AUTHORITY_FILE} and the removal of the legacy files, ` +
    'then run /implementation-harness reindex-graph.' +
    (staged.leavingScope.length
      ? ` Its reindex prunes the ${staged.leavingScope.length} authored edge(s) in leavingScope (their doc is now excluded by docs/.ogignore) and lists them in orphanedAuthored.`
      : '');
  return result;
}

/**
 * Check a recorded switch without writing anything: the authority record is
 * well formed, `edges.tsv` is valid (later edits are fine), and the legacy
 * source, while still present, is the one that was migrated.
 * @param {{dir: string, tool?: Record<string, any>}} opts
 * @returns {Promise<{ok: boolean, problems: string[]}>}
 */
export async function verifyMigration({ dir, tool }) {
  const root = path.resolve(dir);
  tool ??= await loadTool(root);
  const { AUTHORITY_FILE, EDGES_FILE, LEGACY_DB_FILE } = tool.constants;
  const problems = [];
  const authorityPath = path.join(root, AUTHORITY_FILE);
  let record = null;
  if (!fs.existsSync(authorityPath)) problems.push(`no authority record at ${AUTHORITY_FILE}`);
  else {
    try {
      record = JSON.parse(fs.readFileSync(authorityPath, 'utf8'));
      if (record?.schemaVersion !== 1 || typeof record.source?.sha256 !== 'string')
        problems.push(`${AUTHORITY_FILE} is not a valid authority record`);
    } catch (error) {
      problems.push(`${AUTHORITY_FILE} does not parse: ${error.message}`);
    }
  }
  const target = tool.tsv.edgesPath(root);
  if (!fs.existsSync(target)) problems.push(`${EDGES_FILE} is missing; restore it from Git`);
  else {
    const { errors } = tool.tsv.parseEdges(fs.readFileSync(target, 'utf8'));
    if (errors.length)
      problems.push(`${EDGES_FILE} is invalid at line ${errors[0].line}: ${errors[0].reason}`);
  }
  const legacyPath = path.join(root, LEGACY_DB_FILE);
  if (
    record?.source?.sha256 &&
    fs.existsSync(legacyPath) &&
    sha256(legacyPath) !== record.source.sha256
  )
    problems.push(
      `${LEGACY_DB_FILE} differs from the migrated source recorded in ${AUTHORITY_FILE}`
    );
  return { ok: problems.length === 0, problems };
}

async function runCli() {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: { dir: { type: 'string' }, verify: { type: 'boolean' } },
  });
  if (!values.dir) throw new Error('--dir is required');
  const result = values.verify
    ? await verifyMigration({ dir: values.dir })
    : await migrateEdges({ dir: values.dir });
  console.log(JSON.stringify(result, null, 2));
  return result.ok === false ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(`migrate-edges: ${error.message}`);
      process.exitCode = 1;
    });
}
