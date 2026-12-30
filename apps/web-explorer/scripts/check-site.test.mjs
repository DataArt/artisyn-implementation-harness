import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const load = () => import('./check-site.mjs');

const SITE = 'https://dataart.github.io/artisyn-implementation-harness';
const hash = (text) =>
  `'sha256-${crypto.createHash('sha256').update(text, 'utf8').digest('base64')}'`;
const policy = (hashes) =>
  `default-src 'none'; script-src ${hashes.join(' ')} ${SITE}/; style-src ${SITE}/ 'unsafe-inline'; img-src ${SITE}/; font-src ${SITE}/; connect-src ${SITE}/ https://dataart.github.io/robots.txt https://dataart.github.io/llms.txt; manifest-src ${SITE}/; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests`;

const SCRIPT = 'self.__boot=1';
const signed = ({ csp = policy([hash(SCRIPT)]), body = '', head = '' } = {}) =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}">${head}<script>${SCRIPT}</script><script src="/artisyn-implementation-harness/_next/static/chunks/a.js"></script></head><body><main>${body}</main></body></html>`;

const META = {
  title: '<title>Get started | Implementation Harness</title>',
  description: '<meta name="description" content="Install the harness.">',
  referrer: '<meta name="referrer" content="strict-origin-when-cross-origin">',
  canonical: `<link rel="canonical" href="${SITE}/get-started/">`,
  ogTitle: '<meta property="og:title" content="Get started">',
  ogDescription: '<meta property="og:description" content="Install the harness.">',
  ogUrl: `<meta property="og:url" content="${SITE}/get-started/">`,
  ogImage: `<meta property="og:image" content="${SITE}/social-preview.png">`,
  twitter: '<meta name="twitter:card" content="summary_large_image">',
  keywords: '<meta name="keywords" content="ai-sdlc, implementation-harness">',
  ogImageWidth: '<meta property="og:image:width" content="1200">',
  ogImageHeight: '<meta property="og:image:height" content="630">',
  ogImageAlt: '<meta property="og:image:alt" content="Artisyn Implementation Harness">',
  twitterImageAlt: '<meta name="twitter:image:alt" content="Artisyn Implementation Harness">',
  ogLocale: '<meta property="og:locale" content="en_US">',
};
const page = (meta = META, extra = '') =>
  `<!DOCTYPE html><html><head><meta charset="utf-8">${Object.values(meta).join('')}${extra}</head><body><main></main></body></html>`;
const without = (key) => Object.fromEntries(Object.entries(META).filter(([k]) => k !== key));
const ENTRY = { path: '/get-started/', index: true };
const opts = (fileExists = () => true) => ({ siteUrl: SITE, fileExists });

// Metadata (Step 12)

test('check-site metadata: a complete page passes', async () => {
  const { checkMetadata } = await load();
  assert.deepEqual(checkMetadata(page(), ENTRY, opts()), []);
});

test('check-site metadata: each missing or malformed tag fails', async () => {
  const { checkMetadata } = await load();
  const broken = {
    title: page(without('title')),
    description: page(without('description')),
    referrer: page(without('referrer')),
    ogTitle: page(without('ogTitle')),
    ogDescription: page(without('ogDescription')),
    ogUrl: page(without('ogUrl')),
    keywords: page(without('keywords')),
    ogImageWidth: page(without('ogImageWidth')),
    ogImageHeight: page(without('ogImageHeight')),
    ogImageAlt: page(without('ogImageAlt')),
    twitterImageAlt: page(without('twitterImageAlt')),
    ogLocale: page(without('ogLocale')),
    canonicalSlash: page({
      ...META,
      canonical: `<link rel="canonical" href="${SITE}/get-started">`,
    }),
    canonicalHost: page({
      ...META,
      canonical: '<link rel="canonical" href="https://example.com/get-started/">',
    }),
    ogImageRelative: page({
      ...META,
      ogImage: '<meta property="og:image" content="/social-preview.png">',
    }),
    twitter: page({ ...META, twitter: '<meta name="twitter:card" content="summary">' }),
  };
  for (const [name, html] of Object.entries(broken))
    assert.notDeepEqual(checkMetadata(html, ENTRY, opts()), [], name);
  assert.notDeepEqual(
    checkMetadata(
      page(),
      ENTRY,
      opts(() => false)
    ),
    [],
    'og:image file missing'
  );
});

test('check-site metadata: a noindex route must carry robots noindex', async () => {
  const { checkMetadata } = await load();
  const comic = { path: '/comic/', index: false };
  const meta = {
    ...META,
    canonical: `<link rel="canonical" href="${SITE}/comic/">`,
    ogUrl: `<meta property="og:url" content="${SITE}/comic/">`,
  };
  assert.notDeepEqual(checkMetadata(page(meta), comic, opts()), []);
  assert.deepEqual(
    checkMetadata(page(meta, '<meta name="robots" content="noindex">'), comic, opts()),
    []
  );
});

test('check-site metadata: 404.html needs title, description, referrer and noindex only', async () => {
  const { check404 } = await load();
  const ok = `<html><head><meta charset="utf-8">${META.title}${META.description}${META.referrer}<meta name="robots" content="noindex"></head><body></body></html>`;
  assert.deepEqual(check404(ok), []);
  assert.notDeepEqual(check404(ok.replace('<meta name="robots" content="noindex">', '')), []);
});

test('check-site metadata: the sitemap lists exactly the indexable pages', async () => {
  const { checkSitemap } = await load();
  const xml = (paths, lastmod = '<lastmod>2026-11-22T10:00:00.000Z</lastmod>') =>
    `<?xml version="1.0"?><urlset>${paths.map((p) => `<url><loc>${SITE}${p}</loc>${lastmod}</url>`).join('')}</urlset>`;
  const indexable = ['/', '/get-started/'];
  assert.deepEqual(checkSitemap(xml(indexable), indexable, SITE), []);
  assert.notDeepEqual(checkSitemap(xml([...indexable, '/comic/']), indexable, SITE), []);
  assert.notDeepEqual(checkSitemap(xml(['/']), indexable, SITE), []);
  assert.notDeepEqual(checkSitemap(xml(indexable, ''), indexable, SITE), [], 'no lastmod');
  assert.notDeepEqual(
    checkSitemap(xml(indexable, '<lastmod>yesterday</lastmod>'), indexable, SITE),
    [],
    'bad lastmod'
  );
});

// llms.txt (Step 13)

test('check-site llms.txt: a valid file passes; missing parts fail', async () => {
  const { checkLlmsTxt } = await load();
  const urls = [`${SITE}/`, `${SITE}/get-started/`];
  const valid = `# Artisyn — Implementation Harness\n\n> Structured AI engineering lifecycles.\n\n## Pages\n\n- [Home](${urls[0]}): Landing page\n- [Get started](${urls[1]}): Install the harness\n`;
  assert.deepEqual(checkLlmsTxt(valid, urls), []);
  assert.notDeepEqual(checkLlmsTxt(valid.replace('# Artisyn', 'Artisyn'), urls), [], 'no H1');
  assert.notDeepEqual(checkLlmsTxt('# Short\n', urls), [], 'too short, no links');
  assert.notDeepEqual(
    checkLlmsTxt(valid.replace(/- \[Get started\].*\n/, ''), urls),
    [],
    'route missing'
  );
  assert.notDeepEqual(
    checkLlmsTxt(`${valid}- [Comic](${SITE}/comic/): x\n`, urls),
    [],
    'comic present'
  );
});

// Security (Step 16)

test('check-site security: a correctly signed page passes', async () => {
  const { checkSecurity } = await load();
  assert.deepEqual(checkSecurity(signed(), SITE), []);
});

test('check-site security: the policy is exactly the one post-export builds', async () => {
  const { checkSecurity } = await load();
  const base = policy([hash(SCRIPT)]);
  const drifted = {
    'wider connect-src': base.replace(`connect-src ${SITE}/`, `connect-src ${SITE}/ https:`),
    'no default-src': base.replace("default-src 'none'; ", ''),
    'data: images': base.replace(`img-src ${SITE}/`, `img-src ${SITE}/ data:`),
    'extra directive': `${base}; frame-src https://evil.example`,
  };
  for (const [name, csp] of Object.entries(drifted))
    assert.ok(
      checkSecurity(signed({ csp }), SITE).some((e) => e.includes('policy')),
      name
    );
});

test('check-site security: uncovered hash, duplicate or misplaced CSP, external URL fail', async () => {
  const { checkSecurity } = await load();
  const uncovered = checkSecurity(signed({ csp: policy([hash('other')]) }), SITE);
  assert.ok(
    uncovered.some((e) => e.includes(SCRIPT.slice(0, 80))),
    'names the script'
  );
  assert.notDeepEqual(
    checkSecurity(
      signed({ head: `<meta http-equiv="Content-Security-Policy" content="${policy([])}">` }),
      SITE
    ),
    []
  );
  const misplaced = signed().replace(
    '<meta charset="utf-8">',
    '<meta charset="utf-8"><script>x</script>'
  );
  assert.notDeepEqual(checkSecurity(misplaced, SITE), []);
  assert.notDeepEqual(
    checkSecurity(signed({ body: '<img src="https://evil.example/x.png" alt="">' }), SITE),
    []
  );
  assert.notDeepEqual(
    checkSecurity(
      signed({ head: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2">' }),
      SITE
    ),
    []
  );
});

// GH-64: the analytics policy (AC-7, AC-12)

const GTM = 'https://www.googletagmanager.com';
const GA = 'https://*.google-analytics.com';
const analyticsPolicy = (hashes) =>
  `default-src 'none'; script-src ${hashes.join(' ')} ${SITE}/ ${GTM}; style-src ${SITE}/ 'unsafe-inline'; img-src ${SITE}/ ${GTM} ${GA}; font-src ${SITE}/; connect-src ${SITE}/ https://dataart.github.io/robots.txt https://dataart.github.io/llms.txt ${GTM} ${GA} https://*.google.com; manifest-src ${SITE}/; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests`;

test('check-site security analytics: the policy must match the build analytics flag', async () => {
  const { checkSecurity } = await load();
  const withHosts = signed({ csp: analyticsPolicy([hash(SCRIPT)]) });
  assert.deepEqual(checkSecurity(withHosts, SITE, { analytics: true }), []);
  assert.ok(
    checkSecurity(withHosts, SITE, { analytics: false }).some((e) => e.includes('policy')),
    'hosts present on a build without the ID'
  );
  assert.ok(
    checkSecurity(withHosts, SITE).some((e) => e.includes('policy')),
    'analytics defaults to false'
  );
  assert.deepEqual(checkSecurity(signed(), SITE, { analytics: false }), []);
  assert.ok(
    checkSecurity(signed(), SITE, { analytics: true }).some((e) => e.includes('policy')),
    'hosts missing on a build with the ID'
  );
});

test('check-site security analytics: a policy wider than the approved hosts fails', async () => {
  const { checkSecurity } = await load();
  const base = analyticsPolicy([hash(SCRIPT)]);
  const widened = {
    'googleapis in connect-src': base.replace(
      'https://*.google.com',
      'https://*.google.com https://*.googleapis.com'
    ),
    "'unsafe-eval' in script-src": base.replace(
      `${SITE}/ ${GTM};`,
      `${SITE}/ ${GTM} 'unsafe-eval';`
    ),
    'GTM Preview in script-src': base.replace(
      `${SITE}/ ${GTM};`,
      `${SITE}/ ${GTM} https://tagmanager.google.com;`
    ),
    'frame-src for the GTM iframe': `${base}; frame-src ${GTM}`,
  };
  for (const [name, csp] of Object.entries(widened)) {
    assert.notEqual(csp, base, `${name}: the replacement must change the policy`);
    assert.ok(
      checkSecurity(signed({ csp }), SITE, { analytics: true }).some((e) => e.includes('policy')),
      name
    );
  }
});

test('check-site security analytics: no Google Tag Manager URL may appear in the page HTML', async () => {
  const { checkSecurity } = await load();
  const csp = analyticsPolicy([hash(SCRIPT)]);
  const pages = {
    'gtm.js script': signed({ csp, head: `<script async src="${GTM}/gtm.js?id=GTM-X"></script>` }),
    iframe: signed({ csp, body: `<iframe src="${GTM}/ns.html?id=GTM-X" title="gtm"></iframe>` }),
    'noscript iframe': signed({
      csp,
      body: `<noscript><iframe src="${GTM}/ns.html?id=GTM-X" height="0" width="0"></iframe></noscript>`,
    }),
    'tracking pixel': signed({ csp, body: `<img src="${GTM}/a?id=GTM-X" alt="">` }),
  };
  for (const [name, html] of Object.entries(pages))
    assert.ok(
      checkSecurity(html, SITE, { analytics: true }).some((e) => e.includes('URL outside')),
      name
    );
});

test('check-site security: the root JSON-LD block must parse', async () => {
  const { checkJsonLd } = await load();
  assert.deepEqual(
    checkJsonLd(
      signed({
        head: '<script type="application/ld+json">{"@context":"https://schema.org"}</script>',
      })
    ),
    []
  );
  assert.notDeepEqual(
    checkJsonLd(signed({ head: '<script type="application/ld+json">{oops</script>' })),
    []
  );
  assert.notDeepEqual(checkJsonLd(signed()), [], 'missing block');
});

// Agent index (Step 18)

test('check-site agent index: complete index passes; gaps fail', async () => {
  const { checkAgentIndex } = await load();
  const entry = (path) => ({
    path,
    url: `${SITE}${path}`,
    title: 'T',
    description: 'D',
    headings: ['T'],
    text: 'Some text',
  });
  const index = { source: 'site', entries: [entry('/'), entry('/get-started/')] };
  const indexable = ['/', '/get-started/'];
  assert.deepEqual(checkAgentIndex(index, indexable, 1_000_000), []);
  assert.notDeepEqual(
    checkAgentIndex({ ...index, entries: [entry('/')] }, indexable, 1_000_000),
    [],
    'route missing'
  );
  assert.notDeepEqual(
    checkAgentIndex(
      { ...index, entries: [...index.entries, entry('/comic/')] },
      indexable,
      1_000_000
    ),
    [],
    'comic'
  );
  assert.notDeepEqual(
    checkAgentIndex(
      { ...index, entries: [{ ...entry('/'), text: '' }, entry('/get-started/')] },
      indexable,
      1_000_000
    ),
    [],
    'empty text'
  );
  assert.notDeepEqual(checkAgentIndex(index, indexable, 10), [], 'too large');
});

// Origin trial (Step 21)

test('check-site origin trial: tag present exactly when the token is set', async () => {
  const { checkOriginTrial } = await load();
  const tagged = signed({ head: '<meta http-equiv="origin-trial" content="tok">' });
  assert.deepEqual(checkOriginTrial(tagged, 'tok'), []);
  assert.deepEqual(checkOriginTrial(signed(), undefined), []);
  assert.notDeepEqual(checkOriginTrial(signed(), 'tok'), []);
  assert.notDeepEqual(checkOriginTrial(tagged, undefined), []);
});

// Search Console verification (Step 14; every page, including 404)

test('check-site verification: meta present exactly when the token is set', async () => {
  const { checkVerification } = await load();
  const tagged = signed({ head: '<meta name="google-site-verification" content="tok">' });
  assert.deepEqual(checkVerification(tagged, 'tok'), []);
  assert.deepEqual(checkVerification(signed(), undefined), []);
  assert.notDeepEqual(checkVerification(signed(), 'tok'), []);
  assert.notDeepEqual(checkVerification(tagged, undefined), []);
  assert.notDeepEqual(checkVerification(tagged, 'other'), []);
});

// Per-page structured data (Step 30, addendum 02)

const ROUTES = [
  { path: '/', index: true },
  { path: '/cookbook/team-adoption-path/', index: true },
  { path: '/cookbook/team-adoption-path/context/', index: true },
];
const ld = (value) => `<script type="application/ld+json">${JSON.stringify(value)}</script>`;
const crumb = (paths) => ({
  '@type': 'BreadcrumbList',
  itemListElement: paths.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: p,
    item: `${SITE}${p}`,
  })),
});
const topicLd = (
  paths = ['/', '/cookbook/team-adoption-path/', '/cookbook/team-adoption-path/context/']
) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebPage', url: `${SITE}/cookbook/team-adoption-path/context/` },
    crumb(paths),
  ],
});

test('check-site structured data: a valid topic page passes; gaps fail', async () => {
  const { checkStructuredData } = await load();
  const entry = ROUTES[2];
  const ok = signed({ head: ld(topicLd()) });
  assert.deepEqual(checkStructuredData(ok, entry, ROUTES, SITE), []);
  assert.notDeepEqual(checkStructuredData(signed(), entry, ROUTES, SITE), [], 'no block');
  assert.notDeepEqual(
    checkStructuredData(signed({ head: ld(topicLd()) + ld(topicLd()) }), entry, ROUTES, SITE),
    [],
    'two blocks'
  );
  assert.notDeepEqual(
    checkStructuredData(
      signed({ head: ld(topicLd(['/', '/elsewhere/', '/cookbook/team-adoption-path/context/'])) }),
      entry,
      ROUTES,
      SITE
    ),
    [],
    'breadcrumb item not in the registry'
  );
  assert.notDeepEqual(
    checkStructuredData(
      signed({ head: ld({ '@context': 'https://schema.org', '@type': 'WebPage' }) }),
      entry,
      ROUTES,
      SITE
    ),
    [],
    'missing BreadcrumbList on a topic page'
  );
});

test('check-site expectedTrail: registry routes above the page, Home › page in Concepts, else none', async () => {
  const { expectedTrail } = await load();
  assert.deepEqual(expectedTrail('/cookbook/team-adoption-path/context/', ROUTES), [
    '/',
    '/cookbook/team-adoption-path/',
    '/cookbook/team-adoption-path/context/',
  ]);
  assert.deepEqual(expectedTrail('/concepts/adlc/', ROUTES), ['/', '/concepts/adlc/']);
  assert.deepEqual(expectedTrail('/concepts/', ROUTES), []);
  assert.deepEqual(expectedTrail('/get-started/', ROUTES), []);
  assert.deepEqual(expectedTrail('/', ROUTES), []);
});

test('check-site structured data: a concept page needs Home › page; a longer or missing trail fails', async () => {
  const { checkStructuredData } = await load();
  const concept = { path: '/concepts/harness-engineering/', index: true };
  const routes = [...ROUTES, concept];
  const page = (graph) =>
    signed({ head: ld({ '@context': 'https://schema.org', '@graph': graph }) });
  const webPage = { '@type': 'WebPage', url: `${SITE}${concept.path}` };
  assert.deepEqual(
    checkStructuredData(page([webPage, crumb(['/', concept.path])]), concept, routes, SITE),
    []
  );
  assert.notDeepEqual(
    checkStructuredData(page([webPage]), concept, routes, SITE),
    [],
    'no BreadcrumbList'
  );
  assert.notDeepEqual(
    checkStructuredData(page([webPage, crumb([concept.path])]), concept, routes, SITE),
    [],
    'trail without Home'
  );
});

test('check-site structured data: a blog post needs a complete BlogPosting, not a WebPage', async () => {
  const { checkStructuredData } = await load();
  const post = {
    path: '/blog/a-post/',
    index: true,
    post: { datePublished: '2026-12-28', author: 'A', isBasedOn: 'https://medium.com/x' },
  };
  const routes = [...ROUTES, { path: '/blog/', index: true }, post];
  const posting = {
    '@type': 'BlogPosting',
    headline: 'A post',
    datePublished: '2026-12-28',
    author: { '@type': 'Person', name: 'A' },
    image: `${SITE}/images/blog/a.png`,
    url: `${SITE}/blog/a-post/`,
    isBasedOn: 'https://medium.com/x',
  };
  const page = (node) =>
    signed({
      head: ld({
        '@context': 'https://schema.org',
        '@graph': [node, crumb(['/', '/blog/', '/blog/a-post/'])],
      }),
    });
  assert.deepEqual(checkStructuredData(page(posting), post, routes, SITE), []);
  assert.notDeepEqual(
    checkStructuredData(page({ ...posting, isBasedOn: undefined }), post, routes, SITE),
    [],
    'no isBasedOn'
  );
  assert.notDeepEqual(
    checkStructuredData(page({ '@type': 'WebPage', url: posting.url }), post, routes, SITE),
    [],
    'a WebPage instead of a BlogPosting'
  );
});
