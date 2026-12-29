---
type: Implementation Plan
title: 'GH-64: Google Tag Manager with Consent Banner — Plan Addendum 01'
description: Scope addition during the Document stage — a sitemap for the Web Docs site, generated on every build
tags: [dev-plan, addendum, web-docs, sitemap, seo]
generated: { by: process:dev-plan, at: 2026-12-29T16:20:00Z }
updated: { by: process:dev-plan, at: 2026-12-29T16:20:00Z }
---

# GH-64: Plan Addendum 01 — Web Docs sitemap

| Field    | Value                                                                           |
| -------- | ------------------------------------------------------------------------------- |
| Ticket   | GH-64                                                                           |
| Plan     | [1-plan.md](1-plan.md) (unchanged)                                              |
| Added by | Developer, 2026-12-29, during the Document stage ("as addendum")                |
| Source   | [VitePress: Sitemap Generation](https://vitepress.dev/guide/sitemap-generation) |

## Solution

The developer added this to GH-64 while it was in the Document stage. VitePress builds `sitemap.xml` when the config sets `sitemap.hostname`. It resolves each page path against that hostname. Web Docs is served under a sub-path, so the hostname must be the whole docs root: `https://dataart.github.io/artisyn-implementation-harness/docs/`.

`agent-index.ts` already holds the origin as `SITE_ORIGIN`. It is exported, and `config.ts` builds the hostname from it plus `base`, so no new literal is added. The file is written to `.vitepress/dist/sitemap.xml` on every build, and Web Portal ships it at `<site>/docs/sitemap.xml`.

Only Markdown pages are listed: `docs/Stories/**` stays out, because `srcExclude` removes it, and `404.html` is not a page. There is no `lastmod`, because `lastUpdated` stays off, which would change the page UI. Container: Web Docs only.

## Acceptance Criteria

- [ ] `AC-15` — After `web-docs:build`, `.vitepress/dist/sitemap.xml` exists and lists one `<loc>` per built Markdown page (the same pages as `agent-index.json`). Every `<loc>` starts with `https://dataart.github.io/artisyn-implementation-harness/docs/`, and none contains `/Stories/`.
- [ ] `AC-16` — Every `<loc>` resolves to a built file in `dist` (path decoded, base stripped), and the composed `web-portal` output has `docs/sitemap.xml`.

## Steps

### Step 9 — Web Docs: sitemap generation

**Changes:**

- `apps/web-docs/.vitepress/utils/agent-index.ts`: export `SITE_ORIGIN`.
- `apps/web-docs/.vitepress/config.ts`: `sitemap: { hostname: \`${SITE_ORIGIN}${base}\` }`.

**Verification:**

> Run: `yarn nx run web-docs:build`, then a check over `.vitepress/dist`
> Expected: AC-15 and AC-16 hold; the build log shows "generating sitemap".
>
> Run: `yarn nx run-many -t test typecheck lint -p web-docs`, and `yarn nx run web-portal:build`
> Expected: pass; `apps/web-portal/dist/docs/sitemap.xml` exists.
