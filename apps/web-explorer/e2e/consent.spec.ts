import type { Page } from '@playwright/test';
import { test, expect, url, cspViolations, BASE_PATH, type PageReport } from './pages-emulation';
import { ROUTES } from './routes';

// GH-64: the consent banner, the consent-gated Tag Manager loader and the privacy page.
// The ID comes from the e2e process (Nx loads .env.dev for the dev configuration).
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || '';
const STORAGE_KEY = 'artisyn-harness.analytics-consent';
const PRIVACY_PATH = `${BASE_PATH}/privacy/`;
const DATAART_POLICY = 'https://www.dataart.com/dataart-privacy-policy';
const GTM_JS = 'https://www.googletagmanager.com/gtm.js';

type ConsentWindow = Window & {
  __gtmStub?: boolean;
  dataLayer?: unknown[];
  artisynConsent?: { open(): void; withdraw(): void; choice(): string | null };
};

const isGoogle = (requestUrl: string) => {
  const { hostname } = new URL(requestUrl);
  return (
    hostname === 'www.googletagmanager.com' ||
    hostname.endsWith('.google-analytics.com') ||
    hostname === 'google.com' ||
    hostname.endsWith('.google.com')
  );
};
const googleRequests = (requests: string[]) => requests.filter(isGoogle);
const gtmRequests = (report: PageReport) => report.requests.filter((r) => r.startsWith(GTM_JS));

const siteFooter = (page: Page) => page.locator('footer.site-footer');
const consentBanner = (page: Page) => page.getByRole('region', { name: 'Cookie consent' });
const bannerButton = (page: Page, name: 'Accept' | 'Decline') =>
  consentBanner(page).getByRole('button', { name, exact: true });

/** Later routes win: this one, registered after the auto fixture's catch-all, serves gtm.js. */
const stubGtm = (page: Page) =>
  page.route('https://www.googletagmanager.com/gtm.js*', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: 'window.__gtmStub = true;' })
  );

/** Opens a site path and waits until the consent library has started. */
async function visit(page: Page, sitePath: string) {
  const response = await page.goto(url(sitePath));
  expect(response?.status()).toBe(200);
  await page.waitForFunction(() => 'artisynConsent' in window);
  await page.waitForLoadState('networkidle');
}

const gtmLoaded = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => (window as unknown as ConsentWindow).__gtmStub === true))
    .toBe(true);

const storedConsent = (page: Page) =>
  page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as unknown);
  }, STORAGE_KEY);

async function accept(page: Page) {
  await bannerButton(page, 'Accept').click();
  await gtmLoaded(page);
  await expect(consentBanner(page)).toBeHidden();
}

test.describe('consent with NEXT_PUBLIC_GTM_ID set', () => {
  test.skip(!GTM_ID, 'the build has no analytics ID');

  for (const route of ROUTES) {
    test(`AC-1: ${route} shows the banner with no stored choice and makes no Google request`, async ({
      page,
      report,
    }) => {
      await stubGtm(page);
      await visit(page, route);
      const banner = consentBanner(page);
      await expect(banner).toBeVisible();
      await expect(bannerButton(page, 'Accept')).toBeVisible();
      await expect(bannerButton(page, 'Decline')).toBeVisible();
      await expect(banner.getByRole('link', { name: 'Privacy', exact: true })).toHaveAttribute(
        'href',
        PRIVACY_PATH
      );
      const afterShell = await banner.evaluate((el) => {
        const shell = document.querySelector('.app-shell');
        return (
          !!shell &&
          !shell.contains(el) &&
          !!(shell.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)
        );
      });
      expect(afterShell, 'banner is appended after the page content').toBe(true);
      await page.waitForLoadState('networkidle');
      expect(googleRequests(report.requests)).toEqual([]);
      expect(await cspViolations(page, report)).toEqual([]);
    });
  }

  test('AC-2, AC-14: Accept pushes the tag restriction, consent defaults and gtm.js event in order, then loads gtm.js with the ID', async ({
    page,
    report,
  }) => {
    await stubGtm(page);
    await visit(page, '/');
    const gtmRequest = page.waitForRequest((r) => r.url().startsWith(GTM_JS));
    await accept(page);
    const requested = new URL((await gtmRequest).url());
    expect(requested.origin).toBe('https://www.googletagmanager.com');
    expect(requested.searchParams.get('id')).toBe(GTM_ID);

    const layer = await page.evaluate(() =>
      ((window as unknown as ConsentWindow).dataLayer ?? []).map((entry) =>
        Object.prototype.toString.call(entry) === '[object Arguments]'
          ? Array.from(entry as ArrayLike<unknown>)
          : entry
      )
    );
    expect(layer[0]).toEqual({
      'gtm.blocklist': [
        'customScripts',
        'customPixels',
        'nonGooglePixels',
        'nonGoogleScripts',
        'nonGoogleIframes',
      ],
    });
    expect(layer[1]).toEqual([
      'consent',
      'default',
      {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      },
    ]);
    expect(layer[2]).toEqual({ 'gtm.start': expect.any(Number), event: 'gtm.js' });

    expect(await storedConsent(page)).toEqual({
      v: 1,
      choice: 'granted',
      at: expect.any(Number),
    });
    expect(await cspViolations(page, report)).toEqual([]);
  });

  test('AC-3: after Accept the next page shows no banner and loads gtm.js again', async ({
    page,
    report,
  }) => {
    await stubGtm(page);
    await visit(page, '/');
    await accept(page);
    await visit(page, '/get-started/');
    await gtmLoaded(page);
    await expect(consentBanner(page)).toHaveCount(0);
    expect(gtmRequests(report)).toHaveLength(2);
  });

  test('AC-3: after Decline every route shows no banner and makes no Google request', async ({
    page,
    report,
  }) => {
    test.slow();
    await stubGtm(page);
    await visit(page, '/');
    await bannerButton(page, 'Decline').click();
    await expect(consentBanner(page)).toBeHidden();
    for (const route of ROUTES) {
      await visit(page, route);
      await expect(consentBanner(page), `${route} shows no banner`).toHaveCount(0);
      expect(
        await page.evaluate(() => (window as unknown as ConsentWindow).artisynConsent?.choice()),
        `${route} reads the stored choice`
      ).toBe('denied');
    }
    expect(await storedConsent(page)).toEqual({ v: 1, choice: 'denied', at: expect.any(Number) });
    expect(googleRequests(report.requests)).toEqual([]);
  });

  test('AC-4: Cookie settings in the footer reopens the banner, and the footer links Privacy', async ({
    page,
  }) => {
    await stubGtm(page);
    await visit(page, '/');
    await accept(page);
    const footer = siteFooter(page);
    await expect(footer.getByRole('link', { name: 'Privacy', exact: true })).toHaveAttribute(
      'href',
      PRIVACY_PATH
    );
    await footer.getByRole('button', { name: 'Cookie settings' }).click();
    await expect(consentBanner(page)).toBeVisible();
    await expect(bannerButton(page, 'Accept')).toBeVisible();
    await expect(bannerButton(page, 'Decline')).toBeVisible();
  });

  test('AC-5: Withdraw consent stores denied, deletes the base-path GA cookies only, reloads, and stops Google requests', async ({
    page,
    context,
    report,
  }) => {
    const expires = Math.floor(Date.now() / 1000) + 365 * 24 * 3600;
    const gaCookie = (name: string, path: string) => ({
      name,
      value: 'GA1.1.123456789.1700000000',
      domain: '.dataart.github.io',
      path,
      expires,
      secure: true,
      sameSite: 'Lax' as const,
    });
    await context.addCookies([
      gaCookie('_ga', `${BASE_PATH}/`),
      gaCookie('_ga_ABC', `${BASE_PATH}/`),
      gaCookie('_ga', '/'),
      gaCookie('_ga_OTHER', '/'),
      // Host-only: the url form sets no Domain attribute; the path comes from the URL.
      {
        name: '_ga',
        value: 'GA1.1.987654321.1700000000',
        url: `https://dataart.github.io${BASE_PATH}/`,
        expires,
        secure: true,
        sameSite: 'Lax' as const,
      },
    ]);
    await stubGtm(page);
    await visit(page, '/privacy/');
    await accept(page);

    const mark = report.requests.length;
    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: 'Withdraw consent' }).click(),
    ]);
    await page.waitForFunction(() => 'artisynConsent' in window);
    await page.waitForLoadState('networkidle');

    const gaCookies = (await context.cookies())
      .filter((c) => c.name.startsWith('_ga'))
      .map((c) => [c.name, c.path, c.domain].join(' '))
      .sort();
    expect(gaCookies, 'only the cookies on path / survive').toEqual([
      '_ga / .dataart.github.io',
      '_ga_OTHER / .dataart.github.io',
    ]);
    expect(await storedConsent(page)).toEqual({ v: 1, choice: 'denied', at: expect.any(Number) });
    expect(googleRequests(report.requests.slice(mark))).toEqual([]);
  });

  test('AC-6: /privacy/ explains the cookies, offers withdrawal and links the DataArt Privacy Policy', async ({
    page,
  }) => {
    await visit(page, '/privacy/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
    const main = page.locator('main');
    await expect(main).toContainText('_ga');
    await expect(main.getByRole('button', { name: 'Withdraw consent' })).toBeVisible();
    await expect(main.locator(`a[href="${DATAART_POLICY}"]`).first()).toBeVisible();
    await expect(main).not.toContainText('This site sets no analytics cookies.');
  });

  test('AC-13: with stored consent, a page view carrying ?giscus makes no Google request', async ({
    page,
    report,
  }) => {
    await stubGtm(page);
    await visit(page, '/');
    await accept(page);
    const mark = report.requests.length;
    await visit(page, '/?giscus=x');
    expect(googleRequests(report.requests.slice(mark))).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as ConsentWindow).__gtmStub === true)).toBe(
      false
    );
  });

  test('AC-9: the banner comes after the page in tab order, Accept works with Enter, and its buttons are at least 24x24', async ({
    page,
  }) => {
    await stubGtm(page);
    await visit(page, '/');
    const banner = consentBanner(page);
    await expect(banner).toBeVisible();

    for (const name of ['Accept', 'Decline'] as const) {
      const box = await bannerButton(page, name).boundingBox();
      if (!box) throw new Error(`${name} has no bounding box`);
      expect(box.width, `${name} width`).toBeGreaterThanOrEqual(24);
      expect(box.height, `${name} height`).toBeGreaterThanOrEqual(24);
    }

    const focusInBanner = () => banner.evaluate((el) => el.contains(document.activeElement));
    await page.keyboard.press('Tab');
    expect(await focusInBanner(), 'the first Tab stays in the page, not the banner').toBe(false);
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

    const acceptButton = bannerButton(page, 'Accept');
    let reached = false;
    for (let i = 0; i < 500 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await acceptButton.evaluate((el) => el === document.activeElement);
    }
    expect(reached, 'Tab reaches Accept').toBe(true);
    await page.keyboard.press('Enter');
    await gtmLoaded(page);
    await expect(banner).toBeHidden();
  });

  test('AC-9: Cookie settings moves focus into the banner and closing it returns focus there', async ({
    page,
  }) => {
    await stubGtm(page);
    await visit(page, '/');
    await accept(page);
    const settings = siteFooter(page).getByRole('button', { name: 'Cookie settings' });
    await settings.focus();
    await page.keyboard.press('Enter');
    await expect(bannerButton(page, 'Accept')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(consentBanner(page)).toBeHidden();
    await expect(settings).toBeFocused();
  });

  test('AC-9: a focused element near the viewport bottom scrolls clear of the banner', async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width: 390, height: 640 });
    await stubGtm(page);
    await visit(page, '/');
    const banner = consentBanner(page);
    await expect(banner).toBeVisible();
    // html { scroll-behavior: smooth } animates the focus scroll, and the banner may correct it
    // once that ends; return once two scrollY reads 100 ms apart are equal (about 3 s at most).
    const scrollY = () => page.evaluate(() => window.scrollY);
    const settle = async () => {
      let last = await scrollY();
      for (let i = 0; i < 30; i++) {
        await page.waitForTimeout(100);
        const y = await scrollY();
        if (y === last) return;
        last = y;
      }
    };
    let checked = 0;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      await settle();
      const rects = await page.evaluate(() => {
        const el = document.activeElement;
        const b = document.querySelector('.artisyn-consent');
        if (!el || !b || b.contains(el) || el === document.body) return null;
        return { bottom: el.getBoundingClientRect().bottom, top: b.getBoundingClientRect().top };
      });
      if (!rects) continue;
      checked++;
      expect(rects.bottom, `Tab stop ${i + 1} is not under the banner`).toBeLessThanOrEqual(
        rects.top + 1
      );
    }
    expect(checked).toBeGreaterThan(10);
  });

  test('GH-69 AC-8: at 320x256 the banner takes at most 40% of the viewport height, and its buttons are reachable by keyboard', async ({
    page,
  }) => {
    const viewport = { width: 320, height: 256 };
    await page.setViewportSize(viewport);
    await stubGtm(page);
    await visit(page, '/privacy/');
    const banner = consentBanner(page);
    await expect(banner).toBeVisible();

    const box = await banner.boundingBox();
    if (!box) throw new Error('the banner has no bounding box');
    expect(box.height, 'banner height').toBeLessThanOrEqual(viewport.height * 0.4);

    /** The edges of each banner button that fall outside the viewport; empty when both fit. */
    const outsideViewport = async () => {
      const problems: string[] = [];
      for (const name of ['Accept', 'Decline'] as const) {
        const b = await bannerButton(page, name).boundingBox();
        if (!b) {
          problems.push(`${name} has no bounding box`);
          continue;
        }
        if (b.y < 0) problems.push(`${name} top is above the viewport`);
        if (b.y + b.height > viewport.height) problems.push(`${name} bottom is below the viewport`);
        if (b.x < 0) problems.push(`${name} left is outside the viewport`);
        if (b.x + b.width > viewport.width) problems.push(`${name} right is outside the viewport`);
      }
      return problems;
    };

    // The banner is last in the document, so Shift+Tab from the page start reaches Decline,
    // then Accept.
    for (const name of ['Decline', 'Accept'] as const) {
      const button = bannerButton(page, name);
      let reached = false;
      for (let i = 0; i < 10 && !reached; i++) {
        await page.keyboard.press('Shift+Tab');
        reached = await button.evaluate((el) => el === document.activeElement);
      }
      expect(reached, `Shift+Tab reaches ${name}`).toBe(true);
      // The focus scroll may still be running; poll until both buttons sit inside the viewport.
      await expect
        .poll(outsideViewport, {
          message: `with ${name} focused, Accept and Decline are fully inside the viewport`,
        })
        .toEqual([]);
    }
  });

  test('GH-69 AC-9: with the banner shown, the bottom of an open modal and its last focusable element are clear of the banner', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 800, height: 500 });
    await stubGtm(page);
    await visit(page, '/cookbook/team-adoption-path/');
    const banner = consentBanner(page);
    await expect(banner).toBeVisible();

    const trigger = page.getByRole('button', { name: 'exploration map' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const modal = page.locator('.modal');
    await expect(modal).toBeVisible();
    // The modal's height follows the image, so measure once it has loaded.
    await expect
      .poll(() =>
        modal
          .locator('img')
          .evaluate((img: HTMLImageElement) => img.complete && img.naturalHeight > 0)
      )
      .toBe(true);

    const rects = await modal.evaluate((el) => {
      const focusable = el.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const last = focusable[focusable.length - 1];
      if (!last) return null;
      el.scrollTop = el.scrollHeight;
      last.focus();
      const plain = (r: DOMRect) => ({
        top: r.top,
        bottom: r.bottom,
        left: r.left,
        right: r.right,
      });
      const bannerEl = document.querySelector('.artisyn-consent');
      return {
        focusedIsLast: document.activeElement === last,
        focused: plain(last.getBoundingClientRect()),
        modal: plain(el.getBoundingClientRect()),
        banner: bannerEl ? plain(bannerEl.getBoundingClientRect()) : null,
      };
    });
    if (!rects) throw new Error('the modal has no focusable element');
    if (!rects.banner) throw new Error('the banner is not in the document');
    expect(rects.focusedIsLast, 'the last focusable element in the modal has focus').toBe(true);
    const intersects = (
      a: { top: number; bottom: number; left: number; right: number },
      b: { top: number; bottom: number; left: number; right: number }
    ) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    expect(
      intersects(rects.focused, rects.banner),
      'the focused element does not intersect the banner'
    ).toBe(false);
    expect(rects.modal.bottom, 'the modal box ends above the banner').toBeLessThanOrEqual(
      rects.banner.top + 1
    );
  });
});

test.describe('consent without NEXT_PUBLIC_GTM_ID', () => {
  test.skip(!!GTM_ID, 'the build has an analytics ID');

  test('no banner, no Cookie settings or footer Privacy link, and no Google request on / and /get-started/', async ({
    page,
    report,
  }) => {
    for (const route of ['/', '/get-started/']) {
      const response = await page.goto(url(route));
      expect(response?.status()).toBe(200);
      await page.waitForLoadState('networkidle');
      await expect(consentBanner(page)).toHaveCount(0);
      const footer = siteFooter(page);
      await expect(footer).toHaveCount(1);
      await expect(footer.getByRole('button', { name: 'Cookie settings' })).toHaveCount(0);
      await expect(footer.getByRole('link', { name: 'Privacy', exact: true })).toHaveCount(0);
      expect(await page.evaluate(() => 'artisynConsent' in window)).toBe(false);
      expect(await cspViolations(page, report)).toEqual([]);
    }
    expect(googleRequests(report.requests)).toEqual([]);
  });

  test('/privacy/ says the site sets no analytics cookies and offers no withdrawal', async ({
    page,
    report,
  }) => {
    const response = await page.goto(url('/privacy/'));
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
    const main = page.locator('main');
    await expect(main).toContainText('This site sets no analytics cookies.');
    await expect(main.getByRole('button', { name: 'Withdraw consent' })).toHaveCount(0);
    await expect(main.locator(`a[href="${DATAART_POLICY}"]`).first()).toBeVisible();
    expect(googleRequests(report.requests)).toEqual([]);
  });
});
