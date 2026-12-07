import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  load,
  pkgRoot,
  runNode,
  snapshot,
  tmpDir,
  workspaceRoot,
  writeAll,
} from '../helpers/harness.ts';

const rowRefresher = 'scripts/refresh-docs-writer-row.mjs';
const principles = 'docs/Engineering Guide/Documentation/01 Principles.md';
const canonicalPrinciples = `canonical/${principles}`;
const canonicalRules = 'canonical/skills/dev/scripts/plain-english.json';

function checksum(bytes: Buffer) {
  return createHash('sha256').update(bytes).digest('hex');
}

function bundlePath() {
  const patches = join(pkgRoot, 'patch');
  const bundles = readdirSync(patches).filter((folder) => /T\d{6}Z-gh43-/.test(folder));
  expect(bundles).toHaveLength(1);
  return join(patches, bundles[0]);
}

describe('GH-43 root instruction patch', () => {
  it('updates only the docs-writer row for each installed provider', () => {
    const bundle = bundlePath();
    const manifest = JSON.parse(readFileSync(join(bundle, 'manifest.json'), 'utf8'));
    const refresher = manifest.changes.find(({ path }: { path: string }) => path === rowRefresher);
    const payload = readFileSync(join(bundle, refresher.payload));
    expect(checksum(payload)).toBe(refresher.payload_sha256);
    // The script has changed since GH-43 (pi host-keyed rows), so run the bundle payload
    // from a scratch copy of the package, then the current script, on the same files.
    const bundled = tmpDir();
    for (const dir of ['canonical', 'scripts'])
      cpSync(join(pkgRoot, dir), join(bundled, dir), { recursive: true });
    writeFileSync(join(bundled, rowRefresher), payload);

    for (const script of [join(bundled, rowRefresher), join(pkgRoot, rowRefresher)]) {
      const root = tmpDir();
      const row = (tools: string) =>
        `# Team guide\n\n| Agent | Layer | Tools |\n| --- | --- | --- |\n| \`@docs-writer\` | \`docs/\` | ${tools} |\n| @other-agent | source | Custom tool |\n\nOur team's custom wording.\n`;
      const example = '```markdown\n' + row('Example tools') + '```\n\n';
      writeAll(root, {
        'CLAUDE.md': example + row('Read, Edit, Write, Glob, Grep'),
        'AGENTS.md': row('Workspace write'),
        '.github/copilot-instructions.md': row('read, edit, search, custom'),
      });

      const args = [
        '--dir',
        root,
        '--provider',
        'claude',
        '--provider',
        'codex',
        '--provider',
        'copilot',
      ];
      const applied = runNode(script, args);
      expect(applied.status).toBe(0);
      expect(readFileSync(join(root, 'CLAUDE.md'), 'utf8')).toBe(
        example + row('Read, Edit, Write, Glob, Grep, Bash')
      );
      expect(readFileSync(join(root, 'AGENTS.md'), 'utf8')).toBe(row('Workspace write'));
      expect(readFileSync(join(root, '.github/copilot-instructions.md'), 'utf8')).toBe(
        row('read, edit, search, custom, execute')
      );
      const after = snapshot(root);
      expect(runNode(script, args).status).toBe(0);
      expect(snapshot(root)).toEqual(after);
    }
  });
});

describe('GH-43 customized Principles patch', () => {
  it.each(['claude', 'codex', 'copilot'])(
    'merges the local guide and resolves one %s link',
    async (provider) => {
      const bundle = bundlePath();
      const manifest = JSON.parse(readFileSync(join(bundle, 'manifest.json'), 'utf8'));
      const guide = manifest.changes.find(
        ({ path }: { path: string }) => path === canonicalPrinciples
      );
      const rules = manifest.changes.find(({ path }: { path: string }) => path === canonicalRules);
      const base = readFileSync(
        join(
          workspaceRoot,
          'apps/implementation-harness-e2e/fixtures/plain-english/4.2.0-principles.txt'
        )
      );
      const payload = readFileSync(join(bundle, guide.payload));
      expect(guide.operation).toBe('update');
      expect(checksum(base)).toBe(guide.before_sha256);
      expect(checksum(payload)).toBe(guide.payload_sha256);

      const root = tmpDir();
      writeAll(root, { [canonicalPrinciples]: base });
      execFileSync('git', ['apply', '--whitespace=nowarn', '-'], { cwd: root, input: payload });
      const updated = readFileSync(join(root, canonicalPrinciples));
      expect(checksum(updated)).toBe(guide.after_sha256);

      const { loadManifest, providerText } = await load(
        join(pkgRoot, 'scripts/provider-adapter.mjs')
      );
      const providerManifest = loadManifest(pkgRoot);
      const rulePath = `${providerManifest.providers[provider].skills}/dev/scripts/plain-english.json`;
      const upstream = providerText(updated.toString('utf8'), provider, providerManifest);
      const projectEdit = 'Our editorial team verifies examples every Friday.';
      const customized = base.toString('utf8').replace('## Why\n', `## Why\n\n${projectEdit}\n`);
      const rulePayload = readFileSync(join(bundle, rules.payload));
      expect(checksum(rulePayload)).toBe(rules.after_sha256);
      writeAll(root, {
        'merge/base.md': base,
        'merge/incoming.md': upstream,
        [principles]: customized,
        [rulePath]: rulePayload,
      });
      execFileSync('git', ['merge-file', principles, 'merge/base.md', 'merge/incoming.md'], {
        cwd: root,
      });
      const merged = readFileSync(join(root, principles), 'utf8');
      expect(merged).toContain(projectEdit);
      expect(merged).toContain('## Plain English');
      expect(merged).not.toContain('{{provider:');
      const links = [...merged.matchAll(/\[installed rules\]\(([^)]+)\)/g)].map(
        (match) => match[1]
      );
      expect(links).toEqual([`../../../${rulePath}`]);
      expect(readFileSync(resolve(root, dirname(principles), links[0]))).toEqual(rulePayload);
    }
  );
});
