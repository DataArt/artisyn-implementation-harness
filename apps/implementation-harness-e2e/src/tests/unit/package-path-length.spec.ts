/** Windows cannot check out a path longer than 260 characters. The package
 * installs under `.claude/skills/` or `.agents/skills/` inside a project folder, so
 * every path inside the package must leave room for both. Patch bundles mirror
 * canonical paths and hold the longest ones, so new bundle folders use the short
 * `<UTC timestamp>-<uuid8>` name (references/patch/06-patch-state.md).
 * Run via `nx run implementation-harness-e2e:unit`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const pkg = fileURLToPath(new URL('../../../../../skills/implementation-harness', import.meta.url));
const patchDir = path.join(pkg, 'patch');

/** Longest allowed path, counted from `implementation-harness/`. */
const MAX_PACKAGE_PATH = 190;
/** Bundles made from this day on must use the short folder name. */
const SHORT_NAMES_SINCE = '20261230T000000Z';
const SHORT_NAME = /^(\d{8}T\d{6}Z)-([0-9a-f]{8})$/;
const LONG_NAME =
  /^(\d{8}T\d{6}Z)-.+-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;

/** Every file under `dir` as a POSIX path that starts with `implementation-harness/`. */
function packagePaths(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules') return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return packagePaths(full);
    return [
      path.posix.join('implementation-harness', path.relative(pkg, full).split(path.sep).join('/')),
    ];
  });
}

const bundles = fs
  .readdirSync(patchDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

describe('package path length', () => {
  it(`keeps every package path within ${MAX_PACKAGE_PATH} characters`, () => {
    const tooLong = packagePaths(pkg)
      .filter((file) => file.length > MAX_PACKAGE_PATH)
      .map((file) => `${file.length} ${file}`);
    expect(tooLong).toEqual([]);
  });

  it('names every bundle folder by its timestamp and its manifest UUID', () => {
    expect(bundles.length).toBeGreaterThan(0);
    for (const name of bundles) {
      const match = SHORT_NAME.exec(name) ?? LONG_NAME.exec(name);
      expect(match, name).not.toBeNull();
      const manifest = JSON.parse(
        fs.readFileSync(path.join(patchDir, name, 'manifest.json'), 'utf8')
      );
      expect(manifest.id.startsWith(match![2]), name).toBe(true);
    }
  });

  it('uses the short folder name for new bundles', () => {
    const late = bundles.filter((name) => name.slice(0, 16) >= SHORT_NAMES_SINCE);
    for (const name of late) expect(name, name).toMatch(SHORT_NAME);
  });
});
