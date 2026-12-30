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
  await page.goto(url('/concepts/adlc/'));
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
  await expect(concepts.locator('.sl-dro small')).toHaveCount(3);
});

test('ground to cloud steps through system design, the adoption path and the cloud ladder', async ({
  page,
}) => {
  await page.goto(url('/cookbook/path-to-ai-software-factory/'));

  // System design: level 1 opens with one server; later parts wait as "add when needed".
  const levels = page.getByRole('group', { name: 'System design levels' }).getByRole('button');
  await expect(levels).toHaveCount(7);
  await expect(levels.first()).toHaveAttribute('aria-pressed', 'true');
  const diagram = page.getByRole('img', { name: /Level 1, One server/ });
  await expect(diagram).toBeVisible();
  await expect(diagram).toContainText('add when needed');
  const levelPanel = page.locator('#ff-level-panel');
  await expect(levelPanel.locator('dt')).toHaveText([
    'Add it when',
    'What you add',
    'What it costs',
  ]);
  await levels.nth(6).click();
  await expect(levelPanel).toContainText('The hardest level to undo');
  await expect(levelPanel.getByRole('button', { name: 'Next level' })).toBeDisabled();

  // Adoption path: it opens on where many teams are now, and each stage lists how to move on.
  const adoption = page.locator('section', { has: page.locator('#ff-adopt') });
  await expect(adoption.getByRole('img', { name: /S-curve of capability/ })).toBeVisible();
  const stages = adoption.getByRole('group', { name: 'Adoption stages' }).getByRole('button');
  await expect(stages).toHaveCount(4);
  await expect(stages.nth(1)).toHaveAttribute('aria-pressed', 'true');
  const stagePanel = adoption.locator('#ap-step-panel');
  await expect(stagePanel).toContainText('You are here');
  await expect(stagePanel).toContainText('To reach Governed AI workflows');
  await expect(stagePanel).toContainText('What it looks like');
  await expect(stagePanel.locator('.ap-actions li')).toHaveCount(7);
  await stages.nth(3).click();
  await expect(stages.nth(3)).toHaveAttribute('aria-pressed', 'true');
  await expect(stagePanel).toContainText('To keep improving');
  // The path is about the whole SDLC, so it names no skills.
  await expect(stagePanel).not.toContainText('/dev');

  // Cloud ladder: five levels on the ground, one in the cloud, each with the shift for people.
  const cloud = page.getByRole('group', { name: 'Cloud readiness levels' }).getByRole('button');
  await expect(cloud).toHaveCount(6);
  const cloudPanel = page.locator('#ca-level-panel');
  await expect(cloudPanel).toContainText('On the ground');
  await expect(cloudPanel.locator('dt')).toHaveText([
    'Add it when',
    'What you add',
    'What it costs',
    'For people',
  ]);
  await cloud.nth(5).click();
  await expect(cloud.nth(5)).toHaveAttribute('aria-pressed', 'true');
  await expect(cloudPanel).toContainText('In the cloud');
  await expect(cloudPanel.getByRole('button', { name: 'Next level' })).toBeDisabled();

  // Conclusion: four takeaways and the day-one starting point.
  const conclusion = page.locator('section', { has: page.locator('#ff-takeaways') });
  await expect(conclusion.locator('.ca-takeaways > li')).toHaveCount(4);
  await expect(conclusion).toContainText('One engineer, one agent, one repository.');
});
