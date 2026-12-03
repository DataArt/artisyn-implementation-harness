// The tracked authored-edge file, `docs/.og/edges.tsv`: its strict format
// (escapes, canonical order, validation) and its one write path (a lock, a
// re-read, an atomic replace). The only file in this folder that reads or
// writes `edges.tsv`; see `02 Storage and Build Model.md`, "Edge file".
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { atomicWrite, need } from './utils.mjs';
import { AUTHORED_EDGE_TYPES, EDGES_FILE, LOCK_FILE } from './constants.mjs';

/** The exact first row of every edge file. */
export const EDGES_HEADER = 'from_id\tto_id\tedge_type';

const FIELDS = ['from_id', 'to_id', 'edge_type'];
const ESCAPES = { '\\': '\\\\', '\t': '\\t', '\n': '\\n', '\r': '\\r' };
const UNESCAPES = { '\\': '\\', t: '\t', n: '\n', r: '\r' };

/** @typedef {{from_id: string, to_id: string, edge_type: string}} EdgeRecord */

/** Encode backslash, tab, LF and CR so a field never breaks a row. */
export function escapeField(value) {
  return value.replace(/[\\\t\n\r]/g, (ch) => ESCAPES[ch]);
}

/** Decode a field; throws on an unknown or incomplete escape. */
export function unescapeField(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] !== '\\') {
      out += raw[i];
      continue;
    }
    const next = raw[i + 1];
    need(next !== undefined, 'incomplete escape at the end of a field');
    need(Object.hasOwn(UNESCAPES, next), `unknown escape \\${next}`);
    out += UNESCAPES[next];
    i += 1;
  }
  return out;
}

/** Locale-independent UTF-8 byte order, field by field. */
function compareField(a, b) {
  return Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

/** Canonical record order: source ID, then target ID, then type. */
export function compareEdges(a, b) {
  return (
    compareField(a.from_id, b.from_id) ||
    compareField(a.to_id, b.to_id) ||
    compareField(a.edge_type, b.edge_type)
  );
}

/** The identity of a record, usable as a Map/Set key. */
export function edgeKey(edge) {
  return `${edge.from_id}\u0000${edge.to_id}\u0000${edge.edge_type}`;
}

/** @returns {EdgeRecord[]} Unique records in canonical order. */
export function canonicalEdges(edges) {
  const unique = new Map();
  for (const { from_id, to_id, edge_type } of edges)
    unique.set(edgeKey({ from_id, to_id, edge_type }), { from_id, to_id, edge_type });
  return [...unique.values()].sort(compareEdges);
}

/** @returns {string} The canonical file text: header, unique sorted rows, LF endings. */
export function serializeEdges(edges) {
  const rows = canonicalEdges(edges).map((edge) =>
    FIELDS.map((f) => escapeField(edge[f])).join('\t')
  );
  return [EDGES_HEADER, ...rows].join('\n') + '\n';
}

/**
 * Parse and validate edge-file text. Never throws: every problem is returned
 * with its 1-based line number, and valid rows are returned even when others fail.
 * @param {string} text
 * @returns {{edges: (EdgeRecord & {line: number})[], errors: {line: number, reason: string}[]}}
 */
export function parseEdges(text) {
  const errors = [];
  const edges = [];
  if (text.startsWith('\uFEFF')) errors.push({ line: 1, reason: 'file starts with a BOM' });
  const body = text.replace(/^\uFEFF/, '');
  if (body.includes('\r')) {
    const line = body.slice(0, body.indexOf('\r')).split('\n').length;
    errors.push({ line, reason: 'raw CR found; rows must end with LF only' });
  }
  if (body.length > 0 && !body.endsWith('\n'))
    errors.push({ line: body.split('\n').length, reason: 'last row has no final LF' });
  const lines = body.replace(/\n$/, '').split('\n');
  if (lines[0].replace(/\r$/, '') !== EDGES_HEADER)
    errors.push({
      line: 1,
      reason: `incorrect header; expected "${EDGES_HEADER.replace(/\t/g, '\\t')}"`,
    });
  const seen = new Set();
  let previous = null;
  for (let i = 1; i < lines.length; i++) {
    const line = i + 1;
    const fields = lines[i].replace(/\r$/, '').split('\t');
    if (fields.length !== FIELDS.length) {
      errors.push({ line, reason: `expected ${FIELDS.length} fields, found ${fields.length}` });
      continue;
    }
    let record;
    try {
      const decoded = fields.map(unescapeField);
      record = { from_id: decoded[0], to_id: decoded[1], edge_type: decoded[2] };
    } catch (error) {
      errors.push({ line, reason: error.message });
      continue;
    }
    const empty = FIELDS.find((f) => record[f] === '');
    if (empty) {
      errors.push({ line, reason: `empty ${empty}` });
      continue;
    }
    if (!AUTHORED_EDGE_TYPES.includes(record.edge_type)) {
      errors.push({
        line,
        reason: `unknown authored edge type "${record.edge_type}" (expected one of ${AUTHORED_EDGE_TYPES.join(', ')})`,
      });
      continue;
    }
    const key = edgeKey(record);
    if (seen.has(key)) {
      errors.push({ line, reason: 'duplicate record' });
      continue;
    }
    if (previous && compareEdges(previous, record) > 0)
      errors.push({
        line,
        reason: 'noncanonical order; rows must be sorted by from_id, to_id, edge_type',
      });
    seen.add(key);
    previous = record;
    edges.push({ ...record, line });
  }
  return { edges, errors };
}

/** Absolute edge-file path for a project root. */
export function edgesPath(root) {
  return path.join(root, EDGES_FILE);
}

/**
 * Read the project's edge file. A missing file is an error: only `launch`
 * creates it.
 * @returns {{text: string, edges: (EdgeRecord & {line: number})[], errors: {line: number, reason: string}[]}}
 */
export function readEdgesFile(root) {
  const file = edgesPath(root);
  need(
    fs.existsSync(file),
    `${EDGES_FILE} is missing. Only launch creates it; restore it from Git, or run launch for a new project.`
  );
  const text = fs.readFileSync(file, 'utf8');
  return { text, ...parseEdges(text) };
}

/** Block the thread for `ms` without spinning the CPU. */
function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** True when `pid` names a live process on this machine. */
function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}

/** A lock younger than this whose PID cannot be read is still being written: treat it as held. */
const YOUNG_LOCK_MS = 2000;

/** Inode and content of the lock file, or null when it is gone. */
function readLock(lock) {
  try {
    const { ino, mtimeMs } = fs.statSync(lock, { bigint: true });
    return { ino, mtimeMs: Number(mtimeMs), text: fs.readFileSync(lock, 'utf8') };
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

/**
 * The PID on the first line of a lock, or NaN when it has none. A lock holds
 * `<pid>\n<token>\n`; a lock from an older version holds only `<pid>\n`.
 */
function lockHolder(text) {
  const match = /^(\d+)(?:\n|$)/.exec(text);
  return match ? Number.parseInt(match[1], 10) : NaN;
}

/**
 * True when `current` is still the lock file that `owned` describes. The inode
 * alone is not enough: Linux file systems reuse a freed inode at once, so a
 * newer lock can carry the same inode. Its content (PID and random token) differs.
 */
function sameLock(current, owned) {
  return Boolean(current && owned && current.ino === owned.ino && current.text === owned.text);
}

/**
 * Remove a stale lock only if it is still the file that was judged stale. The
 * lock is renamed to a unique tombstone first (one process wins the rename);
 * if the tombstone turns out to be a different, newer lock (other inode or
 * other content), it is linked back.
 */
function removeStaleLock(lock, seen) {
  const tomb = `${lock}.${process.pid}.${randomBytes(4).toString('hex')}.stale.tmp`;
  try {
    fs.renameSync(lock, tomb);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  if (!sameLock(readLock(tomb), seen)) {
    try {
      fs.linkSync(tomb, lock);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
  fs.rmSync(tomb, { force: true });
}

/**
 * Take the lock atomically: write this PID and a random token to a private
 * temp file, then hard-link it to the lock name. The link either creates a
 * complete lock file or fails with EEXIST, so no reader ever sees a
 * half-written lock of ours.
 * @returns {{ino: bigint, text: string} | null} Our lock, or null when it is held.
 */
function tryAcquire(lock) {
  const tmp = `${lock}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
  const text = `${process.pid}\n${randomBytes(16).toString('hex')}\n`;
  fs.writeFileSync(tmp, text);
  try {
    fs.linkSync(tmp, lock);
    return { ino: fs.statSync(tmp, { bigint: true }).ino, text };
  } catch (error) {
    if (error.code === 'EEXIST') return null;
    throw error;
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

/**
 * Run `fn` holding the project's edge-write lock: a lock file holding this
 * process's PID and a random token, created atomically. A lock whose process
 * is dead is removed; a live holder is waited for up to `timeoutMs`. A lock
 * with no readable PID counts as held while it is younger than two seconds (a
 * writer from an older version may still be filling it), and as stale after
 * that. On release the lock is deleted only while it still has our inode and
 * our content.
 */
export function withEdgeLock(root, fn, { timeoutMs = 10000 } = {}) {
  const lock = path.join(root, LOCK_FILE);
  fs.mkdirSync(path.dirname(lock), { recursive: true });
  const deadline = Date.now() + timeoutMs;
  let mine;
  for (;;) {
    mine = tryAcquire(lock);
    if (mine !== null) break;
    const seen = readLock(lock);
    if (!seen) continue;
    const holder = lockHolder(seen.text);
    const unreadable = !Number.isInteger(holder);
    const held = unreadable ? Date.now() - seen.mtimeMs < YOUNG_LOCK_MS : alive(holder);
    if (!held) {
      removeStaleLock(lock, seen);
      continue;
    }
    need(
      Date.now() < deadline,
      unreadable
        ? `${LOCK_FILE} is being taken by another process; retry`
        : `${LOCK_FILE} is held by process ${holder}; retry when it exits`
    );
    sleep(20);
  }
  try {
    return fn();
  } finally {
    if (sameLock(readLock(lock), mine)) fs.rmSync(lock, { force: true });
  }
}

/**
 * The one write path for `edges.tsv`. Under the lock, re-read the current file,
 * apply `mutate` to its records, validate the result and replace the file
 * atomically. The file is left untouched when it is invalid or `mutate` throws.
 * @param {string} root
 * @param {(edges: EdgeRecord[]) => EdgeRecord[]} mutate
 * @returns {{changed: boolean, edges: EdgeRecord[]}}
 */
export function updateEdges(root, mutate) {
  return withEdgeLock(root, () => {
    const current = readEdgesFile(root);
    need(
      current.errors.length === 0,
      `${EDGES_FILE} is invalid (line ${current.errors[0]?.line}: ${current.errors[0]?.reason}); fix it before writing`
    );
    const records = current.edges.map(({ from_id, to_id, edge_type }) => ({
      from_id,
      to_id,
      edge_type,
    }));
    const next = serializeEdges(mutate(records));
    const check = parseEdges(next);
    need(
      check.errors.length === 0,
      `refusing to write an invalid ${EDGES_FILE}: ${check.errors[0]?.reason}`
    );
    if (next !== current.text) atomicWrite(edgesPath(root), next);
    return { changed: next !== current.text, edges: canonicalEdges(records) };
  });
}

/**
 * Three-way merge of edge records by identity. A record survives when it is in
 * both sides, or was added by one side; a base record deleted by either side
 * stays deleted.
 * @param {EdgeRecord[]} base
 * @param {EdgeRecord[]} ours
 * @param {EdgeRecord[]} theirs
 * @returns {EdgeRecord[]}
 */
export function mergeEdges(base, ours, theirs) {
  const keys = (list) => new Set(list.map(edgeKey));
  const [b, o, t] = [keys(base), keys(ours), keys(theirs)];
  const all = new Map([...base, ...ours, ...theirs].map((e) => [edgeKey(e), e]));
  const kept = [];
  for (const [key, edge] of all) {
    const inBase = b.has(key);
    const keep = inBase ? o.has(key) && t.has(key) : o.has(key) || t.has(key);
    if (keep) kept.push(edge);
  }
  return canonicalEdges(kept);
}
