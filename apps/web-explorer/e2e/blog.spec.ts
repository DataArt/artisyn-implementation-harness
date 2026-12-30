import fs from 'node:fs';
import path from 'node:path';
import { test, expect, url, outDir, BASE_PATH } from './pages-emulation';
import { BLOG_POST_SLUGS } from './routes';

const href = (sitePath: string) => `${BASE_PATH}${sitePath}`;

const SLUG = BLOG_POST_SLUGS[0];
const POST_PATH = `/blog/${SLUG}/`;
const TITLE = 'Rethinking the Unit of Work in the Age of AI';
const MEDIUM_URL =
  'https://medium.com/@antonio.merkulov/rethinking-the-unit-of-work-in-the-age-of-ai-2d3b393ca2ca';
const LINKEDIN_URL =
  'https://www.linkedin.com/posts/anton-merkulov_not-everyone-has-21-minutes-to-read-so-i-ugcPost-7543354245505343489-k4-G/';

const exported = (sitePath: string) =>
  fs.readFileSync(path.join(outDir, sitePath, 'index.html'), 'utf8');

test.describe('blog', () => {
  test('the blog hub lists the first post', async ({ page }) => {
    await page.goto(url('/blog/'));
    await expect(page.locator('h1')).toHaveCount(1);
    const post = page.locator(`main a[href="${href(POST_PATH)}"]`).first();
    await expect(post).toBeVisible();
    await expect(page.locator('main')).toContainText(TITLE);
    expect(exported('/blog/')).not.toMatch(/<meta name="robots" content="noindex/);
  });

  test('the blog post shows its title, date, cover, quote and links', async ({ page }) => {
    await page.goto(url(POST_PATH));
    const main = page.locator('main');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(TITLE);

    const date = main.locator('time').first();
    await expect(date).toHaveText('28 December 2026');
    await expect(date).toHaveAttribute('datetime', /^2026-12-28/);

    const cover = main.locator('img').first();
    await expect(cover).toBeVisible();
    expect((await cover.getAttribute('alt'))?.trim()).toBeTruthy();

    await expect(main.locator('blockquote')).toHaveCount(1);

    const medium = main.getByRole('link', { name: /^Read the full article on Medium/ });
    const linkedin = main.getByRole('link', { name: /^Discuss on LinkedIn/ });
    await expect(medium).toHaveAttribute('href', MEDIUM_URL);
    await expect(linkedin).toHaveAttribute('href', LINKEDIN_URL);
    // Both open in a new tab, and their names say so.
    for (const link of [medium, linkedin]) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAccessibleName(/opens in a new tab/);
    }
    await expect(main.getByRole('link', { name: /^What is harness engineering/ })).toHaveAttribute(
      'href',
      href('/concepts/harness-engineering/')
    );
    await expect(main.locator(`a[href="${href('/harness/')}"]`).first()).toBeVisible();
  });

  test('the blog post export carries BlogPosting structured data based on the Medium article', () => {
    const html = exported(POST_PATH);
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toContain(`"isBasedOn":"${MEDIUM_URL}"`);
    expect(html).not.toMatch(/<meta name="robots" content="noindex/);
  });
});
