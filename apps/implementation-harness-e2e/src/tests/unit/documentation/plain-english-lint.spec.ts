import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { repoScript, runNode, tmpDir, writeAll } from '../helpers/harness.ts';

const script = repoScript(
  'skills/implementation-harness/canonical/skills/dev/scripts/check-plain-english.mjs'
);
const principles = repoScript(
  'skills/implementation-harness/canonical/docs/Engineering Guide/Documentation/01 Principles.md'
);
const registry = 'docs/Engineering Guide/Documentation/07 Terminology.md';
const file = 'docs/A guide.md';

function lint(markdown: string, terminology = '') {
  const cwd = tmpDir();
  writeAll(cwd, { [file]: markdown, [registry]: terminology });
  return runNode(script, ['--principles', principles, '--terminology', registry, '--', file], {
    cwd,
  });
}

describe('Plain English lint', () => {
  it('warns without failing and reports the file and sentence line', () => {
    const result = lint(
      '# Guide\n\nIn order to proceed, choose a file — or a folder — now.\nStart here; follow this step; then leave.\n'
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/A guide\.md:3.*\[legal\.in-order-to\]/i);
    expect(result.stdout).toMatch(/A guide\.md:3.*em-dash/i);
    expect(result.stdout).toMatch(/A guide\.md:4.*semicolon/i);
  });

  it('counts wrapped sentences and warns when the sentence exceeds 25 words', () => {
    const words = Array.from({ length: 25 }, () => 'word');
    const result = lint(
      `${words.join(' ')}.\n\n${words.slice(0, 12).join(' ')}\n${words.slice(12).join(' ')} extra.\n`
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/A guide\.md:3.*sentence-length/i);
    expect(result.stdout).not.toMatch(/A guide\.md:1.*sentence-length/i);
  });

  it('skips frontmatter, code, Mermaid, and tables', () => {
    const trigger = 'In order to proceed — one — two; three; four.';
    const result = lint(
      [
        '---',
        `description: "${trigger}"`,
        '---',
        '',
        '```text',
        trigger,
        '```',
        '',
        '~~~mermaid',
        trigger,
        '~~~',
        '',
        `    ${trigger}`,
        '',
        'Heading | Comment',
        '--- | ---',
        `X | ${trigger}`,
        '',
        'Here is `in order to` in inline code.',
        '',
      ].join('\n')
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toBe('');
  });

  it('keeps fenced comments from hiding the prose after a fence', () => {
    const result = lint('```html\n<!--\n```\n\nIn order to proceed, choose a file.\n');
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/A guide\.md:5.*\[legal\.in-order-to\]/i);
  });

  it('skips tables in block quotes', () => {
    const result = lint(
      '> | In order to proceed | Notes |\n> | --- | --- |\n> | In order to review | Example |\n'
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toBe('');
  });

  it('allows the approved term in context and still warns on the phrase alone', () => {
    const result = lint(
      'Open In Order To Review.\n\nIn order to see it, open the panel.\n',
      '| Term | Approved form | Forbidden synonyms |\n| --- | --- | --- |\n| Review | In Order To Review | Other review |\n'
    );
    expect(result.status).toBe(0);
    expect(result.stdout).not.toMatch(/A guide\.md:1/);
    expect(result.stdout).toMatch(/A guide\.md:3.*\[legal\.in-order-to\]/i);
  });

  it('matches whole words, ignoring case and whitespace', () => {
    const result = lint('SHALL review.\nShallower text stays quiet.\nIn   Order\nTo review.\n');
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/:1: warning \[legal\.shall\]/);
    expect(result.stdout).not.toContain('md:2:');
    expect(result.stdout).toMatch(/:3: warning \[legal\.in-order-to\]/);
  });

  it('skips straight and curly quoted phrases, even after an apostrophe', () => {
    const result = lint(`Write "shall" only in an example. “In order to proceed” shows wordiness.
The author's rule says no 'note that'. She said 'don't leverage this' and ‘don’t leverage that’.
Then utilize the checker.`);
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/\[buzzwords\.utilize\]/);
    expect(result.stdout).not.toMatch(/\[(legal|fillers)\./);
    expect(result.stdout).not.toContain('buzzwords.leverage');
  });

  it('supports overrides, informational rules, and sorted rule and file summaries', () => {
    const cwd = tmpDir();
    const settings = {
      add: [
        {
          id: 'local.check',
          category: 'local',
          phrases: ['check again'],
          suggest: 'check',
          severity: 'info',
        },
      ],
      disable: ['legal.shall', 'semicolon'],
    };
    writeAll(cwd, {
      [registry]: '',
      'docs/Engineering Guide/Documentation/plain-english.json': JSON.stringify(settings),
      'docs/A guide.md': 'Shall use a robust approach. Check again and check again.',
      'docs/B guide.md': 'Check again; finish; leave.',
    });
    const args = ['--principles', principles, '--terminology', registry];
    const text = runNode(script, [...args, '--', file], { cwd });
    expect(text.stdout).toContain('info [buzzwords.robust]');
    expect(text.stdout).toContain('info [local.check]');
    expect(text.stdout).not.toContain('legal.shall');
    const summary = runNode(script, [...args, '--summary', '--', file, 'docs/B guide.md'], { cwd });
    expect(summary.stdout).toBe(
      'Hits by rule:\n3 local.check\n1 buzzwords.robust\nHits by file:\n3 docs/A guide.md\n1 docs/B guide.md\n'
    );
  });

  it('warns once and exits successfully when config or principles cannot load', () => {
    const cwd = tmpDir();
    const config = 'docs/Engineering Guide/Documentation/plain-english.json';
    writeAll(cwd, {
      [file]: 'Shall review.',
      [registry]: '',
      [config]: '{bad',
      'invalid.md': '# Wrong',
    });
    for (const guide of [principles, 'missing.md', 'invalid.md']) {
      const result = runNode(script, ['--principles', guide, '--terminology', registry, file], {
        cwd,
      });
      expect(result.status).toBe(0);
      expect(result.stderr.trim().split('\n')).toHaveLength(1);
      expect(result.stderr).toMatch(/Plain English lint warning/);
      expect(result.stdout).toBe('');
    }
  });

  it('fails soft when the installed harness rules are missing', () => {
    const cwd = tmpDir();
    const copy = 'check-plain-english.mjs';
    writeAll(cwd, { [copy]: readFileSync(script), [file]: 'Shall review.', [registry]: '' });
    const result = runNode(
      join(cwd, copy),
      ['--principles', principles, '--terminology', registry, file],
      { cwd }
    );
    expect(result.status).toBe(0);
    expect(result.stderr.trim().split('\n')).toHaveLength(1);
    expect(result.stderr).toMatch(/warning.*plain-english\.json/i);
    expect(result.stdout).toBe('');
  });

  it('fails a malformed invocation with usage guidance', () => {
    const result = runNode(script, ['--unknown']);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/usage/i);
  });
});
