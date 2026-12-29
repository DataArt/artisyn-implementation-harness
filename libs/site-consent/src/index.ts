import { STORAGE_KEY, readChoice, writeChoice, type Choice, type StorageLike } from './storage.ts';
import { hasGiscusParam, loadGtm } from './loader.ts';
import { clearGaCookies } from './cookies.ts';
import { renderBanner, type Banner } from './banner.ts';

export type { Choice } from './storage.ts';
export { STORAGE_KEY, MAX_AGE_MS } from './storage.ts';
export { GTM_CSP_SOURCES } from './csp.ts';

/** What the apps and the privacy page call; also set on `window.artisynConsent`. */
export type ConsentApi = { open(): void; withdraw(): void; choice(): Choice | null };

export type ConsentDeps = {
  storage: StorageLike | null;
  now(): number;
  search(): string;
  load(): void;
  clearCookies(): void;
  reload(): void;
  banner: Banner;
};

/**
 * The consent rules, free of the DOM: nothing loads without a stored grant, a giscus token
 * in the URL blocks loading, and Decline always clears GA cookies left by an earlier grant.
 * Declining after a load in this page view withdraws: the page reloads, so no GTM code
 * keeps running.
 */
export function createConsent(deps: ConsentDeps) {
  let loaded = false;
  const choice = () => readChoice(deps.storage, deps.now());
  const maybeLoad = () => {
    if (loaded || hasGiscusParam(deps.search())) return;
    deps.load();
    loaded = true;
  };
  const withdraw = () => {
    writeChoice(deps.storage, 'denied', deps.now());
    deps.clearCookies();
    deps.banner.hide();
    deps.reload();
  };
  return {
    start() {
      const current = choice();
      if (current === 'granted') maybeLoad();
      else if (current === null) deps.banner.show();
    },
    accept() {
      // Fail closed: a choice that cannot be stored is not acted on.
      if (!writeChoice(deps.storage, 'granted', deps.now())) return deps.banner.show();
      deps.banner.hide();
      maybeLoad();
    },
    decline() {
      if (loaded) return withdraw();
      writeChoice(deps.storage, 'denied', deps.now());
      // An earlier grant (an expired one, or one on a page view that did not load) may
      // have left cookies; clearing is idempotent.
      deps.clearCookies();
      deps.banner.hide();
    },
    open() {
      deps.banner.show();
      deps.banner.focus?.();
    },
    /** Another tab withdrew: reload if GTM runs here, so it stops. */
    onExternalChange() {
      if (loaded && choice() !== 'granted') deps.reload();
    },
    withdraw,
    choice,
  };
}

declare global {
  interface Window {
    artisynConsent?: ConsentApi;
    dataLayer?: unknown[];
  }
}

/**
 * Starts consent on this page once. `cookiePath` is the site's base path with a trailing
 * slash, where the GA4 tag keeps its cookies.
 */
export function initConsent({
  gtmId,
  privacyUrl,
  cookiePath,
}: {
  gtmId: string;
  privacyUrl: string;
  cookiePath: string;
}): ConsentApi | undefined {
  if (typeof window === 'undefined' || !gtmId) return undefined;
  if (window.artisynConsent) return window.artisynConsent;

  // Reading `localStorage` itself throws where site data is blocked.
  const storage = ((): StorageLike | null => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  })();

  // The banner's handlers run on click, after `consent` below exists.
  const banner = renderBanner(document, {
    privacyUrl,
    onAccept: () => consent.accept(),
    onDecline: () => consent.decline(),
  });
  const consent = createConsent({
    storage,
    now: () => Date.now(),
    search: () => window.location.search,
    load: () => loadGtm({ gtmId, win: window, doc: document, now: () => Date.now() }),
    clearCookies: () => clearGaCookies(document, cookiePath, window.location.hostname),
    reload: () => window.location.reload(),
    banner,
  });

  const api: ConsentApi = {
    open: consent.open,
    withdraw: consent.withdraw,
    choice: consent.choice,
  };
  window.artisynConsent = api;
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) consent.onExternalChange();
  });
  consent.start();
  return api;
}
