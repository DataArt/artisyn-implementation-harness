import fs from 'node:fs';
import path from 'node:path';
import { test, expect, url, outDir } from './pages-emulation';
import { RETIRED_PATHS } from './routes';

// AC-7: no redirect remains. A retired path has no exported page, so Pages serves 404.html.
test.describe('retired paths', () => {
  for (const retired of RETIRED_PATHS) {
    test(`retired ${retired} has no exported page and serves the 404 page`, async ({ page }) => {
      expect(fs.existsSync(path.join(outDir, retired, 'index.html'))).toBe(false);
      const response = await page.goto(url(retired));
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
      // Nothing moves the visitor on: the address stays the retired path.
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(url(retired));
    });
  }

  test('retired: the legacy #/ hash redirect script is gone from the export', async ({ page }) => {
    expect(fs.existsSync(path.join(outDir, 'legacy-hash-redirect.js'))).toBe(false);
    expect(fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')).not.toContain(
      'legacy-hash-redirect'
    );
    await page.goto(url('/#/get-started'));
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(url('/#/get-started'));
  });
});
