import AxeBuilder from '@axe-core/playwright';
import { test, expect, url } from './pages-emulation';

const nav = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'Main navigation' });

test('the main navigation has seven entries with three disclosures', async ({ page }) => {
  await page.goto(url('/'));
  const main = nav(page);
  await expect(main.getByRole('link', { name: 'How It Works' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Capabilities' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Get Started' })).toBeVisible();
  await expect(main.getByRole('link', { name: /Docs/ })).toBeVisible();
  const cookbook = main.getByRole('button', { name: 'Cookbook' });
  await expect(cookbook).toHaveAttribute('aria-expanded', 'false');
  await expect(main.getByRole('link', { name: /Adoption \(Greenfield\)/ })).toBeHidden();
  for (const name of ['Onboarding', 'Harness'])
    await expect(main.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'false');
});

test('Harness lists the overview, what a harness is, the agentic stack, the AI-native SDLC, ground to cloud and six comparisons under vs', async ({
  page,
}) => {
  await page.goto(url('/'));
  const alternatives = nav(page).getByRole('button', { name: 'Harness' });
  await alternatives.click();
  const panel = page.locator(`#${await alternatives.getAttribute('aria-controls')}`);
  await expect(panel.getByRole('link')).toHaveCount(11);
  await expect(panel.getByRole('list', { name: 'vs' }).getByRole('link')).toHaveCount(6);
  await panel.getByRole('link', { name: /^What is a harness\?/ }).click();
  await expect(page).toHaveURL(url('/harness/what-is-an-ai-agent-harness/'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What is an AI agent harness?');
  await alternatives.click();
  await panel.getByRole('link', { name: /^Feature overview/ }).click();
  await expect(page).toHaveURL(url('/harness/'));
});

test('Onboarding lists the overview and its six steps, and marks only the open step', async ({
  page,
}) => {
  await page.goto(url('/'));
  const main = nav(page);
  const onboarding = main.getByRole('button', { name: 'Onboarding' });
  await onboarding.click();
  await expect(onboarding).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator(`#${await onboarding.getAttribute('aria-controls')}`);
  await expect(panel.getByRole('link')).toHaveCount(7);
  await panel.getByRole('link', { name: /^3\. The Evolution Protocol/ }).click();
  await expect(page).toHaveURL(url('/onboarding/evolution-protocol/'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Evolution Protocol');

  await onboarding.click();
  await expect(panel.getByRole('link', { name: /^3\./ })).toHaveAttribute('aria-current', 'page');
  // The overview sits above every step, so it is not marked on a step page.
  await expect(panel.getByRole('link', { name: /^Overview/ })).not.toHaveAttribute(
    'aria-current',
    'page'
  );
});

test('Cookbook opens its recipes and case studies, and Escape closes it', async ({ page }) => {
  await page.goto(url('/'));
  const main = nav(page);
  const cookbook = main.getByRole('button', { name: 'Cookbook' });
  await cookbook.click();
  await expect(cookbook).toHaveAttribute('aria-expanded', 'true');
  for (const name of [
    /Knowledge Flow/,
    /Operational Graph/,
    /Agents/,
    /Dogfood/,
    /Migration/,
    /Adoption \(Greenfield\)/,
    /Adoption \(Brownfield\)/,
  ])
    await expect(main.getByRole('link', { name })).toBeVisible();
  const cases = main.getByRole('list', { name: 'Case studies' });
  await expect(cases.getByRole('link')).toHaveCount(4);

  await page.keyboard.press('Escape');
  await expect(cookbook).toHaveAttribute('aria-expanded', 'false');
  await expect(cookbook).toBeFocused();

  await cookbook.click();
  await page.locator('main').click({ position: { x: 5, y: 5 } });
  await expect(cookbook).toHaveAttribute('aria-expanded', 'false');
});

test('a Cookbook link navigates and marks the current page', async ({ page }) => {
  await page.goto(url('/'));
  const main = nav(page);
  await main.getByRole('button', { name: 'Cookbook' }).click();
  await main.getByRole('link', { name: /Migration/ }).click();
  await expect(page).toHaveURL(url('/cookbook/case/migration/'));
  const cookbook = main.getByRole('button', { name: 'Cookbook' });
  await expect(cookbook).toHaveAttribute('aria-expanded', 'false');
  await cookbook.click();
  await expect(main.getByRole('link', { name: /Migration/ })).toHaveAttribute(
    'aria-current',
    'page'
  );
});

test('the open menu has no serious WCAG or agent-accessibility violation', async ({ page }) => {
  await page.goto(url('/get-started/'));
  await nav(page).getByRole('button', { name: 'Cookbook' }).click();
  const result = await new AxeBuilder({ page })
    .include('.site-header')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const serious = result.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(serious).toEqual([]);
});
