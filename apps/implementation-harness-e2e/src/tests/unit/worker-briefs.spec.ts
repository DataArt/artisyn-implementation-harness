/** GH-39: worker briefs name their search scope and hand off earlier findings, and
 * generated component agents carry a search-scope line. Checks the canonical
 * delegation pages directly, then renders the `layer` and `infra` agent templates
 * through the real plan -> materialize pipeline in an isolated copy of the package.
 * Run via `nx run implementation-harness-e2e:unit`.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- plain ESM .mjs, no type declarations published
import { buildPlan } from '../../../../../skills/implementation-harness/scripts/plan-provider-launch.mjs';

const origin = fileURLToPath(
  new URL('../../../../../skills/implementation-harness', import.meta.url)
);
const ADAPTORS = ['claude', 'codex', 'copilot', 'pi'] as const;
const OUTPUTS = {
  claude: { agents: '.claude/agents', extension: 'md', runtime: '.claude/harness-runtime' },
  codex: { agents: '.codex/agents', extension: 'toml', runtime: '.codex/harness-runtime' },
  copilot: { agents: '.github/agents', extension: 'agent.md', runtime: '.github/harness-runtime' },
  pi: { agents: '.pi/agents', extension: 'md', runtime: '.pi/harness-runtime' },
} as const;
const WARNING = 'Never run ripgrep across `packages/processor/vendor/`.';

/** The brief rules every delegation page must state (AC-1, AC-2). Pages wrap lines,
 * so phrases are matched on whitespace-collapsed text. */
function expectBriefRules(source: string) {
  const page = source.replace(/\s+/g, ' ');
  expect(page).toMatch(/directories the worker may search/i);
  expect(page).toMatch(/files it reads first/i);
  expect(page).toMatch(/repository root/i);
  expect(page).toMatch(/earlier workers/i);
  expect(page).toMatch(/files they mapped/i);
  expect(page).toMatch(/traps/i);
  expect(page).toMatch(/return the files it mapped/i);
}

describe('worker brief rules in the canonical delegation pages', () => {
  for (const adaptor of ADAPTORS)
    it(`${adaptor} delegation page requires search scope, first reads and hand-off`, () => {
      expectBriefRules(
        fs.readFileSync(path.join(origin, 'canonical/adaptors', adaptor, 'delegation.md'), 'utf8')
      );
    });
});

describe('search-scope line in generated component agents', () => {
  // Created inside the test, so a filtered or skipped run leaves no temp directory.
  let root = '';
  const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');
  const agent = (provider: keyof typeof OUTPUTS, name: string) =>
    read(`${OUTPUTS[provider].agents}/${name}.${OUTPUTS[provider].extension}`);

  const materialize = () => {
    const pkg = path.join(root, 'implementation-harness');
    fs.mkdirSync(pkg);
    for (const folder of ['canonical', 'scripts'])
      fs.cpSync(path.join(origin, folder), path.join(pkg, folder), { recursive: true });
    const selection = {
      run_id: 'briefs',
      providers: [...ADAPTORS],
      skills: [],
      agents: [
        {
          template: 'layer',
          name: 'processor',
          knowns: {
            LAYER_PATH: { value: 'packages/processor', source: 'fixture', status: 'verified' },
            LAYER_SEARCH_WARNINGS: {
              value: WARNING,
              source: 'packages/processor/AGENTS.md',
              status: 'verified',
            },
          },
        },
        {
          template: 'layer',
          name: 'web',
          knowns: {
            LAYER_PATH: { value: 'apps/web', source: 'fixture', status: 'verified' },
          },
        },
        {
          template: 'infra',
          name: 'infra',
          knowns: {
            INFRA_APP_PATH: { value: 'infra/', source: 'fixture', status: 'verified' },
          },
        },
      ],
      knowns: {},
    };
    const planFile = path.join(root, 'plan.json');
    fs.writeFileSync(planFile, JSON.stringify(buildPlan(root, pkg, selection)));
    const result = spawnSync(
      process.execPath,
      [
        path.join(pkg, 'scripts/materialize-launch.mjs'),
        '--root',
        root,
        '--package',
        pkg,
        '--plan',
        planFile,
        '--write',
      ],
      { encoding: 'utf8' }
    );
    expect(result.status, result.stderr + result.stdout).toBe(0);
  };

  it('renders the default search rule, copies warnings only where known, and installs the brief rules', () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'worker-briefs-'));
    try {
      materialize();
      for (const provider of ADAPTORS) {
        const processor = agent(provider, 'processor');
        expect(processor).toMatch(/Search: only under `packages\/processor\/`/);
        expect(processor).toMatch(/Never grep or glob from the repository root/);
        expect(processor).toContain(WARNING);

        // No warnings known for `web`: the default rule still renders; the warnings
        // token may stay unresolved for launch to adapt or remove.
        const web = agent(provider, 'web');
        expect(web).toMatch(/Search: only under `apps\/web\/`/);
        expect(web).toMatch(/Never grep or glob from the repository root/);
        expect(web).not.toContain(WARNING);

        const infra = agent(provider, 'infra');
        expect(infra).toMatch(/Search: only under `infra\/`/);
        expect(infra).toMatch(/Never grep or glob from the repository root/);
        expect(infra).not.toContain(WARNING);

        expectBriefRules(read(`${OUTPUTS[provider].runtime}/delegation.md`));
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
