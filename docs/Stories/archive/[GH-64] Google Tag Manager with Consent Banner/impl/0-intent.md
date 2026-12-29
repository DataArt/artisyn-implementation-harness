---
type: Dev Intent
title: 'GH-64: Google Tag Manager with Consent Banner — Intent'
description: What GH-64 asks for, who it affects, its edges and the questions still open
tags: [dev-intent, web-explorer, web-docs, analytics, consent]
generated: { by: process:dev-context, at: 2026-12-29T08:45:00Z }
updated: { by: process:dev-context, at: 2026-12-29T08:45:00Z }
---

# GH-64: Google Tag Manager with Consent Banner — Intent

Ticket [GH-64](https://github.com/DataArt/artisyn-implementation-harness/issues/64), 2026-12-29. Sources: [2-report.md, Context Sources](2-report.md#context-sources).

## Problem

The site has no traffic measurement. The developer created a Google Analytics account and wants it to measure the whole site, Web Explorer and Web Docs, every page. They chose to load it through their Tag Manager container `GTM-WH742PJQ` rather than as a direct GA4 tag.

## What better looks like

- A visitor sees a consent banner and can accept or decline. The choice is remembered, and the visitor can change it later.
- After accept, Tag Manager loads, and the container's tags measure the visit.
- Before accept, and after decline, nothing loads from Google and no Google cookie is set.
- The site has a privacy page. It says what is measured, which cookies are set and how to withdraw, and links to the [DataArt Privacy Policy](https://www.dataart.com/dataart-privacy-policy) for the controller, contact and data-subject rights (developer, 2026-12-29).
- A visitor who accepted can withdraw consent at any time, as easily as they gave it. After withdrawal, Tag Manager no longer runs and the GA cookies are removed (developer asked for a "Consent withdrawal mechanism", 2026-12-29).
- Nothing breaks: the site's security policy reports no violations, and the accessibility, Lighthouse and bundle-size gates still pass.

## Who and what is affected

- Every visitor of the public site, on both apps.
- HLD containers: **Web Explorer** (`apps/web-explorer`) and **Web Docs** (`apps/web-docs`). **Web Portal** only composes their outputs and has no change of its own.
- The site's CI gates: Web Explorer's `check-site` policy gate and its e2e and Lighthouse runs.
- The `web` GitHub environment gains one build variable, the container ID. Unset means no banner and no loader.

## Out of scope

- Configuring tags inside the GTM container, the GA4 tag included. The developer does that in the GTM console.
- Ads features (Google Ads, Floodlight, remarketing).

## Constraints

- **The security requirement changes on purpose.** NFR-16 says the Web Explorer policy "names no third-party host" (decided 2026-11-22). The developer decided in chat, on 2026-12-29, to amend it for Tag Manager. The new policy must add only the Google hosts the container needs, and nothing else. The Web Docs policy (NFR-10's mitigation) must allow the same hosts.
- **No nonces.** GitHub Pages serves static files, so there is no per-response nonce, which is Google's recommended way to allow the GTM snippet. The policy can only use hashes and host sources.
- **Built-in tags only.** Under a policy without `'unsafe-eval'`, GTM's Custom JavaScript variables evaluate to `undefined`, and Custom HTML tags break. The container must hold built-in tags or Custom Templates only. The developer runs the container, so this is a rule for them, not code.
- **Consent first, no load before it.** This is what Google calls basic consent mode: tags are blocked until the visitor answers the banner (developer choice: banner, analytics after accept).
- **Shared origin.** Both apps are served from `dataart.github.io`, which other DataArt Pages sites share. Same-origin storage is already shared with them (NFR-16), and GA cookies set at that host would be too.
- Existing gates stay strict: one CSP meta per page, every inline script hashed, the WCAG baseline (NFR-A rows), the NFR-19 bundle budget, Lighthouse SEO 100.
- The site stays public, with no access gate (CLAUDE.md).

## Settled in the sign-off (developer, 2026-12-29)

1. **One choice for the whole site.** Both apps sit on the same origin, so a choice made on one applies on the other.
2. **"Cookie settings" link** in the footer of both apps reopens the banner.
3. **Build variable `NEXT_PUBLIC_GTM_ID`**, read by both apps, the same pattern as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
4. **Allowed Google hosts**, no Ads features and no GTM Preview: `www.googletagmanager.com` (scripts, images, connections), `*.google-analytics.com` (images, connections), `www.google.com` (connections).
5. **Privacy page and consent withdrawal**, instead of plain banner text only. See "What better looks like".

## Open questions

1. **Privacy page wording review.** The page will state only facts about this site and point to DataArt's policy for everything legal. DataArt's policy says it does not cover DataArt sites "that have their own data protection policy", and it names Usercentrics as DataArt's consent tool. Does DataArt's privacy team (privacy@dataart.com) need to review the page before it goes live? Default: the developer reviews it in the PR and decides.
