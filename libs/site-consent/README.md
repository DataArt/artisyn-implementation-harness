# site-consent

Consent for the whole site: the consent banner, the stored choice, the Google Tag Manager
loader that runs only after Accept, and withdrawal. Web Explorer and Web Docs both bundle
it, so one implementation serves both apps. It is private and never published. Design and
contracts: [Analytics — LLD](<../../docs/System Architecture (LLD)/Analytics/00. Overview.md>).

## Use

Load it with a dynamic import after hydration, and only when the build has a Tag Manager container ID:

```ts
const { initConsent } = await import('@artisyn-harness/site-consent');
initConsent({ gtmId, privacyUrl, cookiePath });
```

- `gtmId` is `NEXT_PUBLIC_GTM_ID`. Without it, nothing starts.
- `privacyUrl` is the site's `/privacy/` page.
- `cookiePath` is the site's base path with a trailing slash. The GA4 tag must set its
  `cookie_path` to the same value.

It sets `window.artisynConsent` with `open()` (for "Cookie settings"), `withdraw()` (for
the privacy page) and `choice()`.

`@artisyn-harness/site-consent/csp` exports `GTM_CSP_SOURCES`, the Google hosts each app's
page policy adds when the ID is set. It has no dependencies, so build scripts in plain Node
import it. Web Explorer's post-export step and Web Docs' `docsCsp` both read it, so the two
policies cannot drift.

## Rules it keeps

- Nothing from Google loads before Accept or after Decline.
- One choice for both apps, stored in `localStorage` under
  `artisyn-harness.analytics-consent` and asked for again after 12 months. If storage
  cannot be read or written, it fails closed.
- No load on a page view whose URL has a `giscus` parameter.
- Before `gtm.js`, it pushes a tag blocklist and consent defaults that deny every Ads signal.
  The blocklist stops Custom HTML, custom JavaScript, custom templates and non-Google tags.
- Withdrawal deletes the `_ga` and `_ga_*` cookies on `cookiePath` only, then reloads the page.

## Styling

The banner reads `--consent-bg`, `--consent-fg`, `--consent-border`, `--consent-accent`
and `--consent-focus`. Each app maps them from its own tokens. Accept and Decline are
outlined buttons with the banner's text colour, so their labels keep that contrast; the
accent only colours the border, which needs 3:1 against `--consent-bg`.

## Targets

`yarn nx run site-consent:test`, `:typecheck` and `:lint`.
