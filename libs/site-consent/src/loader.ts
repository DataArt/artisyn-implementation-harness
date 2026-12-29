export const GTM_ORIGIN = 'https://www.googletagmanager.com';

/**
 * Pushed before the container loads. GTM then runs only Google's own tags: Custom HTML,
 * Custom JavaScript variables, custom pixels and (implicitly, with any blocklist) sandboxed
 * Custom Templates are refused. Web Docs keeps 'unsafe-inline' in its CSP, so this, not the
 * policy, is what stops a container edit from running arbitrary script there.
 */
export const TAG_RESTRICTION = {
  'gtm.allowlist': ['google'],
  'gtm.blocklist': [
    'customScripts',
    'customPixels',
    'nonGooglePixels',
    'nonGoogleScripts',
    'nonGoogleIframes',
  ],
};

/** Analytics only; every Ads signal is denied. */
export const CONSENT_DEFAULTS = {
  analytics_storage: 'granted',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
};

export type LoaderWindow = { dataLayer?: unknown[] };
export type LoaderDocument = Pick<Document, 'createElement' | 'head'>;

export const gtmScriptUrl = (gtmId: string) =>
  `${GTM_ORIGIN}/gtm.js?id=${encodeURIComponent(gtmId)}`;

/**
 * After giscus sign-in the URL briefly carries `?giscus=<session token>`. A page view sent
 * then would put the token into Google Analytics (NFR-10), so no load happens on it.
 */
export const hasGiscusParam = (search: string) => new URLSearchParams(search).has('giscus');

/**
 * Pushes the restriction, the consent defaults and gtm.start, then requests gtm.js. No inline
 * script is involved, so the page policy needs only the googletagmanager.com host.
 */
export function loadGtm({
  gtmId,
  win,
  doc,
  now,
}: {
  gtmId: string;
  win: LoaderWindow;
  doc: LoaderDocument;
  now: () => number;
}): void {
  const layer = (win.dataLayer = win.dataLayer ?? []);
  layer.push(TAG_RESTRICTION);
  // gtag() pushes its `arguments` object, not an array; GTM reads consent commands that way.
  (function gtag(...args: unknown[]) {
    void args;
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  })('consent', 'default', CONSENT_DEFAULTS);
  layer.push({ 'gtm.start': now(), event: 'gtm.js' });

  const script = doc.createElement('script');
  script.async = true;
  script.src = gtmScriptUrl(gtmId);
  doc.head.appendChild(script);
}
