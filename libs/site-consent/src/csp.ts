/**
 * The Google hosts the page policy must allow once consent loads Tag Manager: Google's
 * "Google Analytics without any Ads features" list (developer-approved, GH-64). Web Explorer's
 * post-export step and Web Docs' `docsCsp` both append these, so the two policies cannot drift.
 * Dependency-free: plain Node imports this file at build time.
 */
export const GTM_CSP_SOURCES: Readonly<
  Record<'script-src' | 'img-src' | 'connect-src', readonly string[]>
> = {
  'script-src': ['https://www.googletagmanager.com'],
  'img-src': ['https://www.googletagmanager.com', 'https://*.google-analytics.com'],
  'connect-src': [
    'https://www.googletagmanager.com',
    'https://*.google-analytics.com',
    'https://*.google.com',
  ],
};
