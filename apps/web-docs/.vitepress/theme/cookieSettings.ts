// Brings in the library's `declare global` for `window.artisynConsent`; erased at build.
// A .ts module, not SiteFooter.vue's script, so `web-docs:typecheck` covers it.
import type {} from '@artisyn-harness/site-consent';

/** True when the build has a container ID (GH-64): the footer links render only then. */
export const consentEnabled = Boolean(__GTM_ID__);

/** The shared /privacy/ page, a Web Explorer route outside the VitePress app. */
export const privacyUrl = __PRIVACY_URL__;

/**
 * Reopens the consent banner. Before the library has loaded, or if it failed to, it opens
 * the privacy page instead.
 */
export function openCookieSettings(): void {
  if (window.artisynConsent) window.artisynConsent.open();
  else window.location.assign(privacyUrl);
}
