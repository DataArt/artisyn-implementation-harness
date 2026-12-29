'use client';

// Brings in the library's `declare global` for `window.artisynConsent`; erased at build.
import type {} from '@artisyn-harness/site-consent';
import { ROUTE_PATHS } from '../paths';
import { asset } from '../site';

/**
 * Reopens the consent banner; the footer renders it only when the build has a container ID.
 * Before the library has loaded, or if it failed to, it opens the privacy page instead.
 */
export default function CookieSettingsButton() {
  const open = () => {
    if (window.artisynConsent) window.artisynConsent.open();
    else window.location.assign(asset(ROUTE_PATHS.privacy));
  };
  return (
    <button type="button" onClick={open}>
      Cookie settings
    </button>
  );
}
