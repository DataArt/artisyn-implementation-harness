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

test('the SDLC readings switch by tab, each on the stage, harness and organisation rows', async ({
  page,
}) => {
  await page.goto(url('/harness/sdlc/'));
  const tabs = page.getByRole('tablist', { name: 'Lifecycle readings' });
  const panel = page.getByRole('tabpanel');

  // The traditional cycle opens first; its stage cards describe the stages only.
  await expect(tabs.getByRole('tab').first()).toHaveText(/Traditional/);
  await expect(
    panel.getByRole('list', { name: 'Traditional stages' }).getByRole('listitem')
  ).toHaveCount(6);
  await expect(panel.getByRole('list', { name: 'Traditional stages' })).not.toContainText('/dev');

  await tabs.getByRole('tab', { name: /Anthropic/ }).click();
  await expect(panel.getByRole('list', { name: 'Anthropic stages' })).toContainText('Maintain');
  await tabs.getByRole('tab', { name: /AWS/ }).click();
  await expect(panel.getByRole('list', { name: 'AWS stages' })).toContainText('Inception');

  // The harness covers a few stages, each lifecycle whole: Development is one lane, not phases.
  await expect(panel.locator('.sl-lane')).toHaveCount(2);
  // What the bundle leaves out sits in the organisational harness, under the lanes.
  await expect(
    panel.locator('.sl-org', { hasText: 'Manual and acceptance testing' })
  ).toContainText('/dev test report');

  await page.keyboard.press('ArrowLeft');
  await expect(tabs.getByRole('tab', { name: /OpenAI/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(panel.getByRole('list', { name: 'Slalom stages' })).toContainText('Identify');
  await page.keyboard.press('ArrowRight');

  // Merged: four stages on the same three rows, the harness in Ideation and Construction only.
  const merged = panel.getByRole('list', { name: 'Merged stages' });
  await expect(merged.locator(':scope > li')).toHaveCount(4);
  await expect(merged).toContainText('Ideation');
  await expect(merged).toContainText('Construction');
  await expect(panel.locator('.sl-lane')).toHaveCount(2);
  await expect(
    panel.locator('.sl-org', { hasText: 'Manual and acceptance testing' })
  ).toBeVisible();

  // Core concepts: delegate to the agent, review as a team, own as people.
  const concepts = page.locator('section', { has: page.locator('#sl-agree') });
  await expect(concepts.locator('.sl-dro > li')).toHaveText([/Delegate/, /Review/, /Own/]);
  await expect(concepts.locator('.sl-quote')).toContainText('stays with the organization');

  // Adoption path: it opens on where many teams are now, and each stage lists how to move on.
  const adoption = page.locator('section', { has: page.locator('#sl-adopt') });
  await expect(adoption.getByRole('img', { name: /S-curve of capability/ })).toBeVisible();
  const stages = adoption.getByRole('group', { name: 'Adoption stages' }).getByRole('button');
  await expect(stages).toHaveCount(4);
  await expect(stages.nth(1)).toHaveAttribute('aria-pressed', 'true');
  const stagePanel = adoption.locator('#sl-step-panel');
  await expect(stagePanel).toContainText('You are here');
  await expect(stagePanel).toContainText('To reach Governed AI workflows');
  await expect(stagePanel).toContainText('What it looks like');
  await expect(stagePanel.locator('.sl-actions li')).toHaveCount(7);
  await stages.nth(3).click();
  await expect(stages.nth(3)).toHaveAttribute('aria-pressed', 'true');
  await expect(stagePanel).toContainText('To keep improving');
  // The path is about the whole SDLC, so it names no skills; Core concepts keeps its harness lines.
  await expect(stagePanel).not.toContainText('/dev');
  await expect(concepts.locator('.sl-dro small')).toHaveCount(3);
});

test('the hub ends on the first decision: which flow fits the task', async ({ page }) => {
  await page.goto(url('/harness/'));
  const blocks = page.locator('main section.mc-block');
  const flow = page.locator('section', { has: page.locator('#al-flow') });

  // Picking a flow closes the page, after the comparisons, and the kickers count up to it.
  await expect(blocks.last().locator('#al-flow')).toHaveText(/pick a flow/i);
  await expect(blocks.locator('.mc-kicker-num')).toHaveText(['01', '02', '03', '04']);
  await expect(blocks.locator('h2')).toHaveText([
    /ideas behind it/,
    /What the harness does/,
    /How it compares/,
    /pick a flow/i,
  ]);

  // Three flows, lightest first, each with its command, signals and example tasks.
  const cards = flow.getByRole('list', { name: 'Flows' }).locator(':scope > li');
  await expect(cards).toHaveCount(3);
  await expect(cards.locator('h3')).toHaveText([/No lifecycle/, /^Dev$/, /Design, then Dev/]);
  await expect(cards.nth(1)).toContainText('/dev');
  await expect(cards.nth(2)).toContainText('/design');
  for (let i = 0; i < 3; i++) {
    await expect(cards.nth(i).locator('.al-pick-signals li').first()).toBeVisible();
    expect(await cards.nth(i).locator('.al-pick-examples li').count()).toBeGreaterThanOrEqual(2);
  }

  // The lifecycle overview in the docs holds the longer version.
  await expect(flow.locator('a[href*="03%20Lifecycles"]')).toBeVisible();
});

test('the flow cards stack on a phone without a sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url('/harness/'));
  const cards = page.getByRole('list', { name: 'Flows' }).locator(':scope > li');
  await expect(cards).toHaveCount(3);
  const [a, b] = await Promise.all([cards.nth(0).boundingBox(), cards.nth(1).boundingBox()]);
  expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
