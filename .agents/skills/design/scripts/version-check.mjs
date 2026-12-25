#!/usr/bin/env node
/** Start-up version check for the `dev` and `design` skills (each skill ships an identical copy).
 *
 * Compares the harness version this project runs (`.harness/state/VERSION`, written by launch and
 * by a full `patch apply`) with the latest GitHub release, and prints a short message only when:
 *
 * - the project is behind: first line `Harness update available: <local> -> <latest> (channel: …)`,
 *   then `Update: <command>` when the recorded channel has a single update command, or
 *   `Manual: <steps>` when it does not, then `Then: <patch apply in the host's syntax>`;
 * - the deployed version is unknown (no or invalid `.harness/state/VERSION`): first line
 *   `Harness version unknown`, then `Then: <patch apply>`. No network call is made.
 *
 * In every other case (current, offline, timeout, HTTP error, malformed reply, opt-out) it prints
 * nothing. It always exits 0, writes no files, sends no token and no project data, and prints only
 * versions that match a strict semver pattern, never text from the remote reply.
 *
 * Usage: node version-check.mjs --invoke "<prefix>implementation-harness" --skills-root <dir>
 * Environment: CHECK_ARTISYN_HARNESS_VERSION=true|false (default true; false skips the check);
 * ARTISYN_HARNESS_PROJECT_ROOT forces the project root;
 * ARTISYN_HARNESS_RELEASES_API overrides the endpoint (https, or http on loopback only).
 *
 * Dependency-free on purpose: an installed skill cannot import the package's `bin/`, so the
 * version and command helpers below mirror `bin/lib/reporter.mjs` and `bin/lib/providers.mjs`;
 * a unit test keeps them in step.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const PACKAGE_NAME = '@dataart/artisyn-implementation-harness';
const REPO = 'DataArt/artisyn-implementation-harness';
const DEFAULT_API = `https://api.github.com/repos/${REPO}/releases/latest`;
const TIMEOUT_MS = 2000;
const EXIT_LIMIT_MS = 500;
const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const PACKAGE_NAME_PATTERN = /^@[a-z0-9-]+\/[a-z0-9-]+$/;
const LAST_LONG_TAG = '4.0.2';
const LONG_TAG_PREFIX = 'artisyn-implementation-harness-v';
const SKILL = 'implementation-harness';
const PROVIDER_OF_SKILLS_ROOT = {
  '.claude/skills': 'claude',
  '.pi/skills': 'pi',
  '.agents/skills': 'codex',
  '.github/skills': 'copilot',
};
const PREFIX = { claude: '/', pi: '/skill:', codex: '$', copilot: '/' };
const MARKETPLACE_PROVIDERS = ['claude', 'codex', 'copilot'];
const CHANNELS = ['npm', 'zip', 'marketplace', 'skills.sh', 'gh-skill', 'source'];
const INVOKE_PATTERN = /^(?:\/|\$|\/skill:)(?:[a-z-]+:)?implementation-harness$/;

// ------------------------------------------------------------------ versions (as reporter.mjs)

const parse = (version) => {
  const [core, ...rest] = String(version).split('-');
  return {
    numbers: core.split('.').map((part) => Number.parseInt(part, 10) || 0),
    pre: rest.length > 0 ? rest.join('-') : null,
  };
};

const compareIdentifiers = (a, b) => {
  const left = a.split('.');
  const right = b.split('.');
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    if (left[index] === undefined) return -1;
    if (right[index] === undefined) return 1;
    const numeric = /^\d+$/.test(left[index]) && /^\d+$/.test(right[index]);
    const difference = numeric
      ? Number(left[index]) - Number(right[index])
      : left[index].localeCompare(right[index]);
    if (difference !== 0) return difference < 0 ? -1 : 1;
  }
  return 0;
};

function compareVersions(a, b) {
  const left = parse(a);
  const right = parse(b);
  for (let index = 0; index < 3; index += 1) {
    const difference = (left.numbers[index] ?? 0) - (right.numbers[index] ?? 0);
    if (difference !== 0) return difference < 0 ? -1 : 1;
  }
  if (left.pre === right.pre) return 0;
  if (left.pre === null) return 1;
  if (right.pre === null) return -1;
  return compareIdentifiers(left.pre, right.pre);
}

const releaseTag = (version) =>
  compareVersions(version, LAST_LONG_TAG) <= 0 ? `${LONG_TAG_PREFIX}${version}` : `v${version}`;
const releaseAsset = (version) => `artisyn-implementation-harness-v${version}`;

/** The version a release tag names and the tag rebuilt from validated parts, or null:
 * `v<version>` or the long tag, nothing else.
 */
function parseTag(tag) {
  if (typeof tag !== 'string') return null;
  const prefix = tag.startsWith(LONG_TAG_PREFIX)
    ? LONG_TAG_PREFIX
    : tag.startsWith('v')
      ? 'v'
      : null;
  const version = prefix ? tag.slice(prefix.length) : null;
  return version && VERSION_PATTERN.test(version) ? { version, tag: `${prefix}${version}` } : null;
}

// ------------------------------------------------------------------ commands (as the CLI)

/** The single update command of a channel, or null when the update is manual. */
function updateCommand({ channel, name, version, provider }) {
  switch (channel) {
    case 'npm':
      return `npx ${name}@${version} update`;
    case 'marketplace':
      return provider === 'codex'
        ? 'codex plugin marketplace upgrade'
        : provider === 'copilot'
          ? 'copilot plugin update artisyn'
          : 'claude plugin update artisyn@dataart';
    case 'skills.sh':
      return 'npx skills update';
    case 'gh-skill':
      return `gh skill install ${REPO} ${SKILL}@${releaseTag(version)} --scope project`;
    default:
      return null;
  }
}

function manualSteps(channel, version) {
  const tag = releaseTag(version);
  const asset = releaseAsset(version);
  if (channel === 'zip')
    return `download ${asset}.zip and ${asset}.zip.sha256 from the GitHub Release tagged ${tag}, or run the bundled CLI: node <package>/bin/artisyn-implementation-harness.mjs update --version ${version}`;
  if (channel === 'source')
    return `update the source checkout to the ${tag} release (for example git pull)`;
  return 'update the harness through the channel it was installed from';
}

function patchApply(invoke, provider, channel) {
  const base = INVOKE_PATTERN.test(invoke ?? '') ? invoke : `${PREFIX[provider] ?? '/'}${SKILL}`;
  const command = `${base} patch apply`;
  return channel === 'marketplace' &&
    MARKETPLACE_PROVIDERS.includes(provider) &&
    !base.includes(`artisyn:${SKILL}`)
    ? command.replace(SKILL, `artisyn:${SKILL}`)
    : command;
}

// ------------------------------------------------------------------ project state

/** The host whose skills folder `skillsRoot` names: `.claude/skills`, `./.claude/skills` or an
 * absolute path inside the project all map the same way; anything else is unknown (null).
 */
function providerOf(skillsRoot, root) {
  if (!skillsRoot) return null;
  const relative = path.isAbsolute(skillsRoot) ? path.relative(root, skillsRoot) : skillsRoot;
  const key = path.posix.normalize(relative.replace(/\\/g, '/')).replace(/\/+$/, '');
  return PROVIDER_OF_SKILLS_ROOT[key] ?? null;
}

function projectRoot() {
  const forced = process.env.ARTISYN_HARNESS_PROJECT_ROOT;
  if (forced) return path.resolve(forced);
  const git = spawnSync('git', ['rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
    timeout: 1000,
  });
  if (git.status === 0 && git.stdout.trim()) return path.resolve(git.stdout.trim());
  return process.cwd();
}

function readDeployedVersion(root) {
  try {
    const text = fs.readFileSync(path.join(root, '.harness', 'state', 'VERSION'), 'utf8').trim();
    return VERSION_PATTERN.test(text) ? text : null;
  } catch {
    return null;
  }
}

/** The launch record's channel and package name; the record's version is never used. */
function readRecord(root) {
  try {
    const record = JSON.parse(
      fs.readFileSync(path.join(root, '.harness', 'state', 'launch', 'package.json'), 'utf8')
    );
    return {
      channel: CHANNELS.includes(record?.channel) ? record.channel : null,
      name: PACKAGE_NAME_PATTERN.test(record?.name ?? '') ? record.name : PACKAGE_NAME,
    };
  } catch {
    return { channel: null, name: PACKAGE_NAME };
  }
}

// ------------------------------------------------------------------ remote

function releasesUrl() {
  const raw = process.env.ARTISYN_HARNESS_RELEASES_API || DEFAULT_API;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol === 'https:') return url;
  const loopback = ['127.0.0.1', 'localhost', '[::1]', '::1'].includes(url.hostname);
  return url.protocol === 'http:' && loopback ? url : null;
}

async function latestVersion() {
  const url = releasesUrl();
  if (!url) return null;
  try {
    const response = await fetch(url, {
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'artisyn-implementation-harness-version-check',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const body = await response.json();
    return parseTag(body?.tag_name);
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ main

function args(argv) {
  const out = {};
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--invoke') out.invoke = argv[++index];
    else if (argv[index] === '--skills-root') out.skillsRoot = argv[++index];
  }
  return out;
}

async function main() {
  // `false` turns the check off; `0`, `off` and `no` are accepted for the same.
  if (/^(false|0|off|no)$/i.test(process.env.CHECK_ARTISYN_HARNESS_VERSION?.trim() ?? ''))
    return '';
  const { invoke, skillsRoot } = args(process.argv.slice(2));
  const root = projectRoot();
  const provider = providerOf(skillsRoot, root);
  const record = readRecord(root);
  const local = readDeployedVersion(root);
  const then = `Then: ${patchApply(invoke, provider, record.channel)}`;

  if (!local)
    return [
      'Harness version unknown',
      '.harness/state/VERSION is missing or invalid, so the harness version this project runs is unknown. patch apply records it.',
      then,
    ].join('\n');

  const release = await latestVersion();
  if (!release || compareVersions(local, release.version) >= 0) return '';
  const latest = release.version;

  const update = updateCommand({
    channel: record.channel,
    name: record.name,
    version: latest,
    provider: provider ?? 'claude',
  });
  return [
    `Harness update available: ${local} -> ${latest} (channel: ${record.channel ?? 'unknown'})`,
    update ? `Update: ${update}` : `Manual: ${manualSteps(record.channel, latest)}`,
    then,
    `Release notes: https://github.com/${REPO}/releases/tag/${release.tag}`,
  ].join('\n');
}

// ------------------------------------------------------------------ exit

/** Prints the message, if any, and lets Node.js end on its own with exit code 0.
 *
 * Do not call `process.exit()` directly here: right after a completed HTTPS request it aborts
 * Node.js 24 on Windows (nodejs/node#56645). The timer is only for a run that an open connection
 * keeps alive. It starts after the write, so the message is complete, and it does not hold the
 * process itself. It cannot cut a DNS lookup short: `process.exit()` waits for that too.
 */
function finish(text) {
  process.exitCode = 0;
  const limitExit = () => setTimeout(() => process.exit(0), EXIT_LIMIT_MS).unref();
  if (!text) {
    limitExit();
    return;
  }
  process.stdout.on('error', () => {}); // the reader closed the pipe: still exit 0
  process.stdout.write(`${text}\n`, limitExit);
}
main().then(finish, () => finish(''));
