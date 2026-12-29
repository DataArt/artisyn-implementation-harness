'use client';

import { useEffect } from 'react';
import { gtmId } from '../env';
import { ROUTE_PATHS } from '../paths';
import { asset, basePath } from '../site';

/**
 * Starts the consent banner and the consent-gated Tag Manager loader after hydration, only
 * when the build has a container ID; renders nothing. The library is a dynamic import, so it
 * is its own chunk and no page's first load carries it.
 */
export default function ConsentManager() {
  useEffect(() => {
    if (!gtmId) return;
    // A failed chunk load fails closed (no banner, nothing loads); Cookie settings then falls
    // back to the privacy page.
    void import('@artisyn-harness/site-consent')
      .then(({ initConsent }) =>
        initConsent({ gtmId, privacyUrl: asset(ROUTE_PATHS.privacy), cookiePath: `${basePath}/` })
      )
      .catch(() => undefined);
  }, []);
  return null;
}
