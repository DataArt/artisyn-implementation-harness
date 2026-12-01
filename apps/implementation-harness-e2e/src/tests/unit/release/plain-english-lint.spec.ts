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
    expect(result.stdout).toMatch(/A guide\.md:3.*phrase/i);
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
    expect(result.stdout).toMatch(/A guide\.md:5.*phrase/i);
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
    expect(result.stdout).toMatch(/A guide\.md:3.*phrase/i);
  });

  it('fails a malformed invocation with usage guidance', () => {
    const result = runNode(script, ['--unknown']);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/usage/i);
  });
});
