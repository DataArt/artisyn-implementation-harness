// Types for graph-json.mjs, so the TypeScript site code can import the adapter.
export const SCHEMA_VERSION: 1;

export interface WebDocsGraphDoc {
  id: string;
  tier: string | null;
  path: string;
  title: string | null;
}

export interface WebDocsGraphEdge {
  from_id: string;
  to_id: string;
  edge_type: string;
}

export interface WebDocsGraph {
  schemaVersion: 1;
  revision: string;
  docs: WebDocsGraphDoc[];
  edges: WebDocsGraphEdge[];
}

export interface DogfoodGraph {
  schemaVersion: 1;
  revision: string;
  nodes: { id: string; tier: string; title: string; path: string }[];
  edges: [string, string, string][];
}

export function buildProjection(view: 'web-docs', opts?: { dir?: string }): WebDocsGraph;
export function buildProjection(view: 'dogfood', opts?: { dir?: string }): DogfoodGraph;
export function validateProjection<T extends WebDocsGraph | DogfoodGraph>(
  view: 'web-docs' | 'dogfood',
  data: T
): T;
