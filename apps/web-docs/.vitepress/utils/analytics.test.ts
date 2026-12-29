// GH-64 AC-8 (unit level): the Web Docs CSP meta string, with and without a
// Tag Manager ID. Runs under `node --test` with Node's type stripping.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docsCsp } from './analytics.ts';

// Today's policy, copied verbatim from the CSP meta in .vitepress/config.ts
// before GH-64. Without an ID, docsCsp must return exactly this.
const BASELINE =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://giscus.app; style-src 'self' 'unsafe-inline' https://giscus.app; img-src 'self' data: https://giscus.app https://avatars.githubusercontent.com; font-src 'self' data:; connect-src 'self' https://giscus.app; frame-src https://giscus.app; object-src 'none'; base-uri 'self'";

// The same policy with the Google hosts appended to script-src, img-src and
// connect-src only, after each directive's existing sources.
const WITH_GTM =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://giscus.app https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://giscus.app; img-src 'self' data: https://giscus.app https://avatars.githubusercontent.com https://www.googletagmanager.com https://*.google-analytics.com; font-src 'self' data:; connect-src 'self' https://giscus.app https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com; frame-src https://giscus.app; object-src 'none'; base-uri 'self'";

const TEST_ID = 'GTM-TEST000';

const directives = (policy: string): Map<string, string> =>
  new Map(
    policy.split(';').map((part) => {
      const [name, ...sources] = part.trim().split(/\s+/);
      return [name, sources.join(' ')];
    })
  );

test('docsCsp() with no argument returns the baseline policy unchanged', () => {
  assert.equal(docsCsp(), BASELINE);
});

test('docsCsp(undefined) returns the baseline policy unchanged', () => {
  assert.equal(docsCsp(undefined), BASELINE);
});

test("docsCsp('') returns the baseline policy unchanged", () => {
  assert.equal(docsCsp(''), BASELINE);
});

test('docsCsp(id) returns the whole policy with the Google hosts appended', () => {
  assert.equal(docsCsp(TEST_ID), WITH_GTM);
});

test('docsCsp(id) changes only script-src, img-src and connect-src', () => {
  const before = directives(BASELINE);
  const after = directives(docsCsp(TEST_ID));
  assert.deepEqual([...after.keys()], [...before.keys()]);
  const changed = [...after.keys()].filter((name) => after.get(name) !== before.get(name));
  assert.deepEqual(changed, ['script-src', 'img-src', 'connect-src']);
});

test('neither policy contains unsafe-eval, a new frame source, the GTM UI host or doubleclick', () => {
  for (const policy of [docsCsp(), docsCsp(TEST_ID)]) {
    assert.ok(!policy.includes("'unsafe-eval'"), `unexpected 'unsafe-eval' in: ${policy}`);
    assert.ok(!policy.includes('tagmanager.google.com'), `unexpected GTM UI host in: ${policy}`);
    assert.ok(!policy.includes('doubleclick'), `unexpected doubleclick host in: ${policy}`);
    // The baseline's giscus frame-src stays; no Google source is added to it.
    assert.equal(directives(policy).get('frame-src'), 'https://giscus.app');
  }
});

test('the container ID never appears in the policy', () => {
  assert.ok(!docsCsp(TEST_ID).includes(TEST_ID));
  assert.ok(!docsCsp(TEST_ID).includes('GTM-'));
});
