---
id: 01b017b0
type: Container
title: Analytics Container
description: Design intent for the Analytics container — consent-gated Google Tag Manager and GA4, loaded in the visitor's browser only after Accept, with no infra of its own
tags: [analytics, google-tag-manager, ga4, consent, consent-banner, privacy, site-consent, hld]
generated: { by: process:dev-document, at: 2026-12-29T15:10:00Z }
updated: { by: process:dev-document, at: 2026-12-30T19:18:06Z }
---

# Analytics Container

Nothing from Google loads until the visitor accepts the consent banner. After Accept, Google Tag Manager loads in the browser and its GA4 tag measures the visit. The Analytics container has no infrastructure of its own: Google runs the Tag Manager container that `NEXT_PUBLIC_GTM_ID` names and the GA4 property behind it. Web Explorer and Web Docs both bundle the consent code from the shared library `libs/site-consent`. Implementation: [Analytics LLD](<../../../System Architecture (LLD)/Analytics/00. Overview.md>).

## Baseline diagram

```mermaid
flowchart LR
    VISITOR(["👤 Visitor"]):::client

    subgraph BROWSER ["🖥️ Visitor's browser (site origin)"]
        EXP["📄 Web Explorer page\nConsentManager"]:::page
        DOCS["📄 Web Docs page\ntheme onMounted"]:::page
        LIB["🍪 libs/site-consent\nbanner · stored choice · loader"]:::lib
        LS[("💾 localStorage\nartisyn-harness.analytics-consent")]:::store
        PRIV["🔒 /privacy/\n(Web Explorer route)"]:::page
    end

    subgraph GOOGLE ["☁️ Google"]
        GTM["🏷️ www.googletagmanager.com\ngtm.js (Tag Manager container)"]:::google
        GA["📈 GA4 collection\n*.google-analytics.com · *.google.com"]:::google
    end

    ADMIN(["🔑 GTM publisher / GA4 admin"]):::trusted

    VISITOR --> EXP & DOCS
    EXP & DOCS -->|"dynamic import after hydration,\nonly when the build has the ID"| LIB
    LIB <-->|"one choice for both apps"| LS
    LIB -->|"only after Accept"| GTM
    GTM -->|"GA4 tag"| GA
    DOCS -->|"footer Privacy link"| PRIV
    ADMIN -.->|"publishes Tag Manager\ncontainer versions (outside git)"| GTM

    classDef client  fill:#DBEAFE,stroke:#93C5FD,color:#1E3A8A
    classDef page    fill:#1D4ED8,stroke:#1e3a8a,color:#fff
    classDef lib     fill:#8E44AD,stroke:#6C3483,color:#fff
    classDef store   fill:#0E7490,stroke:#0c4a6e,color:#fff
    classDef google  fill:#D97706,stroke:#B45309,color:#fff
    classDef trusted fill:#FFE4E6,stroke:#E11D48,color:#881337
    style BROWSER fill:#F8FAFC,stroke:#CBD5E1,color:#1E293B
    style GOOGLE fill:#FFFBEB,stroke:#D97706,color:#1E293B
```

::: details Text version

- The Visitor opens a Web Explorer page (`ConsentManager`) or a Web Docs page (theme `onMounted`) in the visitor's browser, on the site origin.
- Both pages import `libs/site-consent` (banner, stored choice, loader) after hydration, only when the build has the ID.
- `libs/site-consent` reads and writes one choice for both apps in `localStorage`, key `artisyn-harness.analytics-consent`.
- Only after Accept, `libs/site-consent` loads `gtm.js` (the Tag Manager container) from `www.googletagmanager.com`.
- The GA4 tag sends data to GA4 collection at `*.google-analytics.com` and `*.google.com`.
- The Web Docs footer Privacy link opens `/privacy/`, a Web Explorer route.
- The GTM publisher / GA4 admin publishes Tag Manager container versions in Google, outside git.

:::

## Responsibilities

- Ask each visitor once for the whole site. Both apps share the site origin, so one stored choice covers Web Explorer and Web Docs. A choice expires after 12 months, then the banner asks again.
- Load Tag Manager only after Accept. Before the answer, after Decline and on a page view whose URL has a `giscus` parameter, no request goes to Google.
- Let the visitor change or withdraw consent. **Cookie settings** in both footers reopens the banner. **Withdraw consent** on `/privacy/` stores the refusal, deletes the GA cookies and reloads the page.
- Keep the banner usable on short viewports. At 480 px tall or less, it switches to a compact layout of at most 40vh. The whole notice stays in the flow, and the banner is the only scroller. Accept and Decline stay reachable with Tab (NFR-A3).
- Measure page views and engagement in GA4. This is product analytics, not real-user performance monitoring: GA4 does not collect Core Web Vitals by default.
- Run no server, database or compute of this platform's own.

## Primary flows

```mermaid
sequenceDiagram
    participant V as Visitor
    participant P as Page (Web Explorer or Web Docs)
    participant L as libs/site-consent
    participant S as localStorage
    participant G as Google (GTM, GA4)

    P->>L: import + initConsent (only when the build has the ID)
    L->>S: read the stored choice
    alt no valid choice
        L->>V: show the banner
        alt Accept
            V->>L: Accept
            L->>S: store "granted"
            Note over L,S: storage write fails → banner stays, nothing loads
            L->>V: hide the banner
            alt URL has no giscus parameter
                L->>L: push tag restriction, consent defaults, gtm.start
                L->>G: request gtm.js with the Tag Manager container ID
                G-->>G: GA4 tag sends the page view
            else URL has a giscus parameter
                Note over L,G: nothing loads on this page view
            end
        else Decline
            V->>L: Decline
            L->>S: store "denied"
            L->>L: delete _ga and _ga_* on the base path
            L->>V: hide the banner
        end
    else stored "granted"
        alt URL has no giscus parameter
            L->>L: push tag restriction, consent defaults, gtm.start
            L->>G: request gtm.js with the Tag Manager container ID
        else URL has a giscus parameter
            Note over L,G: nothing loads on this page view
        end
    else stored "denied"
        Note over L,G: nothing loads
    end
    V->>L: Withdraw consent (/privacy/) or Decline after a load
    L->>S: store "denied"
    L->>L: delete _ga and _ga_* on the base path
    L->>P: reload the page, so no GTM code keeps running
```

::: details Text version

1. The Page (Web Explorer or Web Docs) imports `libs/site-consent` and calls `initConsent`, only when the build has the ID.
2. `libs/site-consent` reads the stored choice from `localStorage`.
3. With no valid choice, `libs/site-consent` shows the banner to the Visitor.
   - Accept: it stores "granted" and hides the banner. If the storage write fails, the banner stays and nothing loads.
   - After Accept, with no giscus parameter in the URL: it pushes the tag restriction, consent defaults and `gtm.start`. Then it requests `gtm.js` from Google with the Tag Manager container ID, and the GA4 tag sends the page view.
   - After Accept, with a giscus parameter in the URL: nothing loads on this page view.
   - Decline: it stores "denied", deletes `_ga` and `_ga_*` on the base path and hides the banner.
4. With stored "granted" and no giscus parameter, it pushes the tag restriction, consent defaults and `gtm.start`, then requests `gtm.js`. With a giscus parameter, nothing loads on this page view.
5. With stored "denied", nothing loads.
6. The Visitor withdraws consent on `/privacy/`, or declines after a load.
7. `libs/site-consent` stores "denied" and deletes `_ga` and `_ga_*` on the base path.
8. `libs/site-consent` reloads the page, so no GTM code keeps running.

:::

A withdrawal in one tab reloads every other open tab where Tag Manager runs.

## Boundary contracts

| Kind      | Contract                                                                                                                                                                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input     | Build variable `NEXT_PUBLIC_GTM_ID`, read by both apps. Unset means no banner, no footer controls and no Google hosts in either page policy                                                                                                                   |
| Input     | The visitor's choice in `localStorage` key `artisyn-harness.analytics-consent`, a record `{ v: 1, choice, at }`. A missing, malformed, expired or future-dated record means "ask", never "load"                                                               |
| Output    | `gtm.js?id=<ID>` from `https://www.googletagmanager.com`, then GA4 collection to `*.google-analytics.com` and `*.google.com`                                                                                                                                  |
| Output    | `window.artisynConsent` with `open()`, `withdraw()` and `choice()`, for the footer controls and the privacy page                                                                                                                                              |
| Output    | `GTM_CSP_SOURCES` (`@artisyn-harness/site-consent/csp`), the Google host list both page policies add when the ID is set (NFR-16, NFR-10)                                                                                                                      |
| Output    | `--artisyn-consent-height` on `<html>`: the banner's height in px while it shows, removed when it hides. It is a runtime measurement, not a design token. Web Explorer's modal backdrops read it with a `0px` fallback, so a dialog stays clear of the banner |
| Guarantee | Zero requests to Google before Accept, after Decline and on a page view whose URL has `giscus` (NFR-S6)                                                                                                                                                       |
| Guarantee | Before `gtm.js`, the `dataLayer` holds `gtm.blocklist` (`customScripts`, `customPixels`, `nonGooglePixels`, `nonGoogleScripts`, `nonGoogleIframes`), then consent defaults that deny every Ads signal                                                         |
| Guarantee | Withdrawal deletes `_ga` and `_ga_*` on `/artisyn-implementation-harness/` only, as host-only and parent-domain cookies. Other DataArt sites on `dataart.github.io` keep their cookies                                                                        |

## Tag Manager container rules

The code relies on these settings of the Tag Manager container and the GA4 property. They live in the GTM console and GA4 admin, not in git.

| Rule                                                                                            | What relies on it                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Built-in Google tags only: no Custom HTML tags, Custom JavaScript variables or Custom Templates | The `dataLayer` blocklist refuses them. There is no allowlist, because the GA4 tag types of the upgraded Google tag are not class `google`. Custom JavaScript variables would also need `'unsafe-eval'`, which neither policy allows |
| The GA4 tag sets `cookie_path` to `/artisyn-implementation-harness/`                            | Withdrawal deletes GA cookies on that path only                                                                                                                                                                                      |
| The GA4 data stream redacts the `giscus` query parameter                                        | A second layer behind the loader's `giscus` skip (NFR-10)                                                                                                                                                                            |
| Google Signals and Ads features stay off                                                        | Both policies allow only Google's hosts for GA without Ads features, and the consent defaults deny every Ads signal                                                                                                                  |
| A hostname include rule for `dataart.github.io`                                                 | Local `dev` builds carry the real ID from `.env.dev`, so an Accept on `localhost` reaches the same property                                                                                                                          |

## Change path and rollback

Tag Manager container changes are a documented exception to the git delivery path (decided 2026-12-29). A publish in the GTM console reaches production with no pull request, CI run or review, and a git revert does not undo it.

| Change                           | Path                                                                                                                                                                                                    | Rollback                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Tag Manager container            | Publish a new version in the GTM console. GTM version history is the audit trail                                                                                                                        | Publish the previous version in GTM            |
| Analytics on or off for the site | Set or unset `NEXT_PUBLIC_GTM_ID` in the `web` environment, then push a commit that touches the site. `deploy-web.yml` builds affected projects only, so the variable alone redeploys nothing (NFR-OE1) | Revert the variable, then a site-touching push |

GTM publishers and GA4 admins are a trusted actor, with 2-step verification on their Google accounts (NFR-S3, NFR-S4 in [Security](<../Non-Functional Concerns/Well Architected/Security.md>)).

## Technology

| Component    | Choice                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Tag manager  | Tag Manager container (web), loaded as one `gtm.js` `src` script. No inline snippet and no `<noscript>` iframe     |
| Measurement  | GA4 through the built-in Google tag                                                                                |
| Consent mode | Google's basic consent mode: no tag loads before the visitor answers                                               |
| Consent code | `libs/site-consent` (`@artisyn-harness/site-consent`): framework-free TypeScript, no runtime dependencies, private |

## Constraints

- No infrastructure, server or database of our own. Google owns the runtime and the stored measurement data.
- GitHub Pages serves static files, so there is no per-response nonce. The loader creates a `src`-only script, so no inline hash is needed either.
- The consent key sits in storage shared with other sites on the GitHub Pages owner host, which can write it. This is part of the accepted shared-origin risk (NFR-16).
- The e2e run stubs `gtm.js`. The developer checks real Google traffic under the page policies on the live site after deploy (NFR-16).
- Both apps' policies take the Google hosts from one list, `GTM_CSP_SOURCES`, so they cannot drift.
- Siblings: [Web Explorer](Web%20Explorer.md) serves `/privacy/`, and [Web Docs](Web%20Docs.md) links it. [Discuss](Discuss.md) is the other view-time third party.

## Key paths

| Path                                                       | Purpose                                                  |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| `libs/site-consent/`                                       | The consent library, bundled by both apps                |
| `apps/web-explorer/src/components/ConsentManager.tsx`      | Starts consent on every Web Explorer page                |
| `apps/web-explorer/src/views/privacy/`                     | The `/privacy/` page and its **Withdraw consent** button |
| `apps/web-docs/.vitepress/theme/index.ts`                  | Starts consent on every Web Docs page                    |
| `docs/System Architecture (LLD)/Analytics/00. Overview.md` | Implementation detail                                    |
