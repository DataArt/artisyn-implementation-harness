import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, url } from './pages-emulation';
import { ROUTES } from './routes';

/**
 * The axe rules Lighthouse's `agent-accessibility-tree` audit reports
 * (TARGET_RULES in core/audits/agentic/agent-accessibility-tree.js, Lighthouse 13.4.1).
 * Keep in step with that file when Lighthouse is upgraded.
 */
const AGENT_RULES = [
  'button-name',
  'input-button-name',
  'input-image-alt',
  'label',
  'link-name',
  'select-name',
  'document-title',
  'aria-allowed-attr',
  'aria-allowed-role',
  'aria-command-name',
  'aria-conditional-attr',
  'aria-dialog-name',
  'aria-hidden-body',
  'aria-hidden-focus',
  'aria-input-field-name',
  'aria-prohibited-attr',
  'aria-required-attr',
  'aria-required-children',
  'aria-required-parent',
  'aria-roles',
  'aria-text',
  'aria-toggle-field-name',
  'aria-tooltip-name',
  'aria-treeitem-name',
  'aria-valid-attr',
  'aria-valid-attr-value',
  'duplicate-id-aria',
  'definition-list',
  'table-duplicate-name',
  'tabindex',
  'autocomplete-valid',
  'presentation-role-conflict',
  'svg-img-alt',
];

for (const route of [...ROUTES, '/no-such-page/']) {
  test(`${route} has no agent-accessibility violation`, async ({ page }) => {
    await page.goto(url(route));
    await page.waitForLoadState('networkidle');
    const result = await new AxeBuilder({ page }).withRules(AGENT_RULES).analyze();
    const summary = result.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`
    );
    expect(summary).toEqual([]);
  });
}

/**
 * NFR-A7, GH-69 AC-2/AC-3: axe's `skip-link` rule (a best-practice rule, so the WCAG tags below
 * leave it out) is the check behind Lighthouse's skip-link audit: the link's `#main` target must
 * exist and be focusable. No baseline applies; any violation fails.
 */
for (const route of [...ROUTES, '/no-such-page/']) {
  test(`${route} has no skip-link violation`, async ({ page }) => {
    await page.goto(url(route));
    await page.waitForLoadState('networkidle');
    const result = await new AxeBuilder({ page }).withRules(['skip-link']).analyze();
    const summary = result.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`
    );
    expect(summary).toEqual([]);
  });
}

/**
 * NFR-A17/A18: WCAG 2.2 AA rules. Every page must have zero serious or critical violations.
 * No baseline applies; any such violation fails.
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('WCAG 2.2 AA', () => {
  for (const route of [...ROUTES, '/no-such-page/']) {
    test(`${route} has no serious or critical WCAG 2.2 AA violation`, async ({ page }) => {
      await page.goto(url(route));
      await page.waitForLoadState('networkidle');
      const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const summary = result.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(summary).toEqual([]);
    });
  }
});

/**
 * GH-69 RF-036: the first-load scan above misses text that renders only when a disclosure is
 * open (`Section collapsible`, fieldnotes, stories, `<details>`) or a state is selected (tabs,
 * the Knowledge Flow inspector). Open every closed disclosure inside `main`, scan with the same
 * WCAG tags, then select each unselected tab and scan again. Zero serious or critical
 * violations, no baseline.
 */
// Must match STORAGE_KEY and the ChoiceRecord format in libs/site-consent/src/storage.ts.
const CONSENT_STORAGE_KEY = 'artisyn-harness.analytics-consent';
const MAX_OPEN_ROUNDS = 6;
const KNOWLEDGE_FLOW = '/harness/knowledge-flow/';

/**
 * Routes that load with at least one closed disclosure, so the pass must open one or more:
 * - the Team Adoption Path hub: "Project sources and further detail" (EngineeringLoop) and the
 *   diagram's Text version `<details>`;
 * - requirements: "Where the ticket comes from", the only topic page whose collapsible Section
 *   starts closed. Every other topic's collapsible Sections and its FieldNote use defaultOpen,
 *   so they load open and the pass has nothing to open there;
 * - Knowledge Flow: the diagram's Text version `<details>`;
 * - the migration case: the lifecycle stage rows and the data-table `<details>`.
 */
const ROUTES_WITH_CLOSED_DISCLOSURES = [
  '/cookbook/team-adoption-path/',
  '/cookbook/team-adoption-path/requirements/',
  KNOWLEDGE_FLOW,
  '/cookbook/case/migration/',
];

async function seriousWcagViolations(page: Page, state: string) {
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${state}: ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

/** Opens every closed disclosure in `main`; returns how many it opened. */
async function openEveryDisclosure(page: Page) {
  let opened = 0;
  // Opening one disclosure can reveal more, so open in rounds.
  for (let round = 0; round < MAX_OPEN_ROUNDS; round++) {
    // Pin each closed toggle with a marker first: a live locator re-resolves after every click.
    const marks = await page.locator('main [aria-expanded="false"]').evaluateAll(
      (els, r) =>
        els.map((el, i) => {
          el.setAttribute('data-axe-open', `${r}-${i}`);
          return `${r}-${i}`;
        }),
      round
    );
    const openedDetails = await page.evaluate(() => {
      const details = document.querySelectorAll('main details:not([open])');
      details.forEach((d) => d.setAttribute('open', ''));
      return details.length;
    });
    opened += openedDetails;
    if (marks.length === 0 && openedDetails === 0) break;
    for (const mark of marks) {
      const toggle = page.locator(`[data-axe-open="${mark}"]`);
      // An earlier click can hide or remove a toggle (a replaced panel); skip only those.
      if (!(await toggle.isVisible())) continue;
      // An accordion row may already have been reopened or closed again by an earlier click.
      if ((await toggle.getAttribute('aria-expanded')) !== 'false') continue;
      await toggle.click();
      // A visible toggle that does not open is a real bug, so this fails the test.
      await expect(toggle, `toggle ${mark} opens`).toHaveAttribute('aria-expanded', 'true', {
        timeout: 2000,
      });
      opened++;
    }
  }
  return opened;
}

test.describe('WCAG 2.2 AA with every disclosure open', () => {
  // Routes with tabs run one axe scan per tab.
  test.slow();

  for (const route of [...ROUTES, '/no-such-page/']) {
    test(`${route} has no serious or critical WCAG 2.2 AA violation with every disclosure open`, async ({
      page,
    }) => {
      // A wide viewport keeps the fitted Knowledge Flow scene large enough to click its chips.
      if (route === KNOWLEDGE_FLOW) await page.setViewportSize({ width: 1600, height: 1000 });
      // A stored choice keeps the consent banner from overlaying the page.
      await page.addInitScript((key) => {
        localStorage.setItem(key, JSON.stringify({ v: 1, choice: 'denied', at: Date.now() }));
      }, CONSENT_STORAGE_KEY);
      await page.goto(url(route));
      await page.waitForLoadState('networkidle');

      const opened = await openEveryDisclosure(page);
      if (ROUTES_WITH_CLOSED_DISCLOSURES.includes(route))
        expect(opened, `${route} opens at least one disclosure`).toBeGreaterThan(0);

      // Knowledge Flow: selecting an artifact opens the inspector panel; select a node by its
      // title button, then a chip, so the scan covers the inspector.
      if (route === KNOWLEDGE_FLOW) {
        const scene = page.locator('.scene-layer');
        const inspectorTitle = page.locator('aside.inspector h2');
        await scene.getByRole('button', { name: /^Task tracking system\b/ }).click();
        await expect(inspectorTitle).toHaveText('Task tracking system');
        await scene.getByRole('button', { name: /^Requirements\b/ }).click();
        await expect(inspectorTitle).toHaveText('Requirements');
      }

      const violations = await seriousWcagViolations(page, 'every disclosure open');

      // Selected states: click each tab that is not selected, then scan, so every tab panel is
      // checked. The tab selected at load was covered by the scan above.
      const tabMarks = await page
        .locator('main [role="tab"][aria-selected="false"]')
        .evaluateAll((els) =>
          els.map((el, i) => {
            el.setAttribute('data-axe-tab', String(i));
            return String(i);
          })
        );
      for (const mark of tabMarks) {
        const tab = page.locator(`[data-axe-tab="${mark}"]`);
        if (!(await tab.isVisible())) continue;
        const name = (await tab.textContent())?.replace(/\s+/g, ' ').trim().slice(0, 40);
        await tab.click();
        await expect(tab, `tab "${name}" is selected`).toHaveAttribute('aria-selected', 'true', {
          timeout: 2000,
        });
        violations.push(...(await seriousWcagViolations(page, `tab "${name}" selected`)));
      }

      expect(violations).toEqual([]);
    });
  }
});
