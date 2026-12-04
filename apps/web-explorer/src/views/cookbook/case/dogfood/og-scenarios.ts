import type { Scenario } from '../../../landing/scenarios';

/**
 * A simulated terminal session against this repo's operational graph CLI
 * (`docs/.og/cli.mjs`). Every command and number below comes from a real run
 * on this repo on 2026-12-04; long outputs are cut where the line reads `…`.
 * The CLI prints JSON, so the results are shown as printed.
 */

export type OgScenarioId = 'check' | 'search' | 'query';

const CLI = 'node docs/.og/cli.mjs';
const REPORT =
  'docs/Stories/archive/[DEV-20261115-5DUE] Harness Distribution and Release Channels/impl/2-report.md';

export const ogScenarios: Record<OgScenarioId, Scenario<OgScenarioId>> = {
  check: {
    id: 'check',
    label: 'check',
    tab: 'check',
    command: 'cd artisyn-implementation-harness',
    stages: [
      {
        title: 'Validate the graph',
        explanation:
          'check loads every doc and every authored edge and reports what does not hold: edges that point at a missing doc, required frontmatter fields, index entries and knowledge-base bundles. An empty report is the bar for every doc change.',
        lines: [
          { kind: 'command', text: `${CLI} check --dir .` },
          { kind: 'result', text: '{' },
          { kind: 'result', text: '  "edgeErrors": [],' },
          { kind: 'result', text: '  "missingFields": [],' },
          { kind: 'result', text: '  "brokenIndexEntries": [],' },
          { kind: 'result', text: '  "unlistedConcepts": [],' },
          { kind: 'result', text: '  "unversionedBundles": [],' },
          { kind: 'result', text: '  "frontmatterErrors": [],' },
          { kind: 'result', text: '  "counts": { … every count is 0 }' },
          { kind: 'result', text: '}' },
          { kind: 'output', text: 'No errors across 250 docs and 277 authored edges' },
        ],
      },
      {
        title: 'Find docs with gaps',
        explanation:
          'Every doc carries a description and tags in its frontmatter, so an agent can pick the right doc without opening it. --missing lists the docs that lack either one.',
        lines: [
          { kind: 'command', text: `${CLI} list --dir . --missing description,tags` },
          { kind: 'result', text: '[]' },
          { kind: 'output', text: 'Every doc has a description and tags' },
        ],
      },
      {
        title: 'List every node',
        explanation:
          'list prints one record per doc: the id from its frontmatter, its tier and type, its path and its description. The tier comes from where the doc lives.',
        lines: [
          { kind: 'command', text: `${CLI} list --dir .` },
          { kind: 'result', text: '[' },
          { kind: 'result', text: '  {' },
          { kind: 'result', text: '    "id": "ca1e020e",' },
          { kind: 'result', text: '    "tier": "EngineeringGuide",' },
          { kind: 'result', text: '    "type": "Guide",' },
          { kind: 'result', text: '    "path": "docs/Engineering Guide/00 Overview.md",' },
          { kind: 'result', text: '    "title": "Engineering Guide",' },
          { kind: 'result', text: '    "tags": "[engineering guide, index, navigation]",' },
          { kind: 'result', text: '    …' },
          { kind: 'result', text: '  },' },
          { kind: 'result', text: '  …' },
          { kind: 'result', text: ']' },
          {
            kind: 'output',
            text: '250 docs: 156 Story · 40 Product · 23 Engineering Guide · 17 LLD · 13 HLD · 1 root index',
          },
        ],
      },
    ],
  },
  search: {
    id: 'search',
    label: 'search',
    tab: 'search',
    command: 'cd artisyn-implementation-harness',
    stages: [
      {
        title: 'Search by term',
        explanation:
          'search matches a term in the text of every doc in the graph and returns the id, path and title of each hit. One word is enough to see every tier that mentions a topic.',
        lines: [
          { kind: 'command', text: `${CLI} search --dir . --term giscus` },
          { kind: 'result', text: '[' },
          {
            kind: 'result',
            text: '  { "id": "ca1e020e", "path": "docs/Engineering Guide/00 Overview.md", … },',
          },
          {
            kind: 'result',
            text: '  { "id": "b54f7afc", "path": "docs/Engineering Guide/Infrastructure/04 Giscus Setup.md", … },',
          },
          {
            kind: 'result',
            text: '  { "id": "3a92c36e", "path": "docs/System Architecture (LLD)/Discuss/00. Overview.md", … },',
          },
          {
            kind: 'result',
            text: '  { "id": "f84dc7bb", "path": "docs/Target Architecture (HLD)/v1/Containers/Discuss.md", … },',
          },
          { kind: 'result', text: '  …' },
          { kind: 'result', text: ']' },
          {
            kind: 'output',
            text: '43 docs across all five tiers, from the setup guide to old stories',
          },
        ],
      },
      {
        title: 'Search the graph’s own docs',
        explanation:
          'The graph documents itself. Searching for its edge file finds the Operational Graph section of the product docs first, then the stories that built it.',
        lines: [
          { kind: 'command', text: `${CLI} search --dir . --term "edges.tsv"` },
          { kind: 'result', text: '[' },
          {
            kind: 'result',
            text: '  { "id": "9a5ad494", "path": "docs/Harness/07 Operational Graph/00 Overview.md", … },',
          },
          {
            kind: 'result',
            text: '  { "id": "04bbbf49", "path": "docs/Harness/07 Operational Graph/01 Ops Model.md", … },',
          },
          {
            kind: 'result',
            text: '  { "id": "92155727", "path": "docs/Harness/07 Operational Graph/02 Storage and Build Model.md", … },',
          },
          { kind: 'result', text: '  …' },
          { kind: 'result', text: ']' },
          { kind: 'output', text: '24 docs' },
        ],
      },
    ],
  },
  query: {
    id: 'query',
    label: 'query',
    tab: 'query',
    command: 'cd artisyn-implementation-harness',
    stages: [
      {
        title: 'Follow a story’s edges',
        explanation:
          'A finished story records the docs it changed as authored edges in docs/.og/edges.tsv. query returns them (derived: 0) together with the edges the CLI works out from shared keywords (derived: 1). It takes a path or an id.',
        lines: [
          { kind: 'command', text: `${CLI} query --dir . --related-to "${REPORT}"` },
          { kind: 'result', text: '[' },
          {
            kind: 'result',
            text: '  { "from_id": "760f83f5", "to_id": "028f0622", "edge_type": "impl-to-engineering-guide", "derived": 0 },',
          },
          {
            kind: 'result',
            text: '  { "from_id": "760f83f5", "to_id": "12ed86d1", "edge_type": "impl-to-lld", "derived": 0 },',
          },
          {
            kind: 'result',
            text: '  { "from_id": "760f83f5", "to_id": "77376e1f", "edge_type": "impl-to-hld", "derived": 0 },',
          },
          { kind: 'result', text: '  …' },
          {
            kind: 'result',
            text: '  { "from_id": "760f83f5", "to_id": "86f39066", "edge_type": "keyword-match", "derived": 1 },',
          },
          { kind: 'result', text: '  …' },
          { kind: 'result', text: ']' },
          {
            kind: 'output',
            text: '33 edges: 20 authored (7 LLD · 6 HLD · 6 Engineering Guide · 1 reference), 13 derived',
          },
        ],
      },
      {
        title: 'Filter by edge type',
        explanation:
          '--edge keeps one edge type. impl-to-lld answers "which component docs did this story change?" without reading the report.',
        lines: [
          {
            kind: 'command',
            text: `${CLI} query --dir . --related-to "${REPORT}" --edge impl-to-lld`,
          },
          { kind: 'result', text: '[' },
          {
            kind: 'result',
            text: '  { "from_id": "760f83f5", "to_id": "12ed86d1", "edge_type": "impl-to-lld", "derived": 0 },',
          },
          {
            kind: 'result',
            text: '  { "from_id": "760f83f5", "to_id": "21927675", "edge_type": "impl-to-lld", "derived": 0 },',
          },
          { kind: 'result', text: '  …' },
          { kind: 'result', text: ']' },
          { kind: 'output', text: '7 LLD docs, Harness Release Pipeline to E2E Graders' },
        ],
      },
      {
        title: 'Query an HLD container',
        explanation:
          'query follows the edges that leave a doc. Stories point at the Web Docs container, not the other way round, so asking about the container by id returns only derived edges, including mirrors-consistent to its LLD folder.',
        lines: [
          { kind: 'command', text: `${CLI} query --dir . --related-to 2f617a4e` },
          { kind: 'result', text: '[' },
          {
            kind: 'result',
            text: '  { "from_id": "2f617a4e", "to_id": "39a766bc", "edge_type": "keyword-match", "derived": 1 },',
          },
          { kind: 'result', text: '  …' },
          {
            kind: 'result',
            text: '  { "from_id": "2f617a4e", "to_id": "lld-folder:Web Docs", "edge_type": "mirrors-consistent", "derived": 1 }',
          },
          { kind: 'result', text: ']' },
          { kind: 'output', text: '21 derived edges; the 12 authored ones start at the stories' },
        ],
      },
    ],
  },
};

/** Read-only commands to run from the repo root. */
export const tryCommands = [
  { command: `${CLI} check --dir .`, text: 'Validate edges, frontmatter and indexes.' },
  { command: `${CLI} list --dir .`, text: 'Every doc with its id, tier, type and description.' },
  {
    command: `${CLI} list --dir . --missing description,tags`,
    text: 'Docs missing a description or tags.',
  },
  { command: `${CLI} search --dir . --term giscus`, text: 'Every doc that mentions a term.' },
  {
    command: `${CLI} query --dir . --related-to 760f83f5`,
    text: 'Authored and derived edges leaving a doc, by id or path.',
  },
  {
    command: `${CLI} query --dir . --related-to 760f83f5 --edge impl-to-lld`,
    text: 'Only the edges of one type.',
  },
];
