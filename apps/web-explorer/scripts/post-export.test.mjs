import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const load = () => import('./post-export.mjs');

const SITE = 'https://dataart.github.io/artisyn-implementation-harness';
const LOCAL = 'http://localhost:4173/artisyn-implementation-harness';
const sha = (text) =>
  `'sha256-${crypto.createHash('sha256').update(text, 'utf8').digest('base64')}'`;

const PAGE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Page</title>
<script>self.__boot=1</script>
<script type="application/json">{"data":true}</script>
<script src="/artisyn-implementation-harness/_next/static/chunks/main.js" async=""></script>
</head><body><header><nav>Nav</nav></header><main><h1>Title</h1><p>Body text.</p><svg><text>chart</text></svg>
<h2>Second</h2><script>self.__rsc=2</script></main><footer>Foot</footer></body></html>`;

const ROOT = {
  jsonLd: {
    '@context': 'https://schema.org',
    name: 'A <b> site',
    description: 'Uses </script> safely',
  },
};

const cspMetas = (html) => html.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/g) ?? [];
const policyOf = (html) => cspMetas(html)[0].match(/content="([^"]*)"/)[1];

test('post-export: one CSP meta right after meta charset, with the D11 directives', async () => {
  const { signPage } = await load();
  const out = signPage(PAGE, { site: SITE, upgradeInsecure: true });
  assert.equal(cspMetas(out).length, 1);
  assert.match(out, /<meta charset="utf-8"><meta http-equiv="Content-Security-Policy"/);
  const policy = policyOf(out);
  assert.match(policy, /^default-src 'none'; script-src /);
  assert.ok(policy.includes(`${SITE}/`));
  for (const d of [
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    `style-src ${SITE}/ 'unsafe-inline'`,
  ])
    assert.ok(policy.includes(d), d);
  assert.ok(policy.endsWith('upgrade-insecure-requests'));
});

test('post-export: hashes inline executable scripts, not JSON data blocks', async () => {
  const { signPage } = await load();
  const policy = policyOf(signPage(PAGE, { site: SITE, upgradeInsecure: true }));
  assert.ok(policy.includes(sha('self.__boot=1')));
  assert.ok(policy.includes(sha('self.__rsc=2')));
  assert.ok(!policy.includes(sha('{"data":true}')));
});

test('post-export: the landing JSON-LD goes before the first head script, escaped, with no redirect script', async () => {
  const { signPage } = await load();
  const out = signPage(PAGE, { site: SITE, upgradeInsecure: true, jsonLd: ROOT.jsonLd });
  const ld = out.indexOf('<script type="application/ld+json">');
  const firstOriginal = out.indexOf('<script>self.__boot=1</script>');
  assert.ok(ld > 0 && firstOriginal > ld);
  // The legacy #/ hash redirect is retired (DEV-20261229-JM01): no script is injected for it.
  assert.ok(!out.includes('legacy-hash-redirect'));
  assert.equal(out.match(/<script src=/g).length, 1);
  const ldText = out
    .slice(ld)
    .match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  assert.ok(!ldText.includes('<'));
  assert.ok(ldText.includes('\\u003c'));
  assert.deepEqual(JSON.parse(ldText), ROOT.jsonLd);
});

test('post-export: fails on an existing CSP meta or a missing charset', async () => {
  const { signPage } = await load();
  const signed = signPage(PAGE, { site: SITE, upgradeInsecure: true });
  assert.throws(
    () => signPage(signed, { site: SITE, upgradeInsecure: true }),
    /Content-Security-Policy/
  );
  assert.throws(
    () => signPage(PAGE.replace('<meta charset="utf-8">', ''), { site: SITE }),
    /charset/
  );
});

test('post-export: --resign replaces the earlier injections and drops upgrade-insecure-requests on http', async () => {
  const { signPage } = await load();
  const prod = signPage(PAGE, {
    site: SITE,
    upgradeInsecure: true,
    jsonLd: ROOT.jsonLd,
    originTrialToken: 'tok',
  });
  const local = signPage(prod, {
    site: LOCAL,
    upgradeInsecure: false,
    jsonLd: ROOT.jsonLd,
    resign: true,
  });
  assert.equal(cspMetas(local).length, 1);
  assert.equal(local.match(/application\/ld\+json/g).length, 1);
  assert.equal(local.match(/<script src=/g).length, 1);
  const policy = policyOf(local);
  assert.ok(policy.includes(`${LOCAL}/`));
  assert.ok(!policy.includes(SITE));
  assert.ok(!policy.includes('upgrade-insecure-requests'));
});

test('post-export: origin-trial meta right after the CSP meta only when a token is given', async () => {
  const { signPage } = await load();
  const withToken = signPage(PAGE, {
    site: SITE,
    upgradeInsecure: true,
    originTrialToken: 'tok',
  });
  assert.match(
    withToken,
    /<meta http-equiv="Content-Security-Policy"[^>]*><meta http-equiv="origin-trial" content="tok">/
  );
  assert.ok(!signPage(PAGE, { site: SITE, upgradeInsecure: true }).includes('origin-trial'));
});

test('post-export: extracts headings and main text without chrome, scripts or svg', async () => {
  const { extractPageContent } = await load();
  const { headings, text } = extractPageContent(PAGE);
  assert.deepEqual(headings, ['Title', 'Second']);
  assert.equal(text, 'Title Body text. Second');
});

// Per-page structured data (Step 30, addendum 02)

const REGISTRY = [
  {
    path: '/',
    title: 'Artisyn — Implementation Harness',
    description: 'Home.',
    index: true,
    sources: [],
  },
  {
    path: '/cookbook/team-adoption-path/',
    title: 'Team Adoption Path',
    description: 'Hub.',
    index: true,
    sources: [],
  },
  {
    path: '/cookbook/team-adoption-path/context/',
    title: 'Context',
    description: 'Context page.',
    index: true,
    sources: [],
  },
  {
    path: '/get-started/',
    title: 'Get started',
    description: 'Install.',
    index: true,
    sources: [],
  },
  { path: '/comic/', title: 'Comic', description: 'Comic.', index: false, sources: [] },
];
const ctx = {
  siteUrl: SITE,
  routes: REGISTRY,
  repoUrl: 'https://github.com/DataArt/artisyn-implementation-harness',
};
const typesOf = (ld) => (ld['@graph'] ?? [ld]).map((n) => n['@type']).sort();

test('post-export structured data: topic pages get WebPage + a 3-item BreadcrumbList ending at the page', async () => {
  const { pageJsonLd } = await load();
  const ld = pageJsonLd(REGISTRY[2], ctx);
  assert.deepEqual(typesOf(ld), ['BreadcrumbList', 'WebPage']);
  const crumbs = ld['@graph'].find((n) => n['@type'] === 'BreadcrumbList').itemListElement;
  assert.deepEqual(
    crumbs.map((c) => c.item),
    [
      `${SITE}/`,
      `${SITE}/cookbook/team-adoption-path/`,
      `${SITE}/cookbook/team-adoption-path/context/`,
    ]
  );
  assert.deepEqual(
    crumbs.map((c) => c.position),
    [1, 2, 3]
  );
});

test('post-export structured data: pages with no route above them get WebPage, landing its graph, noindex none', async () => {
  const { pageJsonLd } = await load();
  assert.deepEqual(typesOf(pageJsonLd(REGISTRY[1], ctx)), ['WebPage']);
  assert.deepEqual(typesOf(pageJsonLd(REGISTRY[3], ctx)), ['WebPage']);
  assert.deepEqual(typesOf(pageJsonLd(REGISTRY[0], ctx)), ['SoftwareSourceCode', 'WebSite']);
  assert.equal(pageJsonLd(REGISTRY[4], ctx), undefined);
});

// DEV-20261229-JM01: a blog post's registry entry carries `post`, and gets BlogPosting, not WebPage.

const MEDIUM =
  'https://medium.com/@antonio.merkulov/rethinking-the-unit-of-work-in-the-age-of-ai-2d3b393ca2ca';
const BLOG_HUB = {
  path: '/blog/',
  title: 'AI engineering blog',
  description: 'Posts.',
  index: true,
  sources: [],
};
const BLOG_POST = {
  path: '/blog/rethinking-the-unit-of-work-in-the-age-of-ai/',
  title: 'Rethinking the Unit of Work in the Age of AI',
  description: 'Summary of the article.',
  image: { path: '/images/blog/unit-of-work.png', width: 1400, height: 788, alt: 'Cover' },
  index: true,
  sources: [],
  post: {
    datePublished: '2026-12-28',
    author: 'Anton Merkulov',
    authorUrl: 'https://medium.com/@antonio.merkulov',
    isBasedOn: MEDIUM,
  },
};

test('post-export structured data: a blog post gets BlogPosting with its BreadcrumbList; the hub stays a WebPage', async () => {
  const { pageJsonLd } = await load();
  const blogCtx = { ...ctx, routes: [...REGISTRY, BLOG_HUB, BLOG_POST] };
  const ld = pageJsonLd(BLOG_POST, blogCtx);
  assert.deepEqual(typesOf(ld), ['BlogPosting', 'BreadcrumbList']);
  const posting = ld['@graph'].find((n) => n['@type'] === 'BlogPosting');
  assert.equal(posting.headline, BLOG_POST.title);
  assert.equal(posting.description, BLOG_POST.description);
  assert.equal(posting.datePublished, '2026-12-28');
  assert.equal(posting.dateModified, '2026-12-28');
  assert.deepEqual(posting.author, {
    '@type': 'Person',
    name: 'Anton Merkulov',
    url: 'https://medium.com/@antonio.merkulov',
  });
  // Without authorUrl the author is the name only.
  const noUrl = { ...BLOG_POST.post };
  delete noUrl.authorUrl;
  const plain = pageJsonLd({ ...BLOG_POST, post: noUrl }, blogCtx)['@graph'][0];
  assert.deepEqual(plain.author, { '@type': 'Person', name: 'Anton Merkulov' });
  assert.equal(posting.image, `${SITE}/images/blog/unit-of-work.png`);
  assert.equal(posting.url, `${SITE}${BLOG_POST.path}`);
  assert.equal(posting.isBasedOn, MEDIUM);
  const crumbs = ld['@graph'].find((n) => n['@type'] === 'BreadcrumbList').itemListElement;
  assert.deepEqual(
    crumbs.map((c) => c.item),
    [`${SITE}/`, `${SITE}/blog/`, `${SITE}${BLOG_POST.path}`]
  );
  assert.deepEqual(typesOf(pageJsonLd(BLOG_HUB, blogCtx)), ['WebPage']);
});

// RF-036: Lighthouse reads <origin>/robots.txt and <origin>/llms.txt under the page CSP.

test('post-export: connect-src also allows exactly the two origin-root files Lighthouse reads', async () => {
  const { signPage } = await load();
  const directive = (html) =>
    policyOf(html)
      .split('; ')
      .find((d) => d.startsWith('connect-src '));
  assert.equal(
    directive(signPage(PAGE, { site: SITE, upgradeInsecure: true })),
    `connect-src ${SITE}/ https://dataart.github.io/robots.txt https://dataart.github.io/llms.txt`
  );
  assert.equal(
    directive(signPage(PAGE, { site: LOCAL, upgradeInsecure: false })),
    `connect-src ${LOCAL}/ http://localhost:4173/robots.txt http://localhost:4173/llms.txt`
  );
});

// GH-64: the analytics hosts (Google's "without Ads features" list), only when the build has a GTM ID.

const GTM = 'https://www.googletagmanager.com';
const GA = 'https://*.google-analytics.com';
const GOOGLE = 'https://*.google.com';
const H = "'sha256-abc='";
const TODAY = `default-src 'none'; script-src ${H} ${SITE}/; style-src ${SITE}/ 'unsafe-inline'; img-src ${SITE}/; font-src ${SITE}/; connect-src ${SITE}/ https://dataart.github.io/robots.txt https://dataart.github.io/llms.txt; manifest-src ${SITE}/; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests`;
const WITH_ANALYTICS = `default-src 'none'; script-src ${H} ${SITE}/ ${GTM}; style-src ${SITE}/ 'unsafe-inline'; img-src ${SITE}/ ${GTM} ${GA}; font-src ${SITE}/; connect-src ${SITE}/ https://dataart.github.io/robots.txt https://dataart.github.io/llms.txt ${GTM} ${GA} ${GOOGLE}; manifest-src ${SITE}/; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests`;

test('post-export analytics: ANALYTICS_SOURCES lists exactly the approved hosts per directive', async () => {
  const { ANALYTICS_SOURCES } = await load();
  assert.deepEqual(ANALYTICS_SOURCES, {
    script: [GTM],
    img: [GTM, GA],
    connect: [GTM, GA, GOOGLE],
  });
});

test('post-export analytics: buildPolicy without analytics is byte-identical to today', async () => {
  const { buildPolicy } = await load();
  const args = { hashes: [H], site: SITE, upgradeInsecure: true };
  assert.equal(buildPolicy(args), TODAY);
  assert.equal(buildPolicy({ ...args, analytics: false }), TODAY);
});

test('post-export analytics: buildPolicy with analytics appends the hosts to script-src, img-src and connect-src only', async () => {
  const { buildPolicy } = await load();
  assert.equal(
    buildPolicy({ hashes: [H], site: SITE, upgradeInsecure: true, analytics: true }),
    WITH_ANALYTICS
  );
  const local = buildPolicy({ hashes: [], site: LOCAL, upgradeInsecure: false, analytics: true });
  assert.ok(local.includes(`script-src ${LOCAL}/ ${GTM};`), local);
  assert.ok(local.includes(`img-src ${LOCAL}/ ${GTM} ${GA};`), local);
  assert.ok(
    local.includes(
      `connect-src ${LOCAL}/ http://localhost:4173/robots.txt http://localhost:4173/llms.txt ${GTM} ${GA} ${GOOGLE};`
    ),
    local
  );
  assert.ok(!local.includes('upgrade-insecure-requests'));
  for (const absent of ["'unsafe-eval'", 'frame-src', 'tagmanager.google.com'])
    assert.ok(!local.includes(absent), absent);
});

test('post-export analytics: signPage passes analytics through to the policy', async () => {
  const { signPage, buildPolicy } = await load();
  const hashes = [sha('self.__boot=1'), sha('self.__rsc=2')];
  const on = policyOf(signPage(PAGE, { site: SITE, upgradeInsecure: true, analytics: true }));
  assert.equal(on, buildPolicy({ hashes, site: SITE, upgradeInsecure: true, analytics: true }));
  assert.ok(on.includes(GTM));
  const off = signPage(PAGE, { site: SITE, upgradeInsecure: true });
  assert.equal(policyOf(off), buildPolicy({ hashes, site: SITE, upgradeInsecure: true }));
  assert.ok(!off.includes('googletagmanager.com'));
  assert.equal(signPage(PAGE, { site: SITE, upgradeInsecure: true, analytics: false }), off);
});

test('post-export analytics: --resign keeps the analytics hosts when asked', async () => {
  const { signPage } = await load();
  const prod = signPage(PAGE, { site: SITE, upgradeInsecure: true, analytics: true });
  const local = signPage(prod, {
    site: LOCAL,
    upgradeInsecure: false,
    resign: true,
    analytics: true,
  });
  assert.equal(cspMetas(local).length, 1);
  assert.ok(policyOf(local).includes(`script-src ${sha('self.__boot=1')}`));
  assert.ok(policyOf(local).includes(`${LOCAL}/ ${GTM}`));
});

test('post-export registryAncestors: only route paths above the page, nearest last', async () => {
  const { registryAncestors } = await load();
  const byPath = new Map(REGISTRY.map((r) => [r.path, r]));
  assert.deepEqual(registryAncestors('/cookbook/team-adoption-path/context/', byPath), [
    '/cookbook/team-adoption-path/',
  ]);
  assert.deepEqual(registryAncestors('/cookbook/team-adoption-path/', byPath), []);
  assert.deepEqual(registryAncestors('/cookbook/case/migration/', byPath), []);
  assert.deepEqual(registryAncestors('/', byPath), []);
});

// RF-025: a section with no hub page (Concepts) still gives its pages Home › page.

const CONCEPT = {
  path: '/concepts/harness-engineering/',
  title: 'Harness engineering',
  description: 'Concept.',
  index: true,
  sources: [],
};

test('post-export breadcrumbTrail: registry ancestors, Home › page in a hubless section, else none', async () => {
  const { breadcrumbTrail } = await load();
  const byPath = new Map([...REGISTRY, CONCEPT].map((r) => [r.path, r]));
  assert.deepEqual(breadcrumbTrail('/cookbook/team-adoption-path/context/', byPath), [
    '/',
    '/cookbook/team-adoption-path/',
    '/cookbook/team-adoption-path/context/',
  ]);
  assert.deepEqual(breadcrumbTrail(CONCEPT.path, byPath), ['/', CONCEPT.path]);
  assert.deepEqual(breadcrumbTrail('/get-started/', byPath), []);
  assert.deepEqual(breadcrumbTrail('/concepts/', byPath), []);
});

test('post-export structured data: a concept page gets WebPage + a 2-item BreadcrumbList, Home › page', async () => {
  const { pageJsonLd } = await load();
  const ld = pageJsonLd(CONCEPT, { ...ctx, routes: [...REGISTRY, CONCEPT] });
  assert.deepEqual(typesOf(ld), ['BreadcrumbList', 'WebPage']);
  const crumbs = ld['@graph'].find((n) => n['@type'] === 'BreadcrumbList').itemListElement;
  assert.deepEqual(
    crumbs.map((c) => [c.position, c.name, c.item]),
    [
      [1, 'Home', `${SITE}/`],
      [2, CONCEPT.title, `${SITE}${CONCEPT.path}`],
    ]
  );
});
