import AxeBuilder from '@axe-core/playwright';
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
