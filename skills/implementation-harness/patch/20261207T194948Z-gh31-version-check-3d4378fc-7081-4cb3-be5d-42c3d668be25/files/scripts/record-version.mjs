#!/usr/bin/env node
/** Record this package's version as the project's deployed harness version.
 *
 * `patch apply` runs it after an `applied` run, or a verified no-op, across every installed
 * provider on the current package (references/patch/05-patch-apply.md, section 3). Launch records
 * the same file itself at a verified finish (finalize-launch.mjs). Writes `.harness/state/VERSION`
 * under `--root` (default: the project root); never the launch record, never the package.
 *
 * Usage: node <package>/scripts/record-version.mjs [--root PROJECT]
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './lib/cli.mjs';
import {
  DEPLOYED_VERSION_RELATIVE,
  readPackageIdentity,
  resolveProjectRoot,
  writeDeployedVersion,
} from './lib/state-root.mjs';

try {
  const args = parseArgs(process.argv.slice(2), { options: ['--root'], defaults: {} });
  const root = args.root ? path.resolve(args.root) : resolveProjectRoot();
  const pkg = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const identity = readPackageIdentity(pkg);
  if (!identity) throw new Error(`Cannot read the package version from ${pkg}/package.json`);
  writeDeployedVersion(root, identity.version);
  console.log(JSON.stringify({ recorded: DEPLOYED_VERSION_RELATIVE, version: identity.version }));
} catch (error) {
  console.error(`Recording the deployed version failed: ${error.message}`);
  process.exitCode = 1;
}
