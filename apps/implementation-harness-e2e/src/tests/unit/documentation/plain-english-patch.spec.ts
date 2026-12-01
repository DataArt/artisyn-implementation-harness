import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pkgRoot, runNode, snapshot, tmpDir, writeAll } from '../helpers/harness.ts';

const rowRefresher = 'scripts/refresh-docs-writer-row.mjs';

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
    expect(createHash('sha256').update(payload).digest('hex')).toBe(refresher.payload_sha256);
    expect(readFileSync(join(pkgRoot, rowRefresher))).toEqual(payload);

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
    const applied = runNode(join(pkgRoot, rowRefresher), args);
    expect(applied.status).toBe(0);
    expect(readFileSync(join(root, 'CLAUDE.md'), 'utf8')).toBe(
      example + row('Read, Edit, Write, Glob, Grep, Bash')
    );
    expect(readFileSync(join(root, 'AGENTS.md'), 'utf8')).toBe(row('Workspace write'));
    expect(readFileSync(join(root, '.github/copilot-instructions.md'), 'utf8')).toBe(
      row('read, edit, search, custom, execute')
    );
    const after = snapshot(root);
    expect(runNode(join(pkgRoot, rowRefresher), args).status).toBe(0);
    expect(snapshot(root)).toEqual(after);
  });
});
