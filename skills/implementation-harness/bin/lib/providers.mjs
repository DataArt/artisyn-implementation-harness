/** The four hosts the package installs into, and how each one names things. */
import fs from 'node:fs';
import path from 'node:path';
import { installedProviders } from '../../scripts/lib/state-root.mjs';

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

/** Providers to hint the next command for: every provider an earlier verified launch
 * installed, in the order claude, pi, codex, copilot. Without a launch receipt, every host
 * that reads the folder holding the package.
 */
export function hintProviders(root, packageDir) {
  const installed = installedProviders(root);
  const known = PROVIDER_NAMES.filter((name) => installed.includes(name));
  return known.length ? known : readersOf(providerOfPath(root, packageDir));
}
