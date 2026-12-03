import { test, expect, url } from './pages-emulation';

test('each lifecycle row opens to show its own gates', async ({ page }) => {
  await page.goto(url('/harness/'));
  const design = page.locator('details.al-pipe', { hasText: 'Solution Design' });
  const gates = design.getByRole('list', { name: 'Solution Design gates' });

  await expect(gates).toBeHidden();
  await design.locator('summary').click();
  await expect(design).toHaveAttribute('open', '');
  await expect(gates).toBeVisible();
  await expect(gates).toContainText('then merge-request approval');

  // Evolve has no sign-offs; its one gate is the recorded verdict.
  const evolve = page.locator('details.al-pipe', { hasText: 'Evolution' });
  await evolve.locator('summary').click();
  await expect(evolve.getByRole('list', { name: 'Evolution gates' })).toContainText(
    'then recorded verdict'
  );
  await expect(evolve).not.toContainText('developer sign-off');
});
