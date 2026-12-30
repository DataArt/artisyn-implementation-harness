import { test } from 'node:test';
import assert from 'node:assert/strict';

const load = () => import('./lighthouse.mjs');

const audit = (score, scoreDisplayMode = 'binary', details) => ({
  score,
  scoreDisplayMode,
  ...(details && { details }),
});
const TOOLS = {
  type: 'list',
  items: [
    { type: 'list-section', value: { type: 'table', items: [{ tool: 'search_documentation' }] } },
  ],
};

/** A minimal Lighthouse result that passes every assertion. */
function lhr(overrides = {}) {
  const audits = {
    'document-title': audit(1),
    'is-crawlable': audit(1),
    'robots-txt': audit(null, 'notApplicable'),
    'agent-accessibility-tree': audit(1),
    'webmcp-form-coverage': audit(1, 'notApplicable'),
    'webmcp-registered-tools': audit(1, 'informative', TOOLS),
    'webmcp-schema-validity': audit(1),
    'cumulative-layout-shift': audit(1, 'numeric'),
    'llms-txt': audit(null, 'notApplicable'),
    'color-contrast': audit(1),
    'skip-link': audit(1),
    'heading-order': audit(1),
    'aria-hidden-body': audit(null, 'notApplicable'),
    'focus-traps': audit(null, 'manual'),
    'structured-data': audit(null, 'informative'),
    ...overrides.audits,
  };
  return {
    categories: {
      performance: { score: overrides.performance ?? 0.97 },
      seo: {
        score: overrides.seo ?? 1,
        auditRefs: ['document-title', 'is-crawlable', 'robots-txt'].map((id) => ({ id })),
      },
      'agentic-browsing': {
        auditRefs: [
          'agent-accessibility-tree',
          'webmcp-form-coverage',
          'webmcp-registered-tools',
          'webmcp-schema-validity',
          'cumulative-layout-shift',
          'llms-txt',
        ].map((id) => ({ id })),
      },
      accessibility: {
        score: overrides.accessibility ?? 1,
        auditRefs: [
          'color-contrast',
          'skip-link',
          'heading-order',
          'aria-hidden-body',
          'focus-traps',
          'structured-data',
        ].map((id) => ({ id })),
      },
    },
    audits,
  };
}

const indexable = { path: '/get-started/', index: true };
const noindex = { path: '/comic/', index: false };

test('lighthouse evaluate: a clean report has no violations', async () => {
  const { evaluate } = await load();
  assert.deepEqual(evaluate(lhr(), indexable), []);
});

test('lighthouse evaluate: an indexable page below SEO 100 fails, naming the audit', async () => {
  const { evaluate } = await load();
  const violations = evaluate(lhr({ seo: 0.92, audits: { 'robots-txt': audit(0) } }), indexable);
  assert.ok(violations.some((v) => v.includes('robots-txt')));
});

test('lighthouse evaluate: a failed agentic audit or no registered tools fails', async () => {
  const { evaluate } = await load();
  assert.ok(
    evaluate(lhr({ audits: { 'llms-txt': audit(0) } }), indexable).some((v) =>
      v.includes('llms-txt')
    )
  );
  assert.ok(
    evaluate(lhr({ audits: { 'agent-accessibility-tree': audit(0) } }), indexable).some((v) =>
      v.includes('agent-accessibility-tree')
    )
  );
  assert.notDeepEqual(
    evaluate(
      lhr({
        audits: { 'webmcp-registered-tools': audit(1, 'informative', { type: 'list', items: [] }) },
      }),
      indexable
    ),
    []
  );
});

test('lighthouse evaluate: a noindex page may fail is-crawlable only', async () => {
  const { evaluate } = await load();
  assert.deepEqual(evaluate(lhr({ seo: 0.66, audits: { 'is-crawlable': audit(0) } }), noindex), []);
  assert.notDeepEqual(
    evaluate(
      lhr({ seo: 0.5, audits: { 'is-crawlable': audit(0), 'document-title': audit(0) } }),
      noindex
    ),
    []
  );
});

// GH-69 AC-2: the accessibility category fails on each failed audit, under the same pass rule as
// SEO and agentic browsing (score 0, display mode not manual, notApplicable or informative).
test('lighthouse evaluate: a failed accessibility audit fails, naming the audit', async () => {
  const { evaluate } = await load();
  const violations = evaluate(
    lhr({
      accessibility: 0.9,
      audits: { 'color-contrast': audit(0), 'skip-link': audit(0) },
    }),
    indexable
  );
  assert.ok(violations.includes('accessibility audit failed: color-contrast'), violations.join());
  assert.ok(violations.includes('accessibility audit failed: skip-link'), violations.join());
});

test('lighthouse evaluate: manual, notApplicable and informative accessibility audits do not fail', async () => {
  const { evaluate } = await load();
  const exempt = {
    'aria-hidden-body': audit(0, 'notApplicable'),
    'focus-traps': audit(0, 'manual'),
    'structured-data': audit(0, 'informative'),
  };
  // One real failure beside the exempt ones: only it is reported, on both kinds of page.
  for (const route of [indexable, noindex]) {
    assert.deepEqual(evaluate(lhr({ audits: { ...exempt, 'heading-order': audit(0) } }), route), [
      'accessibility audit failed: heading-order',
    ]);
  }
});

// An audit Lighthouse could not run has scoreDisplayMode 'error' and a null score; it must not
// pass silently.
test('lighthouse evaluate: an errored audit fails, naming the category and the audit', async () => {
  const { evaluate } = await load();
  for (const route of [indexable, noindex]) {
    assert.deepEqual(
      evaluate(
        lhr({
          audits: {
            'color-contrast': audit(null, 'error'),
            'agent-accessibility-tree': audit(null, 'error'),
          },
        }),
        route
      ),
      [
        'accessibility audit errored: color-contrast',
        'agentic-browsing audit errored: agent-accessibility-tree',
      ]
    );
  }
  assert.deepEqual(
    evaluate(lhr({ audits: { 'document-title': audit(null, 'error') } }), indexable),
    ['SEO audit errored: document-title']
  );
});

test('lighthouse evaluate: performance is asserted only with a minimum', async () => {
  const { evaluate } = await load();
  assert.deepEqual(evaluate(lhr({ performance: 0.5 }), indexable), []);
  assert.notDeepEqual(evaluate(lhr({ performance: 0.5 }), indexable, { minPerformance: 90 }), []);
  assert.deepEqual(evaluate(lhr({ performance: 0.95 }), indexable, { minPerformance: 90 }), []);
});
