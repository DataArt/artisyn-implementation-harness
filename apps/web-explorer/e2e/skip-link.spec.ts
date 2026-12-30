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

// GH-69 AC-3: the skip link's `#main` href must resolve in the exported HTML itself, so it works
// with JavaScript off and Lighthouse's skip-link audit finds a focusable target.
test.describe('skip link target without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const route of [...ROUTES, '/no-such-page/']) {
    test(`${route}: #main is the page's <main> with JavaScript off`, async ({ page }) => {
      await page.goto(url(route));
      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
        'href',
        '#main'
      );
      await expect(page.locator('#main'), 'exactly one element has id="main"').toHaveCount(1);
      await expect(page.locator('main#main'), 'id="main" sits on the <main> element').toHaveCount(
        1
      );
      await expect(page.locator('main'), 'the page has one <main>').toHaveCount(1);
    });
  }
});
