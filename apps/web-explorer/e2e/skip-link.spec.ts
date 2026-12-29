import { test, expect, url } from './pages-emulation';
import { ROUTES } from './routes';

// NFR-A7: a skip-to-content link is the first focusable element on every page and moves focus
// to the page's <main>.
test.describe('skip to content', () => {
  for (const route of ROUTES) {
    test(`${route}: the first Tab focuses the skip link, and Enter moves focus to <main>`, async ({
      page,
    }) => {
      await page.goto(url(route));
      await page.waitForLoadState('networkidle');
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'Skip to content' });
      await expect(skip).toBeFocused();
      await expect(skip).toBeVisible();
      await page.keyboard.press('Enter');
      await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('MAIN');
    });
  }
});
