---
type: Implementation Plan
title: 'GH-64: Google Tag Manager with Consent Banner — Plan'
description: How GH-64 adds a shared consent library, a consent-gated Tag Manager loader, a privacy page and consent withdrawal to Web Explorer and Web Docs
tags: [dev-plan, web-explorer, web-docs, site-consent, analytics, consent, csp]
generated: { by: process:dev-plan, at: 2026-12-29T09:30:00Z }
updated: { by: process:dev-plan, at: 2026-12-29T10:20:00Z }
---

# GH-64: Google Tag Manager with Consent Banner — Plan

| Field   | Value                           |
| ------- | ------------------------------- |
| Ticket  | GH-64                           |
| Intent  | [0-intent.md](0-intent.md)      |
| Branch  | `feat/gh-64-gtm-consent-banner` |
| Created | 2026-12-29                      |

## Solution

A new Nx library, `libs/site-consent` (package `@artisyn-harness/site-consent`), owns consent for the whole site. It is framework-free TypeScript, with no runtime dependencies. Its one entry point, `initConsent({ gtmId, privacyUrl })`, shows the banner when no choice is stored. It stores the choice in `localStorage` under one key, which both apps share because they sit on the same origin. It loads `gtm.js` only after accept, and it returns, and puts on `window.artisynConsent`, `open()` (the "Cookie settings" links) and `withdraw()` (the privacy page). Withdrawal stores "declined", deletes the GA cookies and reloads the page, so no GTM code keeps running.

Both apps take the library as a workspace dependency and bundle it. Each calls `initConsent` only when its build has `NEXT_PUBLIC_GTM_ID`, and loads the library with a dynamic import after hydration, so `/` does not reference the library chunk for first load. Web Explorer starts it from a client component in the root layout. Web Docs starts it from its theme's `setup`. Web Explorer's post-export step adds the three Google hosts to the policy, and only when the ID is set. `check-site` rebuilds the same policy and fails on any drift (NFR-16, amended). Web Docs adds the same hosts to its own CSP meta. Both footers get **Privacy** and **Cookie settings**. The privacy page is a new Web Explorer route, `/privacy/`, which links to the DataArt Privacy Policy. Containers: Web Explorer and Web Docs. Web Portal changes nothing. Nx's project graph now knows both apps depend on the library, so a library change rebuilds and retests both.

```mermaid
flowchart LR
    V["Visitor's browser"]:::actor
    LIB["libs/site-consent\ninitConsent · banner · storage\nloader · withdraw"]:::new
    WE["Web Explorer\nConsentManager (root layout)\npost-export adds hosts"]:::changed
    WD["Web Docs\ntheme setup\nconfig.ts adds hosts"]:::changed
    LS[("localStorage\nartisyn-harness.analytics-consent")]:::new
    P["/privacy/ page\n(Web Explorer)"]:::new
    G["www.googletagmanager.com\ngtm.js, gtag.js"]:::ext
    GA["*.google-analytics.com\nwww.google.com"]:::ext
    DA["DataArt Privacy Policy"]:::ext

    LIB -. "workspace dependency, bundled" .-> WE & WD
    V --> WE & WD
    WE & WD <--> LS
    WE & WD -- "only after accept" --> G
    G -- "GA4 tag beacons" --> GA
    WE & WD -- "Privacy link" --> P
    P -- "link" --> DA

    classDef actor fill:#2C3E50,stroke:#1A252F,color:#fff
    classDef changed fill:#D97706,stroke:#B45309,color:#fff
    classDef new fill:#176B54,stroke:#104D3C,color:#fff
    classDef ext fill:#6B7280,stroke:#4B5563,color:#fff
```

Planning decisions:

- **A shared Nx library, bundled by each app.** This was the developer's choice, made at plan review. There is one implementation and one look, and it is tested once, in the library. Each app ships its own copy in its bundle, so neither app needs a file the other serves at runtime. The root `workspaces` gains `libs/*`, the first library in the repo.
- **Plain DOM, no framework.** The banner is built with DOM calls and scoped CSS, so React and Vue both host it the same way. It has no inline script, so no hash or nonce is needed.
- **Dynamic import after hydration.** The library is a separate chunk that `/` does not reference for first load. Only `ConsentManager`'s few lines join the first-load chunk, so the size stays within the NFR-19 budget, and the delta is recorded.
- **Library loader on both apps, not `@next/third-parties`.** This was the developer's choice, 2026-12-29, after reading Next's [`next-script-for-ga`](https://nextjs.org/docs/messages/next-script-for-ga) guidance. Its `<GoogleTagManager>` (16.5.3) renders an inline `next/script` (`_next-gtm-init`) that Next injects at runtime. Web Explorer's hash-only CSP would block it unless a fixed hash, tied to the package version, were added. The package is also marked experimental. The library creates only a `gtm.js` `src` element, so no inline script and no extra hash are needed. The `@next/next/next-script-for-ga` lint rule does not apply, because no inline GA snippet appears in JSX.
- **Pushed before `gtm.js`: consent defaults and a tag restriction.** The defaults are `analytics_storage: granted`, and `ad_storage`, `ad_user_data` and `ad_personalization` all `denied`, which tells the container that Ads features are off. The restriction is a `gtm.allowlist` of Google tags and a `gtm.blocklist` of `customScripts` and the non-Google classes. GTM then refuses Custom HTML tags, Custom JavaScript variables and Custom Templates, even on Web Docs, where `'unsafe-inline'` would let them run (RF-003). Step 2 checks the IDs against Google's "Restrict tag deployment" guide.
- **No measurement while the URL carries `giscus`.** After giscus sign-in the URL briefly has `?giscus=<token>`. The library does not load GTM on such a page view, so the token never reaches GA (NFR-10, RF-002).
- **No `<noscript>` iframe and no `frame-src`.** The GTM iframe snippet would load before consent (RF-006).
- **The banner uses each app's own tokens.** Its CSS reads custom properties (`--consent-bg`, `--consent-fg`, `--consent-accent`, `--consent-focus`) that each app maps from its own token source, with fallbacks only in the library. Light and dark themes keep parity (NFR-DS1 to DS3, RF-013).
- **Nx project tags.** The library is tagged `type:lib` and `scope:web`, and both apps `type:app` and `scope:web`. Libraries never import from apps. The module-boundary lint rule itself is proposed as tech debt (RF-010). The library is `private: true` and never published.
- **The library is appended at the end of `body`**, so the skip link stays the first focusable element (NFR-A7).
- **A choice expires after 12 months.** The banner then asks again. If `localStorage` is unavailable, the library fails closed: it shows the banner and never loads GTM.
- **Everything analytics-related appears exactly when `NEXT_PUBLIC_GTM_ID` is set**, the same rule as the verification meta: the policy hosts, the banner and the footer links. The privacy page states what is true for that build.
- **NFR-16's "no third-party host" rule is amended** by the developer's decision, recorded as RF-001 in `2-report.md`.
- **The Document stage covers more than NFR-16 and NFR-10.** It rewrites NFR-16 (new hosts; the consent key in shared-origin storage, RF-018) and NFR-10 (GTM container publishers are inside the token's trust boundary). It revises Security.md's ASVS "not applicable" reason and proposes a privacy NFR (RF-015). It adds the library as a component: a System Overview note, Boundary contracts rows in Web Explorer.md and Web Docs.md, an LLD page, and the CLAUDE.md table (RF-008). It adds a no-infra Analytics container doc, Discuss-style (RF-009). It records that turning analytics on or off needs a site-touching commit (RF-017). It updates `apps/web-explorer/README.md` (the `.env.dev` file and the `dev` and `ci` configurations) and the env table in `docs/Engineering Guide/Infrastructure/04 Giscus Setup.md`.

## Acceptance Criteria

- [ ] `AC-1` — Built with `NEXT_PUBLIC_GTM_ID` set and no stored choice: every Web Explorer page shows the banner, and the e2e run records zero requests to `googletagmanager.com`, `google-analytics.com` or `google.com` (`e2e/consent.spec.ts`).
- [ ] `AC-2` — After **Accept**, `gtm.js?id=<ID>` is requested from `https://www.googletagmanager.com`, the `dataLayer` holds the consent defaults and the `gtm.js` event, and the page records zero CSP violations (e2e, with `gtm.js` stubbed).
- [ ] `AC-3` — The choice persists: after accept or decline the banner does not reappear on the next page, and after decline zero Google requests are made on any page (e2e).
- [ ] `AC-4` — **Cookie settings** in the footer reopens the banner on Web Explorer (e2e) and on Web Docs (browser check on the composed site).
- [ ] `AC-5` — Withdrawal: on `/privacy/`, **Withdraw consent** stores "declined", deletes the `_ga` and `_ga_*` cookies on path `/artisyn-implementation-harness/` (and on no other path), and reloads the page. After that, zero Google requests are made (e2e, with cookies seeded using GA's real attributes).
- [ ] `AC-6` — `/privacy/` exists, is in the route registry and the sitemap, and says what is measured, which cookies are set, how to withdraw, and links to `https://www.dataart.com/dataart-privacy-policy`. Built without the ID, it says the site sets no analytics cookies (e2e and route tests).
- [ ] `AC-7` — With the ID set, every Web Explorer page's CSP equals `buildPolicy` with exactly the verified host list added to `script-src`, `img-src` and `connect-src`. The intent's list is `https://www.googletagmanager.com` (all three), `https://*.google-analytics.com` (`img-src`, `connect-src`) and `https://www.google.com` (`connect-src`); Step 3 confirms or corrects it, and the developer approves any change. Without the ID, the policy is unchanged from today. `check-site` passes both ways and fails on any wider source (unit tests and build).
- [ ] `AC-8` — Web Docs built with the ID: every page's CSP meta equals the expected whole policy string, today's policy plus the same hosts, with no `'unsafe-eval'`, and the built assets contain the ID. Built without it: the policy string equals today's exactly, and the ID appears nowhere (unit test and a check over `.vitepress/dist`).
- [ ] `AC-9` — The banner is keyboard operable, and its buttons have names matching their labels and are at least 24×24 px. It is a labelled region, not a focus trap, and comes after the skip link in tab order. It never covers the focused element (WCAG 2.2 Focus Not Obscured): tabbing to an element near the viewport bottom, mid-page, scrolls it clear of the banner. It reflows at 320 px and 200 % zoom, and meets contrast in both themes of both apps. The WCAG baseline (`agent-accessibility.spec.ts`) passes with the banner shown. The Web Docs banner and the keyboard and reflow passes are checked by hand and recorded (NFR-A19).
- [ ] `AC-10` — `web-explorer:lighthouse` still passes (SEO 100, agent readiness). The NFR-19 budget passes within 300 KB, the delta against `main` is recorded, and `out/index.html` does not reference the `site-consent` chunk.
- [ ] `AC-11` — `site-consent` is an Nx project with `test`, `typecheck` and `lint` targets. `web-explorer` and `web-docs` depend on it in the project graph, and both have `NEXT_PUBLIC_GTM_ID` as a build input. Locally the value comes from each app's `.env.dev`, through a `dev` configuration; `ci` loads no file. The variable is passed to the build, e2e and Lighthouse steps of `ci-web.yml` and to the build step of `deploy-web.yml`. It is promoted to the `web` environment by the developer's Step 8 command, and `gh variable list --env web` shows it before the merge.
- [ ] `AC-12` — Out-of-scope boundary: no Ads, Floodlight or GTM Preview hosts, no `frame-src` and no `'unsafe-eval'` appear in either policy, and no `<noscript>` GTM iframe appears in any page.
- [ ] `AC-13` — Accepted, with `?giscus=x` in the URL: zero Google requests are made on that page view (library unit case; Web Docs browser check).
- [ ] `AC-14` — Before `gtm.js` is requested, the `dataLayer` holds the `gtm.allowlist` and `gtm.blocklist` entries (library unit case; e2e).

## Dependencies

- **Container rules for `GTM-WH742PJQ`**, set by the developer in the GTM console before analytics goes live:
  - built-in Google tags only: no Custom HTML tags, Custom JavaScript variables or Custom Templates (the allowlist and blocklist enforce this);
  - the GA4 Google tag sets `cookie_path` to `/artisyn-implementation-harness/`, so GA cookies stay off other DataArt Pages sites (RF-016);
  - the GA4 data stream redacts the `giscus` query parameter (RF-002, as a second layer);
  - Google Signals and Ads features stay off.
- **Post-deploy check (developer):** on the live site with the real container, accept, then load a Web Explorer page and a Web Docs page. DevTools shows zero `Refused to` messages, and GA Realtime shows the visit (RF-005).

## Steps

### Step 1 — Tests: library, policy, gate, consent flows, privacy route, Web Docs head

**Changes:**

- `libs/site-consent/src/consent.test.ts` — unit cases for the library logic, using a fake `Storage`, a fake cookie jar and a minimal fake document. They cover: choice read and write; expiry after 12 months; malformed and unavailable storage failing closed; the `dataLayer` pushes on accept, in order (allowlist and blocklist, consent defaults, `gtm.start`); the `gtm.js` URL; no load when the URL has `giscus`; cookie deletion on the base path only (AC-2, AC-3, AC-5, AC-13, AC-14 at unit level). Framework: `node --test` with type stripping, the same as `web-explorer/src/agent/*.test.ts`.
- `apps/web-explorer/e2e/consent.spec.ts` — e2e cases for AC-1 to AC-6 and AC-9 (keyboard and names). A test route serves a stub for `https://www.googletagmanager.com/gtm.js*`. The ID comes from `process.env.NEXT_PUBLIC_GTM_ID`; when it is unset, the cases assert there is no banner. Framework: Playwright with the existing Pages emulation.
- `apps/web-explorer/e2e/routes.ts` — add `/privacy/` to the independent route list.
- `apps/web-explorer/scripts/post-export.test.mjs` and `check-site.test.mjs` — AC-7 and AC-12: `buildPolicy({ analytics: true })` adds exactly the listed hosts; the gate passes a matching policy and fails a wider one (`https://*.google.com`, `'unsafe-eval'`, a Preview host).
- `apps/web-docs/.vitepress/utils/analytics.test.ts` — AC-8: `docsCsp(id)` returns the exact whole policy string with the hosts; `docsCsp(undefined)` returns today's string unchanged; neither contains `'unsafe-eval'`. The `web-docs:test` command gains this file.

**Verification:**

> Run: `yarn nx run-many -t test -p web-explorer web-docs` and `node --test libs/site-consent/src/*.test.ts`
> Expected: the suites run; the new cases fail because the library, `buildPolicy`'s `analytics` option, `docsCsp` and `/privacy/` do not exist yet. Every existing case still passes.

### Step 2 — Library: `libs/site-consent`

**Changes:**

- `libs/site-consent/project.json` (tags `type:lib`, `scope:web`), `package.json` (`@artisyn-harness/site-consent`, `private: true`, `type: module`, `exports` to `src/index.ts`), `tsconfig.json`, `README.md`.
- `libs/site-consent/src/storage.ts` — the choice record (`{ v: 1, choice, at }`), expiry, and fail-closed reads.
- `libs/site-consent/src/loader.ts` — in order: the `gtm.allowlist` and `gtm.blocklist` restriction, the consent defaults, `gtm.start`, then the `gtm.js` script element. It skips all of this when `location.search` has `giscus`. First, check the allowlist and blocklist IDs against Google's "Restrict tag deployment" guide, and add the URL to Context Sources.
- `libs/site-consent/src/cookies.ts` — deleting `_ga` and `_ga_*` on path `/artisyn-implementation-harness/` only, for the host and `.dataart.github.io`.
- `libs/site-consent/src/banner.ts` and `banner.css.ts` — the banner as a labelled `region` with text, a **Privacy** link, **Accept** and **Decline**, appended at the end of `body`. It is fixed to the bottom and outside the page flow. While it is open, it sets `scroll-padding-bottom` on `html` to its own height, and the same as page bottom padding. A focused element then scrolls clear of it at any scroll position, not only at the end of the page. Its styles are scoped under one class and read the `--consent-*` custom properties, with fallbacks.
- `libs/site-consent/src/index.ts` — `initConsent`, `open`, `withdraw`, and `window.artisynConsent`.
- Root `package.json` `workspaces` gains `libs/*`; `yarn install` updates `yarn.lock`. `eslint.config.js` gains a `libs/site-consent/**/*.ts` block with browser globals.
- `apps/web-explorer/project.json` and `apps/web-docs/project.json` — tags `type:app`, `scope:web`.
- Targets `test` (`node --test src/*.test.ts`), `typecheck` (`tsc --noEmit`) and `lint` (`eslint src`).

**Verification:**

> Run: `yarn install && yarn nx run-many -t test typecheck lint -p site-consent`
> Expected: all three pass; the Step 1 library cases are green.
>
> Run: `yarn nx show projects`
> Expected: the list includes `site-consent`.

Depends on Step 1.

### Step 3 — Web Explorer gates: the analytics policy

**Changes:**

- First, verify the host list against Google's GA4 CSP table without Ads features (`*.analytics.google.com`; whether `www.google.com` is needed without Signals). Write one line per host with its reason in Implementation Notes. If the verified list differs from AC-7's intent list, stop and ask the developer before coding it.
- `apps/web-explorer/scripts/post-export.mjs` — `buildPolicy({ …, analytics })` appends the verified hosts when `analytics` is true. `main()` sets it from `NEXT_PUBLIC_GTM_ID`, and a `--resign` preview keeps it.
- `apps/web-explorer/scripts/check-site.mjs` — the policy drift check rebuilds with the same `analytics` value. The `urlOutside` rule is unchanged: no Google URL may appear in the HTML.

**Verification:**

> Run: `yarn nx run web-explorer:test`
> Expected: the Step 1 policy and gate cases pass; all other cases still pass.

Depends on Step 1.

### Step 4 — Config: `NEXT_PUBLIC_GTM_ID` in `.env.dev`, Nx configurations and CI passthrough

**Changes:**

- `apps/web-explorer/project.json` — `build`, `e2e` and `lighthouse` get `defaultConfiguration: dev` and two configurations, `dev` and `ci`, both without an explicit `envFile`. Nx loads `{projectRoot}/.env.dev` by its naming rule for the `dev` configuration when the file exists, and runs without it otherwise. A fresh clone or a new worktree, with no `.env.dev`, still builds, as today (round-2 finding). The build, the post-export and check-site scripts, e2e and Lighthouse then read one value. `build` inputs gain `{ "env": "NEXT_PUBLIC_GTM_ID" }`. CI already passes `--configuration=ci` to build, e2e and Lighthouse, so CI is unchanged.
- `apps/web-explorer/.env.dev` (new) and `apps/web-docs/.env.dev`, both gitignored — `NEXT_PUBLIC_GTM_ID=GTM-WH742PJQ`. `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` moves from `apps/web-explorer/.env` to `.env.dev` and is removed from `.env`, so all of the site's build values sit in one file. Nx loads `.env` and `.env.local` in every configuration, so neither may hold `NEXT_PUBLIC_GTM_ID`, or a local `--configuration=ci` run would still see it.
- `apps/web-explorer/.env.example` and `apps/web-docs/.env.example` — the optional variable, with a line saying the value is promoted to the `web` environment by Step 8's command.
- `.github/workflows/ci-web.yml` (Build, and E2E and Lighthouse) and `.github/workflows/deploy-web.yml` (Build) — pass `NEXT_PUBLIC_GTM_ID: ${{ vars.NEXT_PUBLIC_GTM_ID }}`.
- `apps/implementation-harness-e2e/src/tests/unit/release/workflows.spec.ts` — update it if it pins the web workflows' env lists.

**Verification:**

> Run: `yarn nx show project web-explorer --json`
> Expected: `build`, `e2e` and `lighthouse` have the `dev` and `ci` configurations, and `build` lists the env input.
>
> Run: `yarn nx run web-explorer:build`, then `yarn nx run web-explorer:build --configuration=ci`
> Expected: the first build's pages carry the Google hosts in their CSP; the second's do not; `check-site` passes both.
>
> Run: `yarn nx affected -t lint test typecheck --base=main`
> Expected: passes, including the workflows spec.

Depends on Step 3.

### Step 5 — Web Explorer runtime: start consent and add the footer links

**Changes:**

- `apps/web-explorer/package.json` — dependency `"@artisyn-harness/site-consent": "workspace:*"`. `next.config.ts` gets `transpilePackages: ['@artisyn-harness/site-consent']`.
- `apps/web-explorer/src/components/ConsentManager.tsx` (new, client) — when `NEXT_PUBLIC_GTM_ID` is set, it runs `import('@artisyn-harness/site-consent')` after mount, then `initConsent({ gtmId, privacyUrl })`. It renders nothing. It is mounted once in `src/app/layout.tsx`, beside `AgentTools`.
- `apps/web-explorer/src/components/Footer.tsx` and `src/env.ts` — when the ID is set, the footer shows **Privacy** and a **Cookie settings** button that calls `window.artisynConsent?.open()`.
- `apps/web-explorer/src/styles.css` — maps `--consent-*` from the site's tokens.

**Verification:**

> Run: `yarn nx run web-explorer:e2e` (the `dev` configuration, with the ID from `.env.dev`)
> Expected: the AC-1 to AC-4, AC-9 and AC-14 cases pass, the "every route loads clean" suite passes with the banner present, and the WCAG baseline spec passes. The build's bundle-budget line stays within 300 KB, the delta against `main` is recorded, and `out/index.html` does not reference the library chunk.
>
> Check by hand at 320 px and 200 % zoom, keyboard only: the banner reflows, tab order is skip link first and banner last, and focus is never hidden. Record the result in Implementation Notes.
>
> Run: `yarn nx run web-explorer:e2e --configuration=ci`, with no ID.
> Expected: no banner, the consent cases pass their unset branch, everything passes.

Depends on Steps 2 and 4.

### Step 6 — Web Explorer page: `/privacy/`

**Changes:**

- `apps/web-explorer/src/routes.ts` and `src/paths.ts` — registry entry `/privacy/` (`index: true`, title "Privacy", description, sources).
- `apps/web-explorer/src/app/privacy/page.tsx` and `src/views/privacy/Privacy.tsx` (new). The page covers what is measured and when (only after accept); the cookies (`_ga` and `_ga_<id>`, set by Google Analytics on `dataart.github.io`, up to 2 years); the consent entry in `localStorage`; how to change or withdraw consent, with a **Withdraw consent** button calling `window.artisynConsent?.withdraw()`; and the DataArt Privacy Policy for the controller, the contact (privacy@dataart.com) and visitor rights. Built without the ID, it says the site sets no analytics cookies.

**Verification:**

> Run: `yarn nx run web-explorer:e2e`
> Expected: the AC-5 and AC-6 cases pass; `out/privacy/index.html` exists; `out/sitemap.xml` and `agent-index.json` list `/privacy/`.

Depends on Step 5.

### Step 7 — Web Docs: start consent, CSP hosts and footer links

**Changes:**

- `apps/web-docs/package.json` — dependency `"@artisyn-harness/site-consent": "workspace:*"`.
- `apps/web-docs/.vitepress/utils/analytics.ts` (new) — `docsCsp(gtmId)`, the whole Docs policy string, with the hosts only when the ID is set.
- `apps/web-docs/.vitepress/config.ts` — the CSP meta uses `docsCsp`. `vite.define` exposes `__GTM_ID__`, and `__PRIVACY_URL__` derived from `base` (`base` minus `docs/`, plus `privacy/`), so no new base-path literal is added.
- `apps/web-docs/.vitepress/theme/index.ts` — when `__GTM_ID__` is set, `onMounted` runs `import('@artisyn-harness/site-consent')`, then `initConsent({ gtmId: __GTM_ID__, privacyUrl: __PRIVACY_URL__ })`.
- `apps/web-docs/.vitepress/theme/SiteFooter.vue` (new) and `Layout.vue` — the `layout-bottom` slot renders **Privacy** and **Cookie settings** on every page, only when the ID is set. `custom.css` maps `--consent-*` from the VitePress tokens for the light and dark themes.
- `apps/web-docs/project.json` — `test` runs `analytics.test.ts`; `build` inputs gain `{ "env": "NEXT_PUBLIC_GTM_ID" }`.

**Verification:**

> Run: `yarn nx run-many -t test typecheck lint -p web-docs`
> Expected: the AC-8 unit cases pass.
>
> Run: `yarn nx run web-portal:build` (both apps on their `dev` configurations, so both read the ID from `.env.dev`), serve `apps/web-portal/dist` at `/artisyn-implementation-harness/`, and open an explorer page and a docs page in Chrome.
> Expected: the docs page shows the banner; after **Accept** on the explorer page, the docs page shows none (one shared choice); **Cookie settings** reopens it; the console shows zero CSP violations; with no choice stored, zero Google requests are made; with `?giscus=x` after accept, zero Google requests are made (AC-13). The banner reads correctly in the light and dark themes, works by keyboard, and reflows at 320 px; record the result. `grep -rl GTM-WH742PJQ apps/web-docs/.vitepress/dist/assets` finds the bundle; `yarn nx run web-docs:build --configuration=ci` with no ID gives a build where it finds nothing.

Depends on Steps 2, 4 and 6, because the footer links to `/privacy/`.

### Step 8 — Manual: promote `NEXT_PUBLIC_GTM_ID` to the `web` environment

A manual operation for the developer. I do not run it.

**Changes:**

- None in the repository. The developer copies the value from `.env.dev` to the GitHub `web` environment:

  ```bash
  gh variable set NEXT_PUBLIC_GTM_ID --env web \
    --body "$(grep '^NEXT_PUBLIC_GTM_ID=' apps/web-explorer/.env.dev | cut -d= -f2- | tr -d '"\r')"
  ```

  The `tr` strips quotes and a trailing carriage return, so the stored value is the bare ID.

- Do this before the merge. The merge push touches the site, so it deploys with analytics on. Setting or changing the variable later redeploys nothing by itself (RF-017).
- After this, CI always builds with the ID. The no-ID branch is covered by the unit cases (`buildPolicy` without `analytics`, `docsCsp(undefined)`) and by local `--configuration=ci` runs, not by CI.

**Verification:**

> Run: `gh variable list --env web` (I run this once the developer says it is done)
> Expected: the list shows `NEXT_PUBLIC_GTM_ID GTM-WH742PJQ`, the same value as in both `.env.dev` files.
>
> Check: the PR's `ci-web` run builds with the ID. Its "E2E and Lighthouse" step runs the consent cases on their set branch.

Depends on Step 7.
