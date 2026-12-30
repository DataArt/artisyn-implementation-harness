import type { Locator, Page } from '@playwright/test';
import { test, expect, url } from './pages-emulation';

const KNOWLEDGE_FLOW = '/harness/knowledge-flow/';
const TEAM_ADOPTION_PATH = '/cookbook/team-adoption-path/';

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** An accessible name that starts with the visible text (WCAG 2.5.3 Label in Name). */
const startsWith = (text: string) => new RegExp(`^${escapeRegExp(text)}(\\s|$)`);

/** The node titles of the End-to-end scenario, which renders every node (scene.json). */
const NODE_TITLES = [
  'Task tracking system',
  '/design',
  'Target State (HLD)',
  'HITL',
  'History State (Stories)',
  '/dev',
  'Code',
  'Current State (LLD)',
  'Next stage',
];

/**
 * The chips inside the state blocks: the start of their visible label (ArtifactNode.tsx
 * CHILD_LABELS) and the artifact title the inspector shows once the chip is selected.
 */
const CHIPS: { label: RegExp; title: string }[] = [
  { label: /^Requirements\b/, title: 'Requirements' },
  { label: /^Container\b/, title: 'Containers/ (per-container architecture)' },
  { label: /^design\b/, title: 'design/ (Frame · Research · Evaluate)' },
  { label: /^solution\b/, title: 'solution/ (Architecture · Design · Stack · Efforts)' },
  { label: /^impl\b/, title: 'impl/ (Intent · Plan · Report)' },
  { label: /^Component/, title: 'Container docs' },
];

const scene = (page: Page) => page.locator('.scene-layer');
const inspectorTitle = (page: Page) => page.locator('aside.inspector h2');

async function openKnowledgeFlow(page: Page) {
  // A wide viewport keeps the fitted scene large enough to click every chip.
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto(url(KNOWLEDGE_FLOW));
  await page.waitForLoadState('networkidle');
  await expect(scene(page)).toBeVisible();
}

/** Selects with a click, then with Enter and Space on the focused control. */
async function expectSelects(page: Page, control: Locator, title: string, how: string) {
  if (how === 'click') await control.click();
  else {
    await control.focus();
    await page.keyboard.press(how);
  }
  await expect(inspectorTitle(page), `${how} selects ${title}`).toHaveText(title);
}

// GH-69 AC-5: each Knowledge Flow node holds one title button and sibling chip buttons, none
// nested in another, and each still selects its artifact by mouse and keyboard.
test.describe('Knowledge Flow nodes', () => {
  test(`${KNOWLEDGE_FLOW}: every chip is a real <button>, and no control is nested in another`, async ({
    page,
  }) => {
    await openKnowledgeFlow(page);
    const chips = scene(page).locator('.doc-chip');
    await expect(chips).toHaveCount(CHIPS.length);
    const tags = await chips.evaluateAll((els) => els.map((el) => el.tagName));
    expect(tags, 'each chip is a <button>').toEqual(CHIPS.map(() => 'BUTTON'));
    await expect(
      scene(page).locator('[role="button"]:not(button)'),
      'no role="button" on a non-button element'
    ).toHaveCount(0);
    await expect(scene(page).locator('button button'), 'no button inside a button').toHaveCount(0);
    await expect(
      scene(page).locator('button [role="button"]'),
      'no role="button" inside a button'
    ).toHaveCount(0);
  });

  test(`${KNOWLEDGE_FLOW}: each node title is a button named by its visible title that selects its artifact by click, Enter and Space`, async ({
    page,
  }) => {
    await openKnowledgeFlow(page);
    for (const title of NODE_TITLES) {
      const button = scene(page).getByRole('button', { name: startsWith(title) });
      await expect(button, `one title button for ${title}`).toHaveCount(1);
      expect(await button.evaluate((el) => el.tagName), `${title} is a <button>`).toBe('BUTTON');
    }
    // Consecutive titles differ, so each pass changes the selection on every step.
    for (const how of ['click', 'Enter', 'Space']) {
      for (const title of NODE_TITLES) {
        const button = scene(page).getByRole('button', { name: startsWith(title) });
        await expectSelects(page, button, title, how);
      }
    }
  });

  test(`${KNOWLEDGE_FLOW}: each chip selects its artifact by click, Enter and Space`, async ({
    page,
  }) => {
    await openKnowledgeFlow(page);
    for (const how of ['click', 'Enter', 'Space']) {
      for (const chip of CHIPS) {
        const control = scene(page).getByRole('button', { name: chip.label });
        await expect(control, `one control for the ${chip.title} chip`).toHaveCount(1);
        await expectSelects(page, control, chip.title, how);
      }
    }
  });
});

/**
 * GH-69 AC-6 (NFR-A2): each diagram has an adjacent text version, a <details> whose summary says
 * "Text version", listing the nodes and their connections. It is in the exported HTML, so it is
 * checked with JavaScript off too.
 */
const TEXT_VERSIONS: { route: string; items: string[] }[] = [
  {
    route: KNOWLEDGE_FLOW,
    items: [
      'Task tracking system',
      '/design',
      'Target State (HLD)',
      'History State (Stories)',
      'Current State (LLD)',
      '/dev',
      'HITL',
      // connections (scene.json edge labels)
      'publishes HLD',
      'records intent',
    ],
  },
  {
    route: TEAM_ADOPTION_PATH,
    items: [
      'Mental Model Shift',
      'Context',
      'Harness',
      'Code Review',
      'Code Quality',
      'Improvement',
      // the feedback connection
      'a promoted skill changes the agent',
    ],
  },
];

for (const javaScriptEnabled of [true, false]) {
  test.describe(`diagram text versions (JavaScript ${javaScriptEnabled ? 'on' : 'off'})`, () => {
    test.use({ javaScriptEnabled });

    for (const { route, items } of TEXT_VERSIONS) {
      test(`${route}: a "Text version" lists the diagram's nodes and connections`, async ({
        page,
      }) => {
        await page.goto(url(route));
        if (javaScriptEnabled) await page.waitForLoadState('networkidle');
        const textVersion = page.locator('details', {
          has: page.locator('summary', { hasText: /text version/i }),
        });
        await expect(textVersion, 'one Text version on the page').toHaveCount(1);
        for (const item of items) await expect(textVersion).toContainText(item);
      });
    }
  });
}
