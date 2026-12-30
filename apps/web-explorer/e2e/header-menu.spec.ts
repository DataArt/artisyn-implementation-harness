import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { test, expect, url, BASE_PATH } from './pages-emulation';
import { ALTERNATIVE_SLUGS, BLOG_POST_SLUGS, CONCEPT_SLUGS } from './routes';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main navigation' });
const header = (page: Page) => page.locator('header.site-header');

/** The href a Next <Link> to a site path renders under the project base path. */
const href = (sitePath: string) => `${BASE_PATH}${sitePath}`;

const MENUS = ['Concepts', 'Harness', 'Cookbook', 'Onboarding'] as const;

/** Header order after the brand: two landing shortcuts, four menus, the Blog link, then the actions. */
const HEADER_ORDER = [
  'How It Works',
  'Capabilities',
  ...MENUS,
  'Blog',
  'Get Started',
  'Docs',
  'GitHub',
] as const;

async function openMenu(page: Page, name: (typeof MENUS)[number]) {
  const trigger = nav(page).getByRole('button', { name, exact: true });
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator(`#${await trigger.getAttribute('aria-controls')}`);
  return { trigger, panel };
}

const hrefsOf = (scope: Locator) =>
  scope.getByRole('link').evaluateAll((els) => els.map((el) => el.getAttribute('href')));

test('the main navigation reads How It Works, Capabilities, then Concepts, Harness, Cookbook and Onboarding menus, all closed, then the Blog link', async ({
  page,
}) => {
  await page.goto(url('/'));
  const main = nav(page);
  await expect(main.getByRole('link', { name: 'How It Works' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Capabilities' })).toBeVisible();
  for (const name of MENUS) {
    const trigger = main.getByRole('button', { name, exact: true });
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  }
  // Closed panels keep their links out of view.
  await expect(main.getByRole('link', { name: /Adoption \(Greenfield\)/ })).toBeHidden();
  await expect(main.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute(
    'href',
    href('/blog/')
  );
  await expect(main.getByRole('button', { name: 'Blog', exact: true })).toHaveCount(0);
});

test('the header ends with Get Started as the button, then Docs, then GitHub last', async ({
  page,
}) => {
  await page.goto(url('/'));
  // Every visible link and button of the header after the brand, in document order.
  const items = await header(page)
    .locator('a, button')
    .evaluateAll((els) =>
      els
        .filter((el) => el.checkVisibility() && !el.closest('.brand'))
        .map((el) => ({
          text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
          href: el.getAttribute('href'),
        }))
    );
  // An item may carry extra text after its name (an icon label); its name comes first.
  const names = items.map((item, i) =>
    HEADER_ORDER[i] && item.text.startsWith(HEADER_ORDER[i]) ? HEADER_ORDER[i] : item.text
  );
  expect(names).toEqual([...HEADER_ORDER]);
  expect(items.at(-1)?.href).toMatch(/^https:\/\/github\.com\//);

  // Get Started is a link styled as the header's one filled button.
  const getStarted = nav(page).getByRole('link', { name: 'Get Started', exact: true });
  await expect(getStarted).toHaveAttribute('href', href('/get-started/'));
  await expect(getStarted).toHaveClass(/\bheader-cta\b/);
  await expect(header(page).locator('.header-cta')).toHaveCount(1);

  const docs = header(page).getByRole('link', { name: /^Docs/ });
  await expect(docs).toHaveAttribute('target', '_blank');
});

test('Concepts lists exactly the seven concept pages in order, with no hub link', async ({
  page,
}) => {
  await page.goto(url('/'));
  const { panel } = await openMenu(page, 'Concepts');
  expect(await hrefsOf(panel)).toEqual(CONCEPT_SLUGS.map((slug) => href(`/concepts/${slug}/`)));
  await expect(panel.locator(`a[href="${href('/concepts/')}"]`)).toHaveCount(0);

  await panel.locator(`a[href="${href('/concepts/adlc/')}"]`).click();
  await expect(page).toHaveURL(url('/concepts/adlc/'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
});

test('Harness lists the feature overview, Operational Graph, Knowledge Flow, the two background pages and six comparisons under vs, and no concept page', async ({
  page,
}) => {
  await page.goto(url('/'));
  const { trigger, panel } = await openMenu(page, 'Harness');
  const hrefs = await hrefsOf(panel);
  expect(hrefs).toHaveLength(11);
  expect([...hrefs].sort()).toEqual(
    [
      href('/harness/'),
      href('/harness/operational-graph/'),
      href('/harness/knowledge-flow/'),
      href('/harness/what-is-an-ai-agent-harness/'),
      href('/harness/agentic-stack/'),
      ...ALTERNATIVE_SLUGS.map((slug) => href(`/harness/vs/${slug}/`)),
    ].sort()
  );
  expect(hrefs.filter((h) => h?.includes('/concepts/'))).toEqual([]);
  const background = panel.getByRole('list', { name: 'Background' });
  expect(await hrefsOf(background)).toEqual([
    href('/harness/what-is-an-ai-agent-harness/'),
    href('/harness/agentic-stack/'),
  ]);
  // A moved page keeps its H1.
  await background.getByRole('link', { name: /^What is an AI agent harness\?/ }).click();
  await expect(page).toHaveURL(url('/harness/what-is-an-ai-agent-harness/'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What is an AI agent harness?');
  await trigger.click();
  const vs = panel.getByRole('list', { name: 'vs' });
  await expect(vs.getByRole('link')).toHaveCount(6);
  await expect(panel.getByRole('link', { name: /^Operational Graph/ })).toHaveAttribute(
    'href',
    href('/harness/operational-graph/')
  );
  await expect(panel.getByRole('link', { name: /^Knowledge Flow/ })).toHaveAttribute(
    'href',
    href('/harness/knowledge-flow/')
  );

  await panel.getByRole('link', { name: /^Feature overview/ }).click();
  await expect(page).toHaveURL(url('/harness/'));
  await trigger.click();
  await panel.getByRole('link', { name: /^Operational Graph/ }).click();
  await expect(page).toHaveURL(url('/harness/operational-graph/'));
});

test('Onboarding lists the overview and its six steps, and marks only the open step', async ({
  page,
}) => {
  await page.goto(url('/'));
  const { trigger: onboarding, panel } = await openMenu(page, 'Onboarding');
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

test('Cookbook lists Context Topology, the path to a software factory and the four case studies, and nothing else', async ({
  page,
}) => {
  await page.goto(url('/'));
  const { panel } = await openMenu(page, 'Cookbook');
  await expect(panel.getByRole('link')).toHaveCount(6);
  await expect(panel.getByRole('link', { name: /^Context Topology/ })).toHaveAttribute(
    'href',
    href('/cookbook/context-topology/')
  );
  // AC-18: the recipe comes right after Context Topology.
  const hrefs = await hrefsOf(panel);
  expect(hrefs.slice(0, 2)).toEqual([
    href('/cookbook/context-topology/'),
    href('/cookbook/path-to-ai-software-factory/'),
  ]);
  await expect(panel.getByRole('link', { name: /^Path to a Software Factory/ })).toHaveAttribute(
    'href',
    href('/cookbook/path-to-ai-software-factory/')
  );
  const cases = panel.getByRole('list', { name: 'Case studies' });
  await expect(cases.getByRole('link')).toHaveCount(4);
  for (const name of [
    /^Dogfood/,
    /^Migration/,
    /^Adoption \(Greenfield\)/,
    /^Adoption \(Brownfield\)/,
  ])
    await expect(cases.getByRole('link', { name })).toBeVisible();
  for (const name of [/Knowledge Flow/, /Operational Graph/, /Agents/])
    await expect(panel.getByRole('link', { name })).toHaveCount(0);
});

test('Blog is a header link to a page of post cards', async ({ page }) => {
  await page.goto(url('/'));
  await nav(page).getByRole('link', { name: 'Blog', exact: true }).click();
  await expect(page).toHaveURL(url('/blog/'));
  const cards = page.getByRole('list', { name: 'Posts' }).getByRole('listitem');
  await expect(cards).toHaveCount(BLOG_POST_SLUGS.length);
  const post = cards
    .first()
    .getByRole('link', { name: /^Rethinking the Unit of Work in the Age of AI/ });
  await expect(post).toHaveAttribute('href', href(`/blog/${BLOG_POST_SLUGS[0]}/`));
  await post.click();
  await expect(page).toHaveURL(url(`/blog/${BLOG_POST_SLUGS[0]}/`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Rethinking the Unit of Work in the Age of AI'
  );
});

// NFR-A5: every disclosure reports its state, and Escape or a click outside closes it.
for (const name of MENUS) {
  test(`the ${name} menu sets aria-expanded, Escape closes it and refocuses its button`, async ({
    page,
  }) => {
    await page.goto(url('/'));
    const { trigger, panel } = await openMenu(page, name);
    await expect(panel).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await expect(panel).toBeHidden();

    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await page.locator('main').click({ position: { x: 5, y: 5 } });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
}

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

test('For AI agents at /agents/ is linked from the footer and from no header menu', async ({
  page,
}) => {
  await page.goto(url('/'));
  await expect(
    page.locator('footer.site-footer').getByRole('link', { name: 'For AI agents' })
  ).toHaveAttribute('href', href('/agents/'));
  // Every header link, the ones in closed panels included.
  const headerHrefs = await header(page)
    .locator('a')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  expect(headerHrefs.filter((h) => h?.endsWith('/agents/'))).toEqual([]);
});

for (const name of MENUS) {
  test(`the open ${name} menu has no serious WCAG or agent-accessibility violation`, async ({
    page,
  }) => {
    await page.goto(url('/get-started/'));
    await openMenu(page, name);
    const result = await new AxeBuilder({ page })
      .include('.site-header')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const serious = result.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    expect(serious).toEqual([]);
  });
}
