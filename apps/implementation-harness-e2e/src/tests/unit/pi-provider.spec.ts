/* eslint-disable @typescript-eslint/no-explicit-any -- plans and adapter exports are untyped ESM. */
/** Pi as the fourth provider (DESIGN-20261207-0R8A): manifest entry and prefix validator,
 * agent and config rendering, the launch plan and receipt, the host-keyed docs-writer row,
 * and the pi rules in the runtime procedures, launch references and patch references.
 * Covers plan AC-1 to AC-11 and AC-14. Run via `nx run implementation-harness-e2e:unit`.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { describe, it, expect } from 'vitest';
import { parse as parseYaml } from 'yaml';
// @ts-expect-error -- plain ESM .mjs
import { buildPlan } from '../../../../../skills/implementation-harness/scripts/plan-provider-launch.mjs';
import {
  renderAgent,
  renderConfig,
  providerText,
  loadManifest,
  // @ts-expect-error -- plain ESM .mjs
} from '../../../../../skills/implementation-harness/scripts/provider-adapter.mjs';
// @ts-expect-error -- plain ESM .mjs
import { refreshDocsWriterRow } from '../../../../../skills/implementation-harness/scripts/refresh-docs-writer-row.mjs';
// Namespace imports: a named import of an export that does not exist yet (`piAgentTools`)
// would fail the whole file at link time instead of failing one case.
// @ts-expect-error -- plain ESM .mjs
import * as agentFormat from '../../../../../skills/implementation-harness/scripts/lib/agent-format.mjs';
// @ts-expect-error -- plain ESM .mjs
import * as constants from '../../../../../skills/implementation-harness/scripts/lib/constants.mjs';

const origin = fileURLToPath(
  new URL('../../../../../skills/implementation-harness', import.meta.url)
);
const PI_ENTRY = {
  skills: '.pi/skills',
  agents: '.pi/agents',
  instructions: 'AGENTS.md',
  settings: '.pi/settings.json',
  mcp: '.pi/mcp.json',
  invocationPrefix: '/skill:',
  agentFormat: 'markdown',
  agentRuntime: '.pi/harness-runtime',
  runtimeSource: 'adaptors/pi',
};
const settings = { schemaVersion: 1, pi: {} };
const mcp = {
  mcpServers: {
    local: { command: 'demo', args: ['--stdio'], env: { TOKEN: '${TOKEN}' } },
    remote: { url: 'https://example.test/mcp', bearerTokenEnvVar: 'AUTH_TOKEN' },
  },
};
const agent =
  '---\nname: reviewer\ndescription: Review a change\ntools: Read, Glob, Grep, Write, Edit, Bash, Task, WebSearch, WebFetch, mcp__demo__check\n---\nReview the supplied changes.\n';
const read = (rel: string) => fs.readFileSync(path.join(origin, rel), 'utf8');

/** A copy of the package in a scratch project. Render and plan cases seed
 * `adaptors/pi` from the Copilot procedures when the pi ones are absent, so they test
 * the planner and renderers; the pi procedure text has its own content checks.
 */
function fixture(prefix = 'pi-launch-') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const pkg = path.join(root, 'bootstrap');
  for (const dir of ['canonical', 'scripts'])
    fs.cpSync(path.join(origin, dir), path.join(pkg, dir), { recursive: true });
  const pi = path.join(pkg, 'canonical/adaptors/pi');
  if (!fs.existsSync(pi))
    fs.cpSync(path.join(pkg, 'canonical/adaptors/copilot'), pi, { recursive: true });
  const run = (plan: any, mode = '--write') => {
    const planFile = path.join(root, 'plan.json');
    fs.writeFileSync(planFile, JSON.stringify(plan));
    return spawnSync(
      process.execPath,
      [
        path.join(pkg, 'scripts/materialize-launch.mjs'),
        '--root',
        root,
        '--package',
        pkg,
        '--plan',
        planFile,
        mode,
      ],
      { encoding: 'utf8' }
    );
  };
  const receipt = (runId: string) =>
    JSON.parse(
      fs.readFileSync(
        path.join(root, `.harness/state/launch/runs/${runId}/materialization.json`),
        'utf8'
      )
    );
  const canonical = (file: string) =>
    JSON.parse(fs.readFileSync(path.join(pkg, 'canonical', file), 'utf8'));
  return {
    root,
    pkg,
    run,
    receipt,
    canonical,
    cleanup: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}

/** A scratch package root holding only `canonical/manifest.json`, for validator cases. */
function manifestFixture(manifest: any) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-manifest-'));
  fs.mkdirSync(path.join(dir, 'canonical'));
  fs.writeFileSync(path.join(dir, 'canonical/manifest.json'), JSON.stringify(manifest));
  return dir;
}
const baseManifest = () => JSON.parse(read('canonical/manifest.json'));

/** Reference pages wrap lines and use tables. Split into blocks (paragraphs, table rows,
 * headings, list items), collapse whitespace, then split sentences, so a rule matches
 * when one sentence or table row states all of its parts.
 */
function sentences(text: string): string[] {
  return text
    .split(/\n\s*\n|\n(?=\s*(?:[|#>]|[-*] |\d+\. ))/)
    .map((block) => block.replace(/\s+/g, ' ').trim())
    .flatMap((block) => block.split(/(?<=[.!?])\s+(?=[A-Z`*(])/))
    .filter(Boolean);
}
const states = (text: string, ...parts: RegExp[]) =>
  sentences(text).some((sentence) => parts.every((part) => part.test(sentence)));

/** The body of a `## <title>` section, up to the next `## ` heading; '' when absent. */
function section(text: string, title: RegExp): string {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => /^## /.test(line) && title.test(line.slice(3)));
  if (start < 0) return '';
  const end = lines.findIndex((line, index) => index > start && /^## /.test(line));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
}

describe('pi manifest entry and validator', () => {
  it('AC-1: declares pi with the AD-2 paths and renders /skill: invocations', () => {
    const manifest = loadManifest(origin);
    expect(manifest.providers.pi).toEqual(PI_ENTRY);
    expect(providerText('{{provider:invoke:dev}}', 'pi', manifest)).toBe('/skill:dev');
    expect(
      providerText(
        '{{provider:skills_root}}/dev {{provider:agents_root}}/x.{{provider:agent_extension}} {{provider:agent_runtime}} {{provider:instructions_file}}',
        'pi',
        manifest
      )
    ).toBe('.pi/skills/dev .pi/agents/x.md .pi/harness-runtime AGENTS.md');
    expect(JSON.parse(read('canonical/settings.json'))).toHaveProperty('pi');
  });

  it.each(['/', '$', '/skill:'])('AC-2: accepts the invocation prefix %j', (prefix) => {
    const base = baseManifest();
    const dir = manifestFixture({
      ...base,
      providers: { ...base.providers, pi: { ...PI_ENTRY, invocationPrefix: prefix } },
    });
    try {
      expect(loadManifest(dir).providers.pi.invocationPrefix).toBe(prefix);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it.each(['/skill:ab', '/s kill'])('AC-2: rejects the invocation prefix %j', (prefix) => {
    const base = baseManifest();
    const dir = manifestFixture({
      ...base,
      providers: { ...base.providers, pi: { ...PI_ENTRY, invocationPrefix: prefix } },
    });
    try {
      expect(() => loadManifest(dir)).toThrow('Unsupported provider format');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('AC-2: names pi among the providers the renderers support', () => {
    expect(constants.PROVIDER_NAMES).toEqual(['claude', 'codex', 'copilot', 'pi']);
  });
});

describe('pi rendering', () => {
  it('AC-3: renders name, description and mapped lower-case tools, never model', () => {
    const result = renderAgent(agent.replace('tools:', 'model: sonnet\ntools:'), 'pi', 'reviewer');
    const fields = parseYaml(result.match(/^---\n([\s\S]*?)\n---/)![1]);
    expect(Object.keys(fields).sort()).toEqual(['description', 'name', 'tools']);
    expect(fields).toMatchObject({ name: 'reviewer', description: 'Review a change' });
    expect(result).toMatch(/^tools: read, find, grep, write, edit, bash$/m);
    expect(result).not.toContain('mcp__');
    expect(result).toContain('Review the supplied changes.');
  });

  it('AC-3: piAgentTools maps known tools and lists the dropped ones', () => {
    expect(typeof agentFormat.piAgentTools).toBe('function');
    expect(agentFormat.piAgentTools('Read, Glob, mcp__atlassian__*')).toEqual({
      tools: ['read', 'find'],
      dropped: ['mcp__atlassian__*'],
    });
    expect(agentFormat.piAgentTools('Read, Edit, Write, Glob, Grep, Bash')).toEqual({
      tools: ['read', 'edit', 'write', 'find', 'grep', 'bash'],
      dropped: [],
    });
  });

  it('AC-4: renders .pi/mcp.json with environment references only', () => {
    const text = renderConfig('mcp', 'pi', settings, mcp);
    expect(JSON.parse(text)).toEqual({
      mcpServers: {
        local: { command: 'demo', args: ['--stdio'], env: { TOKEN: '${TOKEN}' } },
        remote: {
          url: 'https://example.test/mcp',
          headers: { Authorization: 'Bearer ${AUTH_TOKEN}' },
        },
      },
    });
    expect(text).not.toMatch(/"auth"|oauth|"!/i);
    expect(mcp.mcpServers.remote).toHaveProperty('bearerTokenEnvVar');
    expect(() =>
      renderConfig('mcp', 'pi', settings, {
        mcpServers: { bad: { command: 'demo', env: { TOKEN: 'literal' } } },
      })
    ).toThrow('environment variable');
  });
});

describe('pi launch plan and receipt', () => {
  it('AC-5: plans skills, runtime, agents, settings, MCP and AGENTS.md at the pi paths', () => {
    const f = fixture();
    try {
      const runtimeFiles: string[] = f.canonical('manifest.json').runtimeFiles;
      const selection = {
        run_id: 'pi',
        providers: ['pi'],
        skills: ['dev'],
        agents: [{ template: 'architect', name: 'architect' }],
      };
      const plan = buildPlan(f.root, f.pkg, selection);
      expect(plan).toEqual(buildPlan(f.root, f.pkg, selection));
      const files = new Map<string, any>(plan.files.map((item: any) => [item.target, item]));
      expect(files.get('.pi/skills/dev/SKILL.md')).toMatchObject({
        source: 'canonical/skills/dev/TEMPLATE.md',
      });
      for (const file of runtimeFiles)
        expect(files.get(`.pi/skills/dev/runtime/${file}`)).toMatchObject({
          source: `canonical/adaptors/pi/${file}`,
        });
      expect(files.get('.pi/agents/architect.md')).toMatchObject({
        render: 'agent',
        agent_name: 'architect',
      });
      for (const file of ['delegation.md', 'credentials.md'])
        expect(files.get(`.pi/harness-runtime/${file}`)).toMatchObject({
          source: `canonical/adaptors/pi/${file}`,
        });
      expect(files.get('.pi/settings.json')).toMatchObject({ render: 'settings' });
      expect(files.get('.pi/mcp.json')).toMatchObject({ render: 'mcp' });
      expect(plan.files.every((item: any) => item.provider === 'pi')).toBe(true);
      expect(plan.files.every((item: any) => item.target.startsWith('.pi/'))).toBe(true);
      const instructions = plan.derived_outputs.filter((item: any) => item.target === 'AGENTS.md');
      expect(instructions).toHaveLength(1);
      expect(instructions[0].providers).toBeUndefined();

      for (const mode of ['--check', '--write']) {
        const result = f.run(plan, mode);
        expect(result.status, result.stderr).toBe(0);
      }
      expect(fs.existsSync(path.join(f.root, '.pi/skills/dev/SKILL.md'))).toBe(true);
      expect(fs.readFileSync(path.join(f.root, '.pi/agents/architect.md'), 'utf8')).toContain(
        '.pi/harness-runtime/delegation.md'
      );
      for (const folder of ['.claude', '.codex', '.github', '.agents'])
        expect(fs.existsSync(path.join(f.root, folder))).toBe(false);
    } finally {
      f.cleanup();
    }
  });

  it.each([
    ['codex', 'pi'],
    ['pi', 'codex'],
  ])(
    'AC-6: plans one shared AGENTS.md for %s+%s with per-host values',
    (...providers: string[]) => {
      const f = fixture();
      try {
        const plan = buildPlan(f.root, f.pkg, { run_id: 'shared', providers });
        const shared = plan.derived_outputs.filter((item: any) => item.target === 'AGENTS.md');
        expect(shared).toHaveLength(1);
        expect(shared[0].providers).toEqual(['codex', 'pi']);
        const rule: string = shared[0].rule;
        for (const value of [
          '.agents/skills',
          '.pi/skills',
          '.codex/agents',
          '.pi/agents',
          '@docs-writer (Codex)',
          '@docs-writer (pi)',
        ])
          expect(rule).toContain(value);
        expect(rule).toMatch(/\$(<[a-z-]+>|[a-z])/);
        expect(rule).toMatch(/\/skill:(<[a-z-]+>|[a-z])/);
        const result = f.run(plan);
        expect(result.status, result.stderr).toBe(0);
        expect(
          f.receipt('shared').derived_outputs.find((item: any) => item.target === 'AGENTS.md')
            .providers
        ).toEqual(['codex', 'pi']);
      } finally {
        f.cleanup();
      }
    }
  );

  /** A verified launch run from an earlier launch, as the planner reads it. */
  const verifiedRun = (root: string, id: string, providers: string[], verified = true) => {
    const dir = path.join(root, '.harness/state/launch/runs', id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'materialization.json'), JSON.stringify({ providers }));
    if (verified)
      fs.writeFileSync(path.join(dir, 'verification.json'), JSON.stringify({ status: 'verified' }));
  };

  // Addendum 2 (RF-19): an incremental launch sees hosts that an earlier verified launch installed.
  it.each([
    ['codex', 'pi'],
    ['pi', 'codex'],
  ])(
    'AC-6: a %s-only launch after a verified %s launch plans a shared AGENTS.md',
    (selected: string, installed: string) => {
      const f = fixture();
      try {
        verifiedRun(f.root, 'earlier', [installed]);
        verifiedRun(f.root, 'unverified', ['claude'], false);
        const plan = buildPlan(f.root, f.pkg, { run_id: 'later', providers: [selected] });
        const shared = plan.derived_outputs.filter((item: any) => item.target === 'AGENTS.md');
        expect(shared).toHaveLength(1);
        expect(shared[0].providers).toEqual(['codex', 'pi']);
        expect(shared[0].rule).toContain('@docs-writer (Codex)');
        expect(shared[0].rule).toContain('@docs-writer (pi)');
        // Installed hosts widen ownership only: no other host's files or instructions.
        expect(plan.files.every((item: any) => item.provider === selected)).toBe(true);
        expect(plan.derived_outputs.some((item: any) => item.target === 'CLAUDE.md')).toBe(false);
        const result = f.run(plan);
        expect(result.status, result.stderr).toBe(0);
      } finally {
        f.cleanup();
      }
    }
  );

  it('AC-6: an earlier Claude launch does not widen a pi-only AGENTS.md', () => {
    const f = fixture();
    try {
      verifiedRun(f.root, 'earlier', ['claude']);
      const plan = buildPlan(f.root, f.pkg, { run_id: 'later', providers: ['pi'] });
      const instructions = plan.derived_outputs.filter((item: any) =>
        ['AGENTS.md', 'CLAUDE.md'].includes(item.target)
      );
      expect(instructions).toHaveLength(1);
      expect(instructions[0].target).toBe('AGENTS.md');
      expect(instructions[0].providers).toBeUndefined();
    } finally {
      f.cleanup();
    }
  });

  it('AC-6: plans both CLAUDE.md and AGENTS.md for Claude and pi', () => {
    const f = fixture();
    try {
      const plan = buildPlan(f.root, f.pkg, { run_id: 'claude-pi', providers: ['claude', 'pi'] });
      const targets = plan.derived_outputs.map((item: any) => item.target);
      expect(targets.filter((target: string) => target === 'CLAUDE.md')).toHaveLength(1);
      expect(targets.filter((target: string) => target === 'AGENTS.md')).toHaveLength(1);
    } finally {
      f.cleanup();
    }
  });

  // Addendum 1 (RF-18): the harness never edits pi's `skills` list. Duplicates in a
  // Codex+pi project are solved by the project, not by launch.
  it('AC-7: renders settings.pi only and never plans skill exclusions', () => {
    const f = fixture();
    try {
      fs.mkdirSync(path.join(f.root, '.agents/skills/dev'), { recursive: true });
      const selection = { run_id: 'settings', providers: ['codex', 'pi'], skills: ['dev'] };
      const rendered = renderConfig(
        'settings',
        'pi',
        f.canonical('settings.json'),
        f.canonical('mcp.json')
      );
      expect(JSON.parse(rendered)).toEqual(f.canonical('settings.json').pi);
      expect(JSON.parse(rendered)).not.toHaveProperty('skills');

      const plan = buildPlan(f.root, f.pkg, selection);
      const entry = plan.files.find((item: any) => item.target === '.pi/settings.json');
      expect(entry).not.toHaveProperty('skill_exclusions');
      expect(JSON.stringify(plan)).not.toContain('skill_exclusions');
      const result = f.run(plan);
      expect(result.status, result.stderr).toBe(0);
      expect(
        JSON.parse(fs.readFileSync(path.join(f.root, '.pi/settings.json'), 'utf8'))
      ).not.toHaveProperty('skills');

      // A project's own `skills` list is local: launch reserves it and never rewrites it.
      const local = '{"skills":["!**/.agents/skills/dev/**"]}\n';
      const project = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-local-settings-'));
      try {
        fs.mkdirSync(path.join(project, '.pi'));
        fs.writeFileSync(path.join(project, '.pi/settings.json'), local);
        const edited = buildPlan(project, f.pkg, { ...selection, run_id: 'local' });
        expect(edited.files.some((item: any) => item.target === '.pi/settings.json')).toBe(false);
        const reserved = edited.derived_outputs.find(
          (item: any) => item.target === '.pi/settings.json'
        );
        expect(reserved.renderings).toEqual([
          { source: 'canonical/settings.json', provider: 'pi', render: 'settings' },
        ]);
      } finally {
        fs.rmSync(project, { recursive: true, force: true });
      }
    } finally {
      f.cleanup();
    }
  });

  it('AC-8: records dropped_tools per pi agent in the plan and the receipt', () => {
    const f = fixture();
    try {
      const plan = buildPlan(f.root, f.pkg, {
        run_id: 'dropped',
        providers: ['codex', 'pi'],
        agents: [
          { template: 'architect', name: 'architect' },
          { template: 'scrum-master', name: 'scrum-master' },
        ],
      });
      const planned = (target: string) => plan.files.find((item: any) => item.target === target);
      expect(planned('.pi/agents/architect.md').dropped_tools).toEqual([]);
      expect(planned('.pi/agents/scrum-master.md').dropped_tools).toEqual(['mcp__atlassian__*']);
      const result = f.run(plan);
      expect(result.status, result.stderr).toBe(0);
      const files = f.receipt('dropped').files;
      const recorded = (target: string) => files.find((item: any) => item.target === target);
      expect(recorded('.pi/agents/architect.md').dropped_tools).toEqual([]);
      expect(recorded('.pi/agents/scrum-master.md').dropped_tools).toEqual(['mcp__atlassian__*']);
      expect(recorded('.codex/agents/architect.toml')).not.toHaveProperty('dropped_tools');
      const scrum = fs.readFileSync(path.join(f.root, '.pi/agents/scrum-master.md'), 'utf8');
      expect(scrum).toMatch(/^tools: read$/m);
      expect(scrum.match(/^---\n([\s\S]*?)\n---/)![1]).not.toContain('mcp__');
    } finally {
      f.cleanup();
    }
  });
});

describe('host-keyed docs-writer rows', () => {
  const table = (codex: string, pi: string) =>
    `# Team guide\n\n| Agent | Layer | Tools |\n| --- | --- | --- |\n| \`@docs-writer (Codex)\` | \`docs/\` | ${codex} |\n| \`@docs-writer (pi)\` | \`docs/\` | ${pi} |\n| @other-agent | source | Custom tool |\n`;
  const plain = (tools: string) =>
    `| Agent | Layer | Tools |\n| --- | --- | --- |\n| \`@docs-writer\` | \`docs/\` | ${tools} |\n`;

  it('AC-9: adds bash only to the pi row of a shared table, once', () => {
    const before = table('Workspace write', 'read, edit, write, find, grep');
    const after = refreshDocsWriterRow(before, 'pi');
    expect(after).toBe(table('Workspace write', 'read, edit, write, find, grep, bash'));
    expect(refreshDocsWriterRow(after, 'pi')).toBe(after);
    expect(refreshDocsWriterRow(after, 'codex')).toBe(after);
  });

  it('AC-9: finds the pi row when only the name is backticked', () => {
    const before = table('Workspace write', 'read, edit').replace(
      '`@docs-writer (pi)`',
      '`@docs-writer` (pi)'
    );
    const after = refreshDocsWriterRow(before, 'pi');
    expect(after).toBe(before.replace('| read, edit |', '| read, edit, bash |'));
    expect(refreshDocsWriterRow(after, 'pi')).toBe(after);
  });

  it('AC-9: updates the plain row in a pi-only file', () => {
    expect(refreshDocsWriterRow(plain('read, edit'), 'pi')).toBe(plain('read, edit, bash'));
    expect(refreshDocsWriterRow(plain('read, edit, bash'), 'pi')).toBe(plain('read, edit, bash'));
  });

  it('AC-9: the CLI edits a shared AGENTS.md once per host row', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pi-rows-'));
    try {
      const file = path.join(root, 'AGENTS.md');
      fs.writeFileSync(file, table('Workspace write', 'read, edit'));
      const args = [
        path.join(origin, 'scripts/refresh-docs-writer-row.mjs'),
        '--dir',
        root,
        '--provider',
        'codex',
        '--provider',
        'pi',
      ];
      for (let repeat = 0; repeat < 2; repeat++) {
        const result = spawnSync(process.execPath, args, { encoding: 'utf8' });
        expect(result.status, result.stderr).toBe(0);
        expect(fs.readFileSync(file, 'utf8')).toBe(table('Workspace write', 'read, edit, bash'));
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('pi runtime procedures', () => {
  const procedure = (file: string) => read(`canonical/adaptors/pi/${file}`);

  it('AC-10: ships the eight runtime files the manifest names', () => {
    const runtimeFiles: string[] = baseManifest().runtimeFiles;
    expect(runtimeFiles).toHaveLength(8);
    for (const file of runtimeFiles)
      expect(fs.existsSync(path.join(origin, 'canonical/adaptors/pi', file)), file).toBe(true);
  });

  it('AC-10: each procedure states a detect, a native and a fallback path', () => {
    for (const file of baseManifest().runtimeFiles as string[]) {
      const text = procedure(file);
      expect(text, file).toMatch(/\bdetect/i);
      expect(text, file).toMatch(/\bnative\b/i);
      expect(text, file).toMatch(/\bfallback\b/i);
    }
  });

  it('AC-10: review records pending or blocked and never calls self-review independent', () => {
    const text = procedure('review.md');
    expect(text).toMatch(/`?pending`?/);
    expect(text).toMatch(/`?blocked`?/);
    expect(states(text, /self-review/i, /\bnever\b/i, /independent/i)).toBe(true);
    expect(text.replace(/\s+/g, ' ')).not.toMatch(/self-review (is|counts as|as an?) independent/i);
  });

  it('AC-10: delegation passes agentScope both, checks child trust and records the fallback reason', () => {
    const text = procedure('delegation.md');
    expect(text.replace(/\s+/g, ' ')).toContain('agentScope: "both"');
    expect(states(text, /child/i, /trust/i)).toBe(true);
    expect(states(text, /fallback reason/i, /record/i)).toBe(true);
  });

  it('AC-10: delegation never adds --approve and never answers the project-agent prompt', () => {
    const text = procedure('delegation.md');
    expect(states(text, /\bnever\b/i, /--approve/)).toBe(true);
    expect(states(text, /\bnever\b/i, /answer|confirm/i, /project-agent/i, /prompt/i)).toBe(true);
    expect(states(text, /developer/i, /prompt/i, /never counts as/i, /approval/i)).toBe(true);
  });

  it('AC-10: host capabilities point to canonical/adaptors/pi/', () => {
    expect(read('references/host-capabilities.md').replace(/\s+/g, ' ')).toContain(
      '`canonical/adaptors/pi/`'
    );
  });
});

describe('pi in the launch references', () => {
  it('AC-11: the Q6 provider list and the launch plan name pi', () => {
    const q6 = read('references/launch/02-launch-questions.md')
      .split('\n')
      .find((line) => /^\|\s*Q6\s*\|/.test(line));
    expect(q6).toMatch(/\bpi\b/i);
    expect(read('references/launch/01a-launch-plan.md')).toContain('`pi`');
  });

  it('AC-11: Block C covers the pi instruction, settings and MCP files', () => {
    const block = section(read('references/launch/01b-launch-install.md'), /^Block C\b/);
    expect(block).not.toBe('');
    expect(states(block, /AGENTS\.md/, /\bpi\b/i)).toBe(true);
    expect(block).toContain('.pi/settings.json');
    expect(block).toContain('.pi/mcp.json');
    expect(states(block, /\.pi\/settings\.json/, /reserved derivation/i)).toBe(true);
  });

  it('AC-11: the ## Pi section lists the rendered files', () => {
    const pi = section(read('references/launch/08-provider-launch.md'), /^Pi\s*$/);
    for (const value of [
      '.pi/skills',
      '.pi/agents',
      '.pi/settings.json',
      '.pi/mcp.json',
      '.pi/harness-runtime',
      'AGENTS.md',
      '/skill:implementation-harness launch',
    ])
      expect(pi).toContain(value);
  });

  it('AC-11: the ## Pi section lists dropped tools in the launch report as the stated exception', () => {
    const pi = section(read('references/launch/08-provider-launch.md'), /^Pi\s*$/);
    expect(states(pi, /dropped/i, /launch report/i)).toBe(true);
    expect(states(pi, /exception/i, /unsupported fields/i)).toBe(true);
  });

  it('AC-11: the ## Pi section states the duplicate-skill warning and the project-level fix', () => {
    const pi = section(read('references/launch/08-provider-launch.md'), /^Pi\s*$/);
    expect(states(pi, /warn/i, /duplicate|same name/i)).toBe(true);
    expect(states(pi, /`\.pi\/skills`/, /\buses\b|\bwins\b/i)).toBe(true);
    expect(states(pi, /\bnever\b/i, /`skills` list/)).toBe(true);
    expect(states(pi, /!\*\*\/\.agents\/skills\/<name>\/\*\*/, /own `\.pi\/settings\.json`/)).toBe(
      true
    );
    expect(pi).toContain('`pi config`');
  });

  it('AC-11: the ## Pi section states the shared AGENTS.md rule', () => {
    const pi = section(read('references/launch/08-provider-launch.md'), /^Pi\s*$/);
    expect(states(pi, /AGENTS\.md/, /shared/i, /codex/i)).toBe(true);
  });

  it('AC-11: the ## Pi section ends with trust, then /reload, as next steps', () => {
    const pi = section(read('references/launch/08-provider-launch.md'), /^Pi\s*$/);
    expect(states(pi, /next step/i, /trust/i, /\/reload/)).toBe(true);
    expect(pi.indexOf('/trust')).toBeGreaterThan(-1);
    expect(pi.indexOf('/trust')).toBeLessThan(pi.lastIndexOf('/reload'));
  });
});

describe('pi rules in the patch references (AD-15)', () => {
  const state = () => section(read('references/patch/06-patch-state.md'), /^Pi provider outputs/);
  const harvest = () => read('references/patch/04-patch-harvest.md');
  const apply = () => read('references/patch/05-patch-apply.md');

  it('AC-14: harvest maps pi tool names back to canonical names', () => {
    for (const text of [state(), harvest()]) {
      expect(text).toMatch(/`?find`?\s*(→|->|to)\s*`?Glob`?/);
      expect(text).toMatch(/`?bash`?\s*(→|->|to)\s*`?Bash`?/);
      expect(states(text, /\bnever\b/i, /promote/i, /\bpi\b/i)).toBe(true);
    }
  });

  it('AC-14: harvest never treats dropped_tools as deletions', () => {
    for (const text of [state(), harvest()])
      expect(states(text, /dropped_tools/, /deletions?/i, /\bnot\b|\bnever\b/i)).toBe(true);
  });

  it('AC-14: harvest treats skills entries in .pi/settings.json as project-owned', () => {
    for (const text of [state(), harvest()])
      expect(states(text, /`skills` entries/, /project-owned/i)).toBe(true);
    for (const text of [state(), harvest(), apply()]) expect(text).not.toMatch(/exclusion/i);
  });

  it('AC-14: the shared AGENTS.md record and the host-keyed docs-writer refresh', () => {
    expect(state()).toMatch(/providers: \[\s*"?codex"?,\s*"?pi"?\s*\]/);
    const text = apply();
    expect(text).toContain('--provider pi');
    expect(states(text, /docs-writer/i, /\(pi\)|keyed by host|host-keyed/i)).toBe(true);
  });
});
