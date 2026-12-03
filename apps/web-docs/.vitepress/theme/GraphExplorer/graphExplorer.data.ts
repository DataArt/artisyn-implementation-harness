import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineLoader } from 'vitepress';
import {
  buildProjection,
  type WebDocsGraph,
  type WebDocsGraphDoc,
  type WebDocsGraphEdge,
} from '../../../../../scripts/ci/graph-json.mjs';

// The public shapes come from the adapter's own types (graph-json.d.mts).
export type GraphDoc = WebDocsGraphDoc;
export type GraphEdge = WebDocsGraphEdge;

// The page gets no edges at build time: the canvas draws only from the live
// graph.json once it passes validation.
export type GraphExplorerData = Omit<WebDocsGraph, 'edges'>;

// In a build, config.ts `buildEnd` reads the projection under this registry
// key, so graph.json and the page come from one computation. Not exported:
// VitePress replaces this module's exports with `data` on the client.
const GRAPH_KEY = Symbol.for('web-docs:graph');

const dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(dirname, '../../../../..');
// Watch globs must use forward slashes on every platform.
const REPO_ROOT_POSIX = REPO_ROOT.split(path.sep).join('/');
const repoGlob = (relative: string) => path.posix.join(REPO_ROOT_POSIX, relative);

// Build-time graph data from the shared read-only adapter
// (scripts/ci/graph-json.mjs). It reads the docs Markdown, the tracked edge
// file and the scope config. The page renders its document list from these
// docs and embeds the revision, which the live graph.json must match. A
// broken graph input throws here and fails the build on purpose.
export default defineLoader({
  watch: [
    repoGlob('docs/**/*.md'),
    repoGlob('docs/.og/edges.tsv'),
    repoGlob('docs/.og/og.config.json'),
    repoGlob('docs/.ogignore'),
    repoGlob('docs/.og/*.mjs'),
    repoGlob('scripts/ci/graph-json*.mjs'),
  ],
  load(): GraphExplorerData {
    const graph = buildProjection('web-docs', { dir: REPO_ROOT });
    if (process.env.NODE_ENV === 'production') {
      (globalThis as unknown as Record<symbol, WebDocsGraph | undefined>)[GRAPH_KEY] = graph;
    }
    return { schemaVersion: graph.schemaVersion, revision: graph.revision, docs: graph.docs };
  },
});

// VitePress's Vite plugin rewrites this module at load time to export a
// `data` const (the `load()` result above) — a virtual transform `tsc`
// can't see. This ambient declaration is type-only (erased, never
// implemented here) so consumers can `import { data } from
// './graphExplorer.data'` and have it typecheck, matching VitePress's own
// documented pattern for typed data loaders.
export declare const data: GraphExplorerData;
