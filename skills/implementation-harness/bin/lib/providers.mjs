/** The four hosts the package installs into, and how each one names things. */
import fs from 'node:fs';
import path from 'node:path';

export const PROVIDERS = {
  claude: { dir: '.claude', skills: '.claude/skills', prefix: '/' },
  pi: { dir: '.pi', skills: '.pi/skills', prefix: '/skill:' },
  codex: { dir: '.agents', skills: '.agents/skills', prefix: '$' },
  copilot: { dir: '.github', skills: '.github/skills', prefix: '/' },
};
export const PROVIDER_NAMES = Object.keys(PROVIDERS);
/** Hosts with a plugin marketplace channel; pi has none. */
export const MARKETPLACE_PROVIDERS = ['claude', 'codex', 'copilot'];
export const PACKAGE_FOLDER = 'implementation-harness';

/** Providers to install for. Flags win and keep their order; otherwise every host folder that
 * already exists in the project, in the order claude, pi, codex, copilot. `.pi/` comes before
 * `.agents/` because `.agents/` is the shared Agent Skills folder, not a Codex-only marker.
 */
export function detectProviders(root, requested = []) {
  if (requested.length > 0) {
    for (const name of requested) {
      if (!PROVIDERS[name])
        throw new Error(`Unknown provider "${name}" (expected ${PROVIDER_NAMES.join(', ')})`);
    }
    return [...new Set(requested)];
  }
  return PROVIDER_NAMES.filter((name) => fs.existsSync(path.join(root, PROVIDERS[name].dir)));
}

export const skillsFolder = (provider) => PROVIDERS[provider].skills;

/** A command in the provider's own syntax, e.g. `/implementation-harness launch` or
 * `$implementation-harness patch apply` for Codex.
 */
export const command = (provider, route) =>
  `${PROVIDERS[provider].prefix}${PACKAGE_FOLDER} ${route}`;
export const launchCommand = (provider) => command(provider, 'launch');

/** The provider whose skills folder holds `packageDir`, or `claude` when none does. */
export function providerOfPath(root, packageDir) {
  const found = PROVIDER_NAMES.find((name) => {
    const rel = path.relative(path.join(root, skillsFolder(name)), packageDir);
    return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
  });
  return found ?? 'claude';
}

/** Every host that reads `provider`'s skills folder: pi also reads `.agents/skills`. */
export const readersOf = (provider) => (provider === 'codex' ? ['codex', 'pi'] : [provider]);

/** The `providers` of the newest verified launch run: the newest `verified_at` wins, and a run
 * verified before that field existed ranks below every timestamped run, by file mtime. `null`
 * when no launch run was verified.
 */
export function latestLaunchProviders(root) {
  const runs = path.join(root, '.harness/state/launch/runs');
  if (!fs.existsSync(runs)) return null;
  const verified = [];
  for (const id of fs.readdirSync(runs)) {
    const verification = path.join(runs, id, 'verification.json');
    const receipt = path.join(runs, id, 'materialization.json');
    if (!fs.existsSync(verification) || !fs.existsSync(receipt)) continue;
    try {
      const at = Date.parse(JSON.parse(fs.readFileSync(verification, 'utf8')).verified_at);
      const { providers } = JSON.parse(fs.readFileSync(receipt, 'utf8'));
      if (
        !Array.isArray(providers) ||
        !providers.length ||
        !providers.every((name) => PROVIDERS[name])
      )
        continue;
      verified.push({ at, mtime: fs.statSync(verification).mtimeMs, providers });
    } catch {
      continue;
    }
  }
  const rank = (run) => [Number.isNaN(run.at) ? 0 : 1, Number.isNaN(run.at) ? run.mtime : run.at];
  verified.sort((a, b) => {
    const [x, y] = [rank(a), rank(b)];
    return y[0] - x[0] || y[1] - x[1];
  });
  return verified[0]?.providers ?? null;
}

/** Providers to hint the next command for: the newest verified launch run's, else every host
 * that reads the folder holding the package.
 */
export const hintProviders = (root, packageDir) =>
  latestLaunchProviders(root) ?? readersOf(providerOfPath(root, packageDir));
