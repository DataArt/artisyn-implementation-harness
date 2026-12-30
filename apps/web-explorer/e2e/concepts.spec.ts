import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect, url, outDir, BASE_PATH, ORIGIN } from './pages-emulation';
import { CONCEPT_SLUGS, PLACEHOLDER_CONCEPT_SLUGS } from './routes';

const href = (sitePath: string) => `${BASE_PATH}${sitePath}`;
const conceptPath = (slug: string) => `/concepts/${slug}/`;
const exported = (slug: string) =>
  fs.readFileSync(path.join(outDir, 'concepts', slug, 'index.html'), 'utf8');

/** The four concept pages written in this story; each cites public sources. */
const NEW_CONCEPT_SLUGS = [
  'harness-engineering',
  'prompt-vs-context-vs-harness-engineering',
  'context-topology',
  'human-ownership',
];

const mainHrefs = (page: Page) =>
  page.locator('main a').evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));

test.describe('Concepts pages', () => {
  for (const slug of CONCEPT_SLUGS) {
    test(`Concepts ${conceptPath(slug)} has one h1, an opening paragraph and a link to the Harness hub`, async ({
      page,
    }) => {
      await page.goto(url(conceptPath(slug)));
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main h1 ~ p').first()).toHaveText(/\S/);
      await expect(page.locator(`main a[href="${href('/harness/')}"]`).first()).toBeVisible();
    });
  }

  // AC-18, AC-20: a placeholder says it is coming and stays out of search.
  for (const slug of PLACEHOLDER_CONCEPT_SLUGS) {
    test(`Concepts ${conceptPath(slug)} is a noindex placeholder that says Coming soon`, async ({
      page,
    }) => {
      await page.goto(url(conceptPath(slug)));
      await expect(page.locator('main').getByText('Coming soon', { exact: true })).toBeVisible();
      expect(exported(slug)).toMatch(/<meta name="robots" content="noindex/);
    });
  }

  for (const slug of NEW_CONCEPT_SLUGS) {
    test(`Concepts ${conceptPath(slug)} cites at least two public sources`, async ({ page }) => {
      await page.goto(url(conceptPath(slug)));
      // Only the links in the Sources section count: a docs link in the body is not a source.
      const sources = page.locator('main').getByRole('region', { name: 'Sources', exact: true });
      const external = (
        await sources
          .locator('a')
          .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''))
      ).filter((h) => /^https:\/\//.test(h) && !h.startsWith(ORIGIN));
      expect(new Set(external).size).toBeGreaterThanOrEqual(2);
    });
  }

  test('Concepts: the AI software factory placeholder links the Cookbook path', async ({
    page,
  }) => {
    await page.goto(url(conceptPath('ai-software-factory')));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'What is an AI Software Factory?'
    );
    expect(await mainHrefs(page)).toContain(href('/cookbook/path-to-ai-software-factory/'));
  });

  test('Concepts: the harness vs agent vs framework placeholder links the what-is and agentic stack concept pages', async ({
    page,
  }) => {
    await page.goto(url(conceptPath('ai-harness-vs-agent-vs-framework')));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'AI Harness vs AI Agent vs Agent Framework'
    );
    const hrefs = await mainHrefs(page);
    expect(hrefs).toContain(href('/concepts/what-is-an-ai-agent-harness/'));
    expect(hrefs).toContain(href('/concepts/agentic-stack/'));
  });

  test('Concepts: the three-way comparison has a table of the three disciplines', async ({
    page,
  }) => {
    await page.goto(url(conceptPath('prompt-vs-context-vs-harness-engineering')));
    const table = page.locator('main table');
    await expect(table).toHaveCount(1);
    for (const discipline of [
      /prompt engineering/i,
      /context engineering/i,
      /harness engineering/i,
    ])
      await expect(table).toContainText(discipline);
  });

  test('Concepts: Context Topology and the cookbook Context Topology link to each other', async ({
    page,
  }) => {
    await page.goto(url(conceptPath('context-topology')));
    expect(await mainHrefs(page)).toContain(href('/cookbook/context-topology/'));
    await page.goto(url('/cookbook/context-topology/'));
    expect(await mainHrefs(page)).toContain(href(conceptPath('context-topology')));
  });

  test('Concepts: Harness Engineering links to What is an AI agent harness', async ({ page }) => {
    await page.goto(url(conceptPath('harness-engineering')));
    expect(await mainHrefs(page)).toContain(href('/concepts/what-is-an-ai-agent-harness/'));
  });

  test('Concepts: Human Ownership links to the sign-off and guarded-command docs', async ({
    page,
  }) => {
    await page.goto(url(conceptPath('human-ownership')));
    const decoded = (await mainHrefs(page)).map((h) => decodeURI(h));
    expect(decoded.some((h) => h.includes('Engineering Guide/Lifecycles/01 Dev Lifecycle'))).toBe(
      true
    );
    expect(decoded.some((h) => h.includes('Engineering Guide/01 Conventions'))).toBe(true);
  });

  // AC-20: there is no Concepts hub, and no page links to it.
  test('Concepts: no exported page links to the removed /concepts/ hub', () => {
    const htmlFiles = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        return e.isDirectory() ? htmlFiles(p) : e.name === 'index.html' ? [p] : [];
      });
    const hub = `href="${href('/concepts/')}"`;
    const linking = htmlFiles(outDir)
      .filter((file) => fs.readFileSync(file, 'utf8').includes(hub))
      .map((file) => path.relative(outDir, file));
    expect(linking).toEqual([]);
  });
});
