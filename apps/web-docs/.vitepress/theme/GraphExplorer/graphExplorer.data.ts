import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineLoader } from 'vitepress';
import { buildProjection } from '../../../../../scripts/ci/graph-json.mjs';

export interface GraphDoc {
  id: string;
  tier: string | null;
  path: string;
  title: string | null;
}

export interface GraphEdge {
  from_id: string;
  to_id: string;
  edge_type: string;
}

export interface GraphExplorerData {
  schemaVersion: 1;
  revision: string;
  docs: GraphDoc[];
  edges: GraphEdge[];
}

const dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(dirname, '../../../../..');

// Build-time graph data. It comes from the shared read-only adapter
// (scripts/ci/graph-json.mjs), which reads the docs Markdown, the tracked
// edge file and the scope config. The same projection is written to
// graph.json in config.ts `buildEnd`, so the page and the JSON file share
// one revision. GraphExplorer renders the document list from this data and
// keeps it when the live graph.json fetch fails. A broken graph input throws
// here and fails the build on purpose.
export default defineLoader({
  watch: [
    path.join(REPO_ROOT, 'docs/**/*.md'),
    path.join(REPO_ROOT, 'docs/.og/edges.tsv'),
    path.join(REPO_ROOT, 'docs/.og/og.config.json'),
  ],
  load(): GraphExplorerData {
    return buildProjection('web-docs', { dir: REPO_ROOT });
  },
});

// VitePress's Vite plugin rewrites this module at load time to export a
// `data` const (the `load()` result above) — a virtual transform `tsc`
// can't see. This ambient declaration is type-only (erased, never
// implemented here) so consumers can `import { data } from
// './graphExplorer.data'` and have it typecheck, matching VitePress's own
// documented pattern for typed data loaders.
export declare const data: GraphExplorerData;
