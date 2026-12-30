import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_AGE_MS, STORAGE_KEY, readChoice, writeChoice } from './storage.ts';
import {
  GTM_ORIGIN,
  TAG_RESTRICTION,
  gtmScriptUrl,
  hasGiscusParam,
  loadGtm,
  type LoaderDocument,
} from './loader.ts';
import { clearGaCookies, gaCookieNames } from './cookies.ts';
import { createConsent, type ConsentDeps } from './index.ts';
import { HEIGHT_PROPERTY, renderBanner } from './banner.ts';

const NOW = Date.UTC(2026, 11, 29);

/** A Storage stand-in; `fail` makes every call throw, as a blocked storage does. */
function fakeStorage(initial: Record<string, string> = {}, fail = false) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem(key: string) {
      if (fail) throw new Error('SecurityError');
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (fail) throw new Error('SecurityError');
      data.set(key, value);
    },
    removeItem(key: string) {
      data.delete(key);
    },
  };
}

const stored = (choice: string, at = NOW, v = 1) =>
  fakeStorage({ [STORAGE_KEY]: JSON.stringify({ v, choice, at }) });

// ---------- storage ----------

test('storage: a stored choice within 12 months is read back', () => {
  assert.equal(readChoice(stored('granted'), NOW), 'granted');
  assert.equal(readChoice(stored('denied', NOW - MAX_AGE_MS + 1000), NOW), 'denied');
});

test('storage: missing, expired, malformed, wrong version or unknown choice reads as no choice', () => {
  assert.equal(readChoice(fakeStorage(), NOW), null);
  assert.equal(readChoice(stored('granted', NOW - MAX_AGE_MS - 1), NOW), null);
  assert.equal(readChoice(fakeStorage({ [STORAGE_KEY]: '{not json' }), NOW), null);
  assert.equal(readChoice(stored('granted', NOW, 2), NOW), null);
  assert.equal(readChoice(stored('maybe'), NOW), null);
  assert.equal(readChoice(stored('granted', NOW + 1), NOW), null, 'a future date never expires');
});

test('storage: unavailable storage fails closed', () => {
  assert.equal(readChoice(null, NOW), null);
  assert.equal(readChoice(fakeStorage({}, true), NOW), null);
  assert.equal(writeChoice(fakeStorage({}, true), 'granted', NOW), false);
  assert.equal(writeChoice(null, 'granted', NOW), false);
});

test('storage: writeChoice stores the v1 record under the shared key', () => {
  const storage = fakeStorage();
  assert.equal(writeChoice(storage, 'denied', NOW), true);
  assert.deepEqual(JSON.parse(storage.data.get(STORAGE_KEY)!), { v: 1, choice: 'denied', at: NOW });
  assert.equal(STORAGE_KEY, 'artisyn-harness.analytics-consent');
  assert.equal(MAX_AGE_MS, 365 * 24 * 60 * 60 * 1000);
});

// ---------- loader ----------

/** Just enough of `document` for loadGtm: createElement and head.appendChild. */
function fakeDocument() {
  const appended: { tag: string; src?: string; async?: boolean }[] = [];
  return {
    appended,
    createElement(tag: string) {
      return { tag } as { tag: string; src?: string; async?: boolean };
    },
    head: {
      appendChild(el: { tag: string; src?: string; async?: boolean }) {
        appended.push(el);
        return el;
      },
    },
  };
}

test('loader: pushes the tag restriction, consent defaults and gtm.start before requesting gtm.js', () => {
  const win = {} as { dataLayer?: unknown[] };
  const doc = fakeDocument();
  loadGtm({ gtmId: 'GTM-TEST000', win, doc: doc as unknown as LoaderDocument, now: () => NOW });

  const layer = win.dataLayer!;
  assert.equal(layer.length, 3);
  assert.deepEqual(layer[0], {
    'gtm.blocklist': [
      'customScripts',
      'customPixels',
      'nonGooglePixels',
      'nonGoogleScripts',
      'nonGoogleIframes',
    ],
  });
  assert.deepEqual(Array.from(layer[1] as ArrayLike<unknown>), [
    'consent',
    'default',
    {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    },
  ]);
  assert.deepEqual(layer[2], { 'gtm.start': NOW, event: 'gtm.js' });

  assert.equal(doc.appended.length, 1);
  assert.equal(doc.appended[0].tag, 'script');
  assert.equal(doc.appended[0].async, true);
  assert.equal(doc.appended[0].src, 'https://www.googletagmanager.com/gtm.js?id=GTM-TEST000');
});

test('loader: keeps entries already in the dataLayer and encodes the ID', () => {
  const win = { dataLayer: [{ event: 'earlier' }] as unknown[] };
  loadGtm({
    gtmId: 'GTM-A&B',
    win,
    doc: fakeDocument() as unknown as LoaderDocument,
    now: () => NOW,
  });
  assert.deepEqual(win.dataLayer[0], { event: 'earlier' });
  assert.equal(win.dataLayer.length, 4);
  assert.equal(gtmScriptUrl('GTM-A&B'), `${GTM_ORIGIN}/gtm.js?id=GTM-A%26B`);
  // No allowlist: it refused the GA4 tag types of an upgraded Google tag container.
  assert.equal('gtm.allowlist' in TAG_RESTRICTION, false);
  assert.ok(TAG_RESTRICTION['gtm.blocklist'].includes('customScripts'));
});

test('loader: a giscus parameter in the query is detected', () => {
  assert.equal(hasGiscusParam('?giscus=abc'), true);
  assert.equal(hasGiscusParam('?a=1&giscus='), true);
  assert.equal(hasGiscusParam('?giscusx=1'), false);
  assert.equal(hasGiscusParam(''), false);
});

// ---------- cookies ----------

test('cookies: finds _ga and _ga_* names only', () => {
  assert.deepEqual(gaCookieNames('_ga=GA1.1.1; _ga_ABC=GS1; _gax=1; other=2; _gid=3'), [
    '_ga',
    '_ga_ABC',
  ]);
  assert.deepEqual(gaCookieNames(''), []);
});

test('cookies: deletes on the base path only, for the host and its parent domain', () => {
  const written: string[] = [];
  const doc = {
    get cookie() {
      return '_ga=GA1.1.1; _ga_ABC=GS1; keep=1';
    },
    set cookie(value: string) {
      written.push(value);
    },
  };
  clearGaCookies(doc, '/artisyn-implementation-harness/', 'dataart.github.io');
  assert.deepEqual(written, [
    '_ga=; Max-Age=0; Path=/artisyn-implementation-harness/',
    '_ga=; Max-Age=0; Path=/artisyn-implementation-harness/; Domain=.dataart.github.io',
    '_ga_ABC=; Max-Age=0; Path=/artisyn-implementation-harness/',
    '_ga_ABC=; Max-Age=0; Path=/artisyn-implementation-harness/; Domain=.dataart.github.io',
  ]);
  assert.ok(written.every((c) => !c.includes('Path=/;') && !c.endsWith('Path=/')));
});

test('cookies: no domain variant on a single-label host such as localhost', () => {
  const written: string[] = [];
  const doc = {
    cookie: '_ga=1',
  } as { cookie: string };
  Object.defineProperty(doc, 'cookie', {
    get: () => '_ga=1',
    set: (v: string) => written.push(v),
  });
  clearGaCookies(doc, '/base/', 'localhost');
  assert.deepEqual(written, ['_ga=; Max-Age=0; Path=/base/']);
});

// ---------- orchestration ----------

function harness(initial: Record<string, string> = {}, search = '') {
  const storage = fakeStorage(initial);
  const calls: string[] = [];
  let open = false;
  const deps: ConsentDeps = {
    storage,
    now: () => NOW,
    search: () => search,
    load: () => calls.push('load'),
    clearCookies: () => calls.push('clear'),
    reload: () => calls.push('reload'),
    banner: {
      show: () => {
        open = true;
        calls.push('show');
      },
      hide: () => {
        open = false;
      },
    },
  };
  return { deps, storage, calls, isOpen: () => open };
}

test('consent: no stored choice shows the banner and loads nothing', () => {
  const h = harness();
  createConsent(h.deps).start();
  assert.deepEqual(h.calls, ['show']);
});

test('consent: a stored grant loads without the banner; a stored denial does nothing', () => {
  const granted = harness({ [STORAGE_KEY]: JSON.stringify({ v: 1, choice: 'granted', at: NOW }) });
  createConsent(granted.deps).start();
  assert.deepEqual(granted.calls, ['load']);

  const denied = harness({ [STORAGE_KEY]: JSON.stringify({ v: 1, choice: 'denied', at: NOW }) });
  createConsent(denied.deps).start();
  assert.deepEqual(denied.calls, []);
});

test('consent: accept stores the grant, hides the banner and loads once', () => {
  const h = harness();
  const consent = createConsent(h.deps);
  consent.start();
  consent.accept();
  consent.accept();
  assert.equal(consent.choice(), 'granted');
  assert.equal(h.isOpen(), false);
  assert.deepEqual(h.calls, ['show', 'load']);
});

test('consent: decline before any load stores the denial, clears stray cookies and loads nothing', () => {
  const h = harness();
  const consent = createConsent(h.deps);
  consent.start();
  consent.decline();
  assert.equal(consent.choice(), 'denied');
  assert.deepEqual(h.calls, ['show', 'clear']);
});

test('consent: declining a stored grant on a page view that did not load still clears its cookies', () => {
  const h = harness(
    { [STORAGE_KEY]: JSON.stringify({ v: 1, choice: 'granted', at: NOW }) },
    '?giscus=token'
  );
  const consent = createConsent(h.deps);
  consent.start();
  consent.open();
  consent.decline();
  assert.equal(consent.choice(), 'denied');
  assert.deepEqual(h.calls, ['show', 'clear']);
});

test('consent: a withdrawal in another tab reloads a tab where GTM runs, and no other', () => {
  const running = harness({ [STORAGE_KEY]: JSON.stringify({ v: 1, choice: 'granted', at: NOW }) });
  const consent = createConsent(running.deps);
  consent.start();
  consent.onExternalChange();
  assert.deepEqual(running.calls, ['load'], 'still granted: nothing happens');
  running.storage.data.set(STORAGE_KEY, JSON.stringify({ v: 1, choice: 'denied', at: NOW }));
  consent.onExternalChange();
  assert.deepEqual(running.calls, ['load', 'reload']);

  const idle = harness();
  const other = createConsent(idle.deps);
  other.start();
  other.onExternalChange();
  assert.deepEqual(idle.calls, ['show']);
});

test('consent: withdraw, or decline after a load, stores the denial, clears cookies and reloads', () => {
  const h = harness();
  const consent = createConsent(h.deps);
  consent.start();
  consent.accept();
  consent.decline();
  assert.equal(consent.choice(), 'denied');
  assert.deepEqual(h.calls, ['show', 'load', 'clear', 'reload']);

  const w = harness({ [STORAGE_KEY]: JSON.stringify({ v: 1, choice: 'granted', at: NOW }) });
  const again = createConsent(w.deps);
  again.start();
  again.withdraw();
  assert.equal(again.choice(), 'denied');
  assert.deepEqual(w.calls, ['load', 'clear', 'reload']);
});

test('consent: a giscus parameter blocks loading even with a stored grant or a fresh accept', () => {
  const stored = harness(
    { [STORAGE_KEY]: JSON.stringify({ v: 1, choice: 'granted', at: NOW }) },
    '?giscus=token'
  );
  createConsent(stored.deps).start();
  assert.deepEqual(stored.calls, []);

  const fresh = harness({}, '?giscus=token');
  const consent = createConsent(fresh.deps);
  consent.start();
  consent.accept();
  assert.equal(consent.choice(), 'granted');
  assert.deepEqual(fresh.calls, ['show']);
});

test('consent: open shows the banner again', () => {
  const h = harness({ [STORAGE_KEY]: JSON.stringify({ v: 1, choice: 'denied', at: NOW }) });
  const consent = createConsent(h.deps);
  consent.start();
  consent.open();
  assert.equal(h.isOpen(), true);
});

test('consent: storage that cannot be written fails closed on accept', () => {
  const h = harness();
  h.deps.storage = fakeStorage({}, true);
  const consent = createConsent(h.deps);
  consent.start();
  consent.accept();
  assert.deepEqual(h.calls, ['show', 'show']);
  assert.equal(consent.choice(), null);
});

// ---------- banner ----------

/** An inline style with the custom-property calls `reserve()` uses. */
function fakeStyle() {
  const props = new Map<string, string>();
  return {
    props,
    scrollPaddingBottom: '',
    paddingBottom: '',
    setProperty(name: string, value: string) {
      props.set(name, value);
    },
    removeProperty(name: string) {
      props.delete(name);
      return '';
    },
  };
}

type FakeEl = {
  tag: string;
  id?: string;
  hidden: boolean;
  isConnected: boolean;
  offsetHeight: number;
  children: unknown[];
  style: ReturnType<typeof fakeStyle>;
  append(...nodes: unknown[]): void;
  appendChild(node: unknown): unknown;
  setAttribute(): void;
  addEventListener(): void;
  contains(): boolean;
};

/** Just enough of `document` for renderBanner, with no window (no observer, no listeners). */
function fakeBannerDocument(bannerHeight: number) {
  const el = (tag: string): FakeEl => ({
    tag,
    hidden: false,
    isConnected: false,
    offsetHeight: tag === 'section' ? bannerHeight : 0,
    children: [],
    style: fakeStyle(),
    append(...nodes: unknown[]) {
      for (const node of nodes) {
        this.children.push(node);
        if (typeof node === 'object' && node) (node as FakeEl).isConnected = this.isConnected;
      }
    },
    appendChild(node: unknown) {
      this.append(node);
      return node;
    },
    setAttribute() {},
    addEventListener() {},
    contains: () => false,
  });
  const documentElement = el('html');
  const body = el('body');
  body.isConnected = true;
  return {
    documentElement,
    body,
    head: el('head'),
    defaultView: null,
    activeElement: null,
    createElement: el,
    getElementById: () => null,
    querySelector: () => null,
    addEventListener() {},
    removeEventListener() {},
  };
}

test('banner: while shown, <html> carries its height as --artisyn-consent-height', () => {
  const doc = fakeBannerDocument(96);
  const banner = renderBanner(doc as unknown as Document, {
    privacyUrl: '/privacy/',
    onAccept() {},
    onDecline() {},
  });
  assert.equal(doc.documentElement.style.props.has(HEIGHT_PROPERTY), false);
  banner.show();
  assert.equal(HEIGHT_PROPERTY, '--artisyn-consent-height');
  assert.equal(doc.documentElement.style.props.get(HEIGHT_PROPERTY), '96px');
  // The same writer sets the existing scroll and body padding.
  assert.equal(doc.documentElement.style.scrollPaddingBottom, '96px');
  assert.equal(doc.body.style.paddingBottom, '96px');
});

test('banner: hiding removes --artisyn-consent-height with the padding', () => {
  const doc = fakeBannerDocument(96);
  const banner = renderBanner(doc as unknown as Document, {
    privacyUrl: '/privacy/',
    onAccept() {},
    onDecline() {},
  });
  banner.show();
  banner.hide();
  assert.equal(doc.documentElement.style.props.has(HEIGHT_PROPERTY), false);
  assert.equal(doc.documentElement.style.scrollPaddingBottom, '');
  assert.equal(doc.body.style.paddingBottom, '');
});
