// The Web Docs Content-Security-Policy, the one place its string lives. The
// CSP meta in config.ts reads it; analytics.test.ts pins it (GH-64 AC-8).

// Today's policy, one directive per entry, in the order the meta emits them.
const BASE_DIRECTIVES: [string, string[]][] = [
  ['default-src', ["'self'"]],
  ['script-src', ["'self'", "'unsafe-inline'", 'https://giscus.app']],
  ['style-src', ["'self'", "'unsafe-inline'", 'https://giscus.app']],
  ['img-src', ["'self'", 'data:', 'https://giscus.app', 'https://avatars.githubusercontent.com']],
  ['font-src', ["'self'", 'data:']],
  ['connect-src', ["'self'", 'https://giscus.app']],
  ['frame-src', ['https://giscus.app']],
  ['object-src', ["'none'"]],
  ['base-uri', ["'self'"]],
];

// The Google hosts Tag Manager and GA4 need without Ads features, the same
// list Web Explorer's buildPolicy appends (verified in GH-64 Step 3). They go
// after each directive's existing sources; no other directive changes.
const GTM_SOURCES: Record<string, string[]> = {
  'script-src': ['https://www.googletagmanager.com'],
  'img-src': ['https://www.googletagmanager.com', 'https://*.google-analytics.com'],
  'connect-src': [
    'https://www.googletagmanager.com',
    'https://*.google-analytics.com',
    'https://*.google.com',
  ],
};

/** The whole policy string; the Google hosts are added only when a container ID is set. */
export function docsCsp(gtmId?: string): string {
  return BASE_DIRECTIVES.map(([name, sources]) =>
    [name, ...sources, ...(gtmId ? (GTM_SOURCES[name] ?? []) : [])].join(' ')
  ).join('; ');
}
