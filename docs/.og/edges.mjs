// Edges store (the in-memory edge list of the calculated graph) plus the
// derived mirrors-consistent/mirrors-gap computation: an exact,
// case-sensitive basename diff of each HLD container against its LLD folder,
// per docs/Engineering Guide/Documentation/02 Structure.md.
import fs from 'node:fs';
import path from 'node:path';
import { toPosixRelative, parseKeywords } from './utils.mjs';
import { HLD_ROOT, LLD_ROOT, VALID_NAME, KEYWORD_MATCH_MIN_SHARED } from './constants.mjs';

/**
 * @typedef {Object} EdgeRow
 * @property {string} from_id
 * @property {string} to_id
 * @property {string} edge_type
 * @property {number} derived
 */

/**
 * Interface: `queryFrom`/`all` are the two read paths; `counts` and
 * `authoredTouching` summarize. Authored edges are written only through
 * `tsv.mjs`'s `updateEdges`; this store never persists anything.
 */
export class EdgesStore {
  /** @param {EdgeRow[]} [rows] The calculated graph's edges. */
  constructor(rows = []) {
    this.rows = rows.map((row) => ({ ...row }));
  }

  /** @returns {EdgeRow[]} */
  queryFrom(fromId, edgeType) {
    return this.rows.filter(
      (edge) => edge.from_id === fromId && (!edgeType || edge.edge_type === edgeType)
    );
  }

  /** @returns {EdgeRow[]} */
  all() {
    return [...this.rows];
  }

  /** @returns {{authored: number, derived: number}} Edge counts by kind. */
  counts() {
    const counts = { authored: 0, derived: 0 };
    for (const edge of this.rows) counts[edge.derived ? 'derived' : 'authored'] += 1;
    return counts;
  }

  /** @returns {EdgeRow[]} Every authored (derived=0) edge with an endpoint in `docIds`. */
  authoredTouching(docIds) {
    const ids = new Set(docIds);
    return this.rows.filter(
      (edge) => edge.derived === 0 && (ids.has(edge.from_id) || ids.has(edge.to_id))
    );
  }
}

/** @returns {string[]} Every `<hldRoot>/<version>/Containers/*.md` file, across all versions. */
function containerFiles(hldRoot) {
  if (!fs.existsSync(hldRoot)) return [];
  return fs
    .readdirSync(hldRoot, { withFileTypes: true })
    .filter((version) => version.isDirectory())
    .flatMap((version) => {
      const containersDir = path.join(hldRoot, version.name, 'Containers');
      if (!fs.existsSync(containersDir)) return [];
      return fs
        .readdirSync(containersDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
        .map((entry) => path.join(containersDir, entry.name));
    });
}

/**
 * One container file's result: a skip (malformed name) or a mirrors edge
 * (consistent or gap, by whether its LLD folder exists).
 * @returns {{skip: {path: string, reason: string}}|{edge: {fromPath: string, toPlaceholder: string, edgeType: string}}}
 */
function classifyContainer(dir, file) {
  const name = path.basename(file, '.md');
  if (!VALID_NAME.test(name))
    return {
      skip: { path: toPosixRelative(dir, file), reason: `malformed container name: "${name}"` },
    };
  const lldFolder = path.join(dir, LLD_ROOT, name);
  const consistent = fs.existsSync(lldFolder) && fs.statSync(lldFolder).isDirectory();
  return {
    edge: {
      fromPath: toPosixRelative(dir, file),
      toPlaceholder: `lld-folder:${name}`,
      edgeType: consistent ? 'mirrors-consistent' : 'mirrors-gap',
    },
  };
}

/**
 * Diff every `<HLD_ROOT>/<version>/Containers/<Name>.md` against
 * `<LLD_ROOT>/<Name>/`. A malformed `<Name>` is skipped and reported, never aborts.
 * @param {string} dir Project root.
 * @returns {{edges: {fromPath: string, toPlaceholder: string, edgeType: string}[], skipped: {path: string, reason: string}[]}}
 */
export function computeMirrors(dir) {
  const edges = [];
  const skipped = [];
  for (const file of containerFiles(path.join(dir, HLD_ROOT))) {
    const result = classifyContainer(dir, file);
    if ('skip' in result) skipped.push(result.skip);
    else edges.push(result.edge);
  }
  return { edges, skipped };
}

/**
 * Every doc pair sharing at least `KEYWORD_MATCH_MIN_SHARED` normalized
 * `tags:` tokens — computed from the stored column alone, never by
 * reading a doc's file content (that's the whole point: no LLM call, no
 * re-read, just a comparison over data `2a`'s one pass already wrote).
 * @param {import('./docs.mjs').DocRow[]} docs
 * @returns {{fromId: string, toId: string}[]} One row per matching pair
 *   (`fromId` < `toId` lexicographically — undirected, stored once).
 */
export function computeKeywordMatches(docs) {
  const tokenized = docs
    .map((doc) => ({ id: doc.id, tokens: new Set(parseKeywords(doc.tags)) }))
    .filter((doc) => doc.tokens.size > 0);
  const matches = [];
  for (let i = 0; i < tokenized.length; i++) {
    for (let j = i + 1; j < tokenized.length; j++) {
      const shared = [...tokenized[i].tokens].filter((token) => tokenized[j].tokens.has(token));
      if (shared.length < KEYWORD_MATCH_MIN_SHARED) continue;
      const [fromId, toId] = [tokenized[i].id, tokenized[j].id].sort();
      matches.push({ fromId, toId });
    }
  }
  return matches;
}
