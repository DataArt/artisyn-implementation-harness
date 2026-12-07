#!/usr/bin/env node
/** Emit a reviewable launch plan. Does not install files or perform INTENT reasoning. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { agentFields, loadManifest, renderItem } from './provider-adapter.mjs';
import { piAgentTools } from './lib/agent-format.mjs';
import { walk } from './lib/fs-walk.mjs';
import { sha256 } from './lib/fs-safe.mjs';
import { resolvePlanReplacements } from './lib/tokens.mjs';
import { parseArgs } from './lib/cli.mjs';
import { SAFE_NAME_RE } from './lib/constants.mjs';

// The shared Agent Skills folder. Codex renders skills here, and pi also reads it.
const SHARED_SKILLS = '.agents/skills';
// The package itself is never hidden from pi, wherever a channel placed it (AD-5).
const PACKAGE_SKILL = 'implementation-harness';
// Host names as root instructions print them, e.g. the `@docs-writer (pi)` row.
const HOST_LABELS = { claude: 'Claude', codex: 'Codex', copilot: 'Copilot', pi: 'pi' };

// Every file this script's own output causes to be re-rendered again at
// materialize time — so a plan built against one version can't silently be
// consumed by a different one.
const ADAPTER_SOURCES = [
  'scripts/provider-adapter.mjs',
  'scripts/lib/manifest.mjs',
  'scripts/lib/constants.mjs',
  'scripts/lib/agent-format.mjs',
  'scripts/lib/mcp-config.mjs',
];

function assertSelectionShape(manifest, selection) {
  const providers = selection.providers;
  if (
    !Array.isArray(providers) ||
    !providers.length ||
    new Set(providers).size !== providers.length ||
    providers.some((p) => !Object.hasOwn(manifest.providers, p))
  )
    throw new Error('Select a unique, nonempty list of manifest providers');
  if (!/^[a-zA-Z0-9_-]+$/.test(selection.run_id ?? ''))
    throw new Error('A simple run_id is required');
  const skills = selection.skills ?? [];
  const agents = selection.agents ?? [];
  if (!Array.isArray(skills) || skills.some((s) => !SAFE_NAME_RE.test(s)))
    throw new Error('Invalid selected skill');
  if (
    !Array.isArray(agents) ||
    agents.some((a) => !SAFE_NAME_RE.test(a.template) || !SAFE_NAME_RE.test(a.name))
  )
    throw new Error('Agents need template and name');
  return { providers, skills, agents };
}

/** A file-collecting closure bound to one plan: reads a canonical source,
 * resolves its project-token replacements against the plan's growing `knowns`,
 * and appends a plan file entry with its frozen source hash and reviewed
 * existing-target hash.
 */
function createFileAdder(root, packageRoot, plan) {
  return (source, target, provider, extra = {}) => {
    const { instanceKnowns = {}, ...options } = extra;
    const bytes = fs.readFileSync(path.join(packageRoot, source));
    const text = bytes.toString('utf8');
    const { replacements, preserve_tokens } = resolvePlanReplacements(text, {
      planKnowns: plan.knowns,
      instanceKnowns,
      agentName: extra.agent_name,
    });
    const existing = path.join(root, target);
    plan.files.push({
      source,
      source_sha256: sha256(bytes),
      target,
      provider,
      expected_target_sha256: fs.existsSync(existing) ? sha256(fs.readFileSync(existing)) : null,
      replacements,
      preserve_tokens,
      ...options,
    });
  };
}

/** Instance knowns every agent gets in addition to its own selection knowns:
 * its chosen installed name, so the layer template's `{{LAYER_NAME}}` (and
 * equivalents on other templates) always resolves without per-caller wiring.
 */
function agentInstanceKnowns(agent) {
  return {
    ...agent.knowns,
    LAYER_NAME: {
      value: agent.name,
      source: 'launch selection: component identity',
      status: 'confirmed',
    },
  };
}

function planSkillFiles(provider, providerConfig, skill, manifest, packageRoot, add) {
  const base = `canonical/${manifest.canonical.skills}/${skill}`;
  if (
    !fs.existsSync(path.join(packageRoot, base, 'TEMPLATE.md')) ||
    !fs.existsSync(path.join(packageRoot, base, 'INTENT.md'))
  )
    throw new Error(`Incomplete skill ${skill}`);
  for (const file of walk(path.join(packageRoot, base))) {
    // INTENT is authoring guidance in the bootstrap package, not an installable
    // artifact. The orchestrator reads it directly while deriving the permanent file.
    if (file === manifest.intentFilename) continue;
    const target = `${providerConfig.skills}/${skill}/${file === manifest.skillEntrypoint.source ? manifest.skillEntrypoint.target : file}`;
    add(`${base}/${file}`, target, provider, {
      intent: `${base}/INTENT.md`,
      derive: [
        {
          rule: `${base}/INTENT.md`,
          action:
            'Read this source directly from the bootstrap package; apply applicable project substitutions, conditionals and verification checks to the permanent output, then record evidence. Never copy INTENT.md into the project.',
        },
      ],
    });
  }
  for (const file of manifest.runtimeFiles)
    add(
      `canonical/${providerConfig.runtimeSource}/${file}`,
      `${providerConfig.skills}/${skill}/runtime/${file}`,
      provider
    );
}

/** Canonical tools pi has no name for. Launch drops them from the pi agent and the
 * receipt records them, so harvest never reads them as deletions (AD-8, AD-15).
 */
function piDroppedTools(packageRoot, source) {
  const text = fs.readFileSync(path.join(packageRoot, source), 'utf8');
  return { dropped_tools: piAgentTools(agentFields(text).tools).dropped };
}

function planAgentFiles(provider, providerConfig, agent, manifest, packageRoot, add) {
  const base = `canonical/${manifest.canonical.agents}/${agent.template}`;
  const extension =
    providerConfig.agentExtension ?? (providerConfig.agentFormat === 'toml' ? 'toml' : 'md');
  add(`${base}/TEMPLATE.md`, `${providerConfig.agents}/${agent.name}.${extension}`, provider, {
    ...(provider === 'pi' ? piDroppedTools(packageRoot, `${base}/TEMPLATE.md`) : {}),
    render: 'agent',
    agent_name: agent.name,
    instanceKnowns: agentInstanceKnowns(agent),
    intent: `${base}/INTENT.md`,
    derive: [
      {
        rule: `${base}/INTENT.md`,
        action: 'Specialize role from project evidence and verify the installed provider format.',
      },
    ],
  });
}

/** `.pi/settings.json` `skills` entries that hide duplicate lifecycle skills from pi
 * (AD-5): one per selected skill already in `.agents/skills`, or rendered there by
 * another selected provider in this plan. Never the package itself.
 */
function piSkillExclusions(root, manifest, providers, skills) {
  const renderedThere = providers.some(
    (p) => p !== 'pi' && manifest.providers[p].skills === SHARED_SKILLS
  );
  return skills
    .filter(
      (skill) =>
        skill !== PACKAGE_SKILL &&
        (renderedThere || fs.existsSync(path.join(root, SHARED_SKILLS, skill)))
    )
    .map((skill) => `!**/${SHARED_SKILLS}/${skill}/**`);
}

/** Collect native config renderings by physical destination. Configuration paths
 * can be shared by any selected providers; no provider pair owns this decision.
 * The pi settings rendering carries its frozen `skill_exclusions`, so the comparison,
 * the materialize re-render and a reserved derivation all render the same bytes.
 */
function planProviderConfig(provider, providerConfig, manifest, packageRoot, configs, exclusions) {
  const kinds = provider === 'codex' ? ['settings'] : ['settings', 'mcp'];
  for (const render of kinds) {
    const target = providerConfig[render];
    const source = `canonical/${manifest.canonical[render]}`;
    const extra =
      provider === 'pi' && render === 'settings' ? { skill_exclusions: exclusions } : {};
    const desired = renderItem('', { provider, render, ...extra }, packageRoot, manifest);
    if (!configs.has(target)) configs.set(target, []);
    configs.get(target).push({ source, provider, render, ...extra, desired });
  }
}

/** A config candidate as the plan records it: everything but its rendered bytes. */
function withoutDesired(candidate) {
  const rendering = { ...candidate };
  delete rendering.desired;
  return rendering;
}

/** Equal bytes need one automatic write. Conflicting renderings or local edits
 * need one reviewed derivation. Freeze adapter inputs for every comparison below.
 */
function planConfigOutputs(configs, root, packageRoot, plan) {
  const add = createFileAdder(root, packageRoot, plan);
  for (const [target, candidates] of configs) {
    const first = candidates[0];
    const providers = [...new Set(candidates.map((item) => item.provider))].sort();
    const ownership = candidates.length > 1 ? { providers } : {};
    const existing = path.join(root, target);
    const current = fs.existsSync(existing) ? fs.readFileSync(existing) : null;
    const conflicting = candidates.some((item) => item.desired !== first.desired);
    if (conflicting || (current !== null && !current.equals(Buffer.from(first.desired)))) {
      plan.derived_outputs.push({
        target,
        ...ownership,
        expected_target_sha256: current === null ? null : sha256(current),
        rule: conflicting
          ? 'Reconcile differing native configuration renderings for this shared output once. Preserve unrelated settings, hooks, servers and local policy; verify compatibility with every listed provider.'
          : 'Reconcile canonical settings and MCP declarations with existing config. Preserve unrelated settings, hooks, servers and local policy; validate provider syntax.',
        renderings: candidates.map(withoutDesired),
        inputs: [],
      });
    } else {
      // All candidates render the same frozen bytes; one renderer writes them.
      const { source, provider, ...rendering } = withoutDesired(first);
      add(source, target, provider, { ...rendering, ...ownership });
    }
  }
}

/** The per-host values a shared root instruction file must state (AD-4). */
function sharedInstructionsRule(providers, manifest) {
  const hosts = providers.map((name) => {
    const p = manifest.providers[name];
    return `${HOST_LABELS[name] ?? name} invokes skills as \`${p.invocationPrefix}<name>\`, reads skills from \`${p.skills}\` and agents from \`${p.agents}\``;
  });
  const rows = providers.map((name) => `\`@docs-writer (${HOST_LABELS[name] ?? name})\``);
  return ` This file is shared by ${providers.map((n) => HOST_LABELS[n] ?? n).join(' and ')}. State each host-specific value per host: ${hosts.join('; ')}. Give the Agents table one docs-writer row per host: ${rows.join(' and ')}.`;
}

/** One root instruction output per path. Hosts sharing a path (Codex and pi share
 * `AGENTS.md`) get one derivation recorded with every owner, like shared config.
 */
function planInstructions(instructions, manifest, root, plan) {
  for (const [target, owners] of instructions) {
    const providers = [...owners].sort();
    const shared = providers.length > 1;
    plan.derived_outputs.push({
      target,
      ...(shared ? { providers } : {}),
      expected_target_sha256: fs.existsSync(path.join(root, target))
        ? sha256(fs.readFileSync(path.join(root, target)))
        : null,
      rule: `Derive ${providers.join(' and ')} root instructions from shared confirmed project facts. Preserve existing useful guidance and reference only installed skills and roles. Include an Agents table mapping each actual component, owned paths, specialist identity and responsibilities; never invent fixed component categories.${shared ? sharedInstructionsRule(providers, manifest) : ''}`,
      inputs: [],
    });
  }
}

function planProvider(provider, selected, manifest, root, packageRoot, plan, outputs) {
  const { skills, agents, exclusions } = selected;
  const providerConfig = manifest.providers[provider];
  const add = createFileAdder(root, packageRoot, plan);
  for (const skill of skills)
    planSkillFiles(provider, providerConfig, skill, manifest, packageRoot, add);
  for (const agent of agents)
    planAgentFiles(provider, providerConfig, agent, manifest, packageRoot, add);
  if (agents.length)
    for (const file of ['delegation.md', 'credentials.md'])
      add(
        `canonical/${providerConfig.runtimeSource}/${file}`,
        `${providerConfig.agentRuntime}/${file}`,
        provider
      );
  planProviderConfig(provider, providerConfig, manifest, packageRoot, outputs.configs, exclusions);
  const target = providerConfig.instructions;
  if (!outputs.instructions.has(target)) outputs.instructions.set(target, []);
  outputs.instructions.get(target).push(provider);
}

function freezeAdapterSources(manifest, packageRoot, plan) {
  for (const source of [
    'canonical/manifest.json',
    `canonical/${manifest.canonical.settings}`,
    `canonical/${manifest.canonical.mcp}`,
    ...ADAPTER_SOURCES,
  ])
    plan.adapter_sources.push({
      source,
      sha256: sha256(fs.readFileSync(path.join(packageRoot, source))),
    });
}

function assertNoDuplicateTargets(plan) {
  const targets = plan.files.map((f) => f.target).concat(plan.derived_outputs.map((f) => f.target));
  if (new Set(targets).size !== targets.length) throw new Error('Duplicate selected outputs');
}

export function buildPlan(root, packageRoot, selection) {
  const manifest = loadManifest(packageRoot);
  const { providers, skills, agents } = assertSelectionShape(manifest, selection);
  const plan = {
    schema_version: 1,
    run_id: selection.run_id,
    providers,
    knowns: selection.knowns ?? {},
    adapter_sources: [],
    files: [],
    derived_outputs: [],
  };
  const outputs = { configs: new Map(), instructions: new Map() };
  const exclusions = providers.includes('pi')
    ? piSkillExclusions(root, manifest, providers, skills)
    : [];
  for (const provider of providers)
    planProvider(
      provider,
      { skills, agents, exclusions },
      manifest,
      root,
      packageRoot,
      plan,
      outputs
    );
  planInstructions(outputs.instructions, manifest, root, plan);
  planConfigOutputs(outputs.configs, root, packageRoot, plan);
  freezeAdapterSources(manifest, packageRoot, plan);
  assertNoDuplicateTargets(plan);
  return plan;
}

function main() {
  const args = parseArgs(process.argv.slice(2), {
    options: ['--root', '--package', '--selection'],
    defaults: {
      root: process.cwd(),
      package: path.dirname(path.dirname(fileURLToPath(import.meta.url))),
    },
  });
  if (!args.selection)
    throw new Error(
      'Usage: plan-provider-launch.mjs --selection FILE [--root ROOT] [--package PACKAGE]'
    );
  console.log(
    JSON.stringify(
      buildPlan(
        fs.realpathSync(args.root),
        fs.realpathSync(args.package),
        JSON.parse(fs.readFileSync(args.selection, 'utf8'))
      ),
      null,
      2
    )
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
