import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { result } from '../graders/grading.ts';
import type { GraderBinding } from '../graders/_types.ts';
import { fixtures } from '../../fixtures/_registry.ts';
import { PROVIDERS } from '../utils/providers.ts';
import { agentRunSucceeded } from '../graders/_registry.ts';
import type { ScenarioDefinition, StepContext } from './_types.ts';

const OG_DIR = 'docs/.og';
const EDGES_FILE = `${OG_DIR}/edges.tsv`;
const CACHE_FILE = `${OG_DIR}/graph-cache.json`;
const NEW_DOC = 'docs/Reindex Fixture Doc.md';
const REFERENCE_TARGET = 'docs/Reindex Reference Target.md';
const CACHE_BEFORE = 'reindexGraphCacheBefore';

/** The operational-graph package's deployed files — mirrors
 * `docs-adoption.grader.ts`'s `DOCS_GRAPH_FILES`, deliberately not imported
 * from there since that list is Cleanup's concern and this one is this
 * scenario's own fixture setup. */
const OG_FILES = [
  'cli.mjs',
  'constants.mjs',
  'utils.mjs',
  'docs.mjs',
  'edges.mjs',
  'graph.mjs',
  'tsv.mjs',
  'edges.tsv',
];

/** B+ frontmatter for a fixture doc, so `migrate --check` reports nothing pending
 * and the unattended run never reaches Step 0b's confirmation prompt. */
const fixtureFrontmatter = (title: string, extra = ''): string =>
  `---\ntype: Reference\ntitle: ${title}\n${extra}generated: { by: process:e2e-fixture, at: 2026-01-01T00:00:00Z }\n` +
  `updated: { by: process:e2e-fixture, at: 2026-01-01T00:00:00Z }\n---\n\n`;

function runNode(args: string[], cwd: string): void {
  const outcome = spawnSync('node', args, { cwd, encoding: 'utf8' });
  if (outcome.status !== 0)
    throw new Error(`node ${args.join(' ')} failed in ${cwd}:\n${outcome.stderr}`);
}

/**
 * Simulates launch's own "Materialize operational graph" stage having
 * already completed — deterministically, in test setup — so this scenario
 * tests `reindex-graph` as a standalone follow-up operation. The launch
 * stage itself is `bootstrapScenario`'s concern (`docsGraphAdopted()`), not
 * this one's.
 */
async function seedMaterializedGraph({ grade }: StepContext): Promise<void> {
  const workspace = grade.workspaces[0];
  const ogSrc = path.join(workspace.packageRoot, 'canonical/docs/.og');
  const ogDest = path.join(workspace.root, OG_DIR);
  fs.mkdirSync(ogDest, { recursive: true });
  for (const file of OG_FILES) fs.copyFileSync(path.join(ogSrc, file), path.join(ogDest, file));
  fs.copyFileSync(path.join(ogSrc, 'gitignore'), path.join(ogDest, '.gitignore'));
  fs.copyFileSync(path.join(ogSrc, 'gitattributes'), path.join(ogDest, '.gitattributes'));
  fs.writeFileSync(path.join(ogDest, 'og.config.json'), '{}\n');
  runNode([path.join(ogDest, 'cli.mjs'), 'build', '--dir', workspace.root], workspace.root);
  fs.writeFileSync(
    path.join(workspace.root, REFERENCE_TARGET),
    fixtureFrontmatter(
      'Reindex Reference Target',
      'description: A second fixture doc for the content-reference scan\ntags: [fixture]\n'
    ) +
      '# Reindex Reference Target\n\nA second fixture doc for the content-reference scan to point at.\n'
  );
  runNode([path.join(ogDest, 'cli.mjs'), 'build', '--dir', workspace.root], workspace.root);
  grade.artifacts.set(CACHE_BEFORE, fs.readFileSync(path.join(workspace.root, CACHE_FILE)));
  fs.writeFileSync(
    path.join(workspace.root, NEW_DOC),
    fixtureFrontmatter('Reindex Fixture Doc') +
      `# Reindex Fixture Doc\n\nAdded after the graph was already materialized. Implements ` +
      `[Reindex Reference Target](./Reindex%20Reference%20Target.md).\n`
  );
}

/** The one thing this scenario proves: a standalone `reindex-graph` run
 * picks up a doc added after the graph already existed — without redeploying
 * the tool itself (no copy step, unlike launch's Materialize stage). */
const reindexGraphPickedUpNewDoc = (): GraderBinding => (c) => {
  const workspace = c.workspaces[0];
  const failures: string[] = [];
  const docPath = path.join(workspace.root, NEW_DOC);
  const content = fs.readFileSync(docPath, 'utf8');
  if (!/^---\nid: /.test(content)) failures.push(`${NEW_DOC} did not get an id assigned`);
  const after = fs.readFileSync(path.join(workspace.root, CACHE_FILE));
  const before = c.artifacts.get(CACHE_BEFORE) as Buffer;
  if (Buffer.compare(before, after) === 0)
    failures.push(`${CACHE_FILE} is byte-identical to before the reindex — it was not rebuilt`);
  else if (!after.toString('utf8').includes(JSON.stringify(NEW_DOC)))
    failures.push(`${CACHE_FILE} does not list ${NEW_DOC}`);
  return result('reindex-graph/picked-up-new-doc', failures);
};

/** The second thing this scenario proves: `reindex-graph`'s default run
 * includes the intelligent frontmatter scan (reference's Step 2), not just
 * the deterministic build — the fixture doc has neither `description:` nor
 * `tags:` to start, and nothing but the agent reading its content can
 * write them (`cli.mjs` never derives or writes either itself). */
const reindexGraphWroteFrontmatter = (): GraderBinding => (c) => {
  const docPath = path.join(c.workspaces[0].root, NEW_DOC);
  const content = fs.readFileSync(docPath, 'utf8');
  const failures: string[] = [];
  if (!/^description:/m.test(content)) failures.push(`${NEW_DOC} has no description: frontmatter`);
  if (!/^tags:/m.test(content)) failures.push(`${NEW_DOC} has no tags: frontmatter`);
  return result('reindex-graph/wrote-frontmatter', failures);
};

/** The third thing this scenario proves: Step 2b's content-reference scan ran —
 * the fixture doc explicitly links `REFERENCE_TARGET` in its own prose, which
 * only a content-reading agent can turn into an edge (`cli.mjs` has no
 * markdown-link parser of its own). */
const reindexGraphWroteReferenceEdge = (): GraderBinding => (c) => {
  const root = c.workspaces[0].root;
  const idOf = (rel: string): string | undefined =>
    /^id: *['"]?([^'"\n]+)/m.exec(fs.readFileSync(path.join(root, rel), 'utf8'))?.[1]?.trim();
  const [from, to] = [idOf(NEW_DOC), idOf(REFERENCE_TARGET)];
  if (!from || !to)
    return result('reindex-graph/wrote-reference-edge', [
      `could not read both doc ids (from=${Boolean(from)}, to=${Boolean(to)})`,
    ]);
  const rows = fs
    .readFileSync(path.join(root, EDGES_FILE), 'utf8')
    .split('\n')
    .slice(1)
    .map((line) => line.split('\t'));
  const edge = rows.some(([f, t]) => f === from && t === to);
  return result(
    'reindex-graph/wrote-reference-edge',
    edge ? [] : [`no authored edge from ${NEW_DOC} to ${REFERENCE_TARGET} in ${EDGES_FILE}`]
  );
};

export const reindexGraphScenario: ScenarioDefinition = {
  id: 'reindex-graph',

  requires: {
    fixtures: [fixtures.multiContainerProject],
    configurations: ['stubbed-baseline'],
    hosts: [PROVIDERS.claude],
    providers: [PROVIDERS.claude],
  },
  workspaces: 1,
  installPackage: true,

  steps: [
    { id: 'seed', run: seedMaterializedGraph },
    {
      id: 'reindex',
      agent: {
        prompt: (c) =>
          `/implementation-harness reindex-graph (package at ${path.relative(
            c.workspaces[0].root,
            c.workspaces[0].packageRoot
          )})`,
        timeoutMs: 8 * 60_000,
      },
      graders: [
        agentRunSucceeded(),
        reindexGraphPickedUpNewDoc(),
        reindexGraphWroteFrontmatter(),
        reindexGraphWroteReferenceEdge(),
      ],
    },
  ],
};
