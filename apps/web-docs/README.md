# web-docs

VitePress 1.x docs site serving `docs/` as this repo's documentation — the Harness itself,
Target Architecture (HLD), System Architecture (LLD), and Engineering Guide. Mermaid diagram
rendering included.

```mermaid
flowchart LR
    DOCS["📄 docs/\nmarkdown source"]
    SCAN["⚙️ scanSection()\nfilesystem sidebar"]
    VP["🖥️ VitePress build\n.vitepress/config.ts"]
    DIST["📦 .vitepress/dist/\nstatic output and plain-english.json"]
    PORTAL["Web Portal\napps/web-portal/dist/docs/"]
    PAGES["GitHub Pages\n/&lt;repo&gt;/docs/"]

    DOCS --> SCAN --> VP --> DIST --> PORTAL --> PAGES

    classDef content fill:#3B82F6,stroke:#1D4ED8,color:#fff
    classDef tooling fill:#F59E0B,stroke:#B45309,color:#000
    classDef hosting fill:#10B981,stroke:#047857,color:#fff
    class DOCS,DIST content
    class SCAN,VP tooling
    class PORTAL,PAGES hosting
```

## Targets

| Target      | Command                          | Output                           |
| ----------- | -------------------------------- | -------------------------------- |
| `serve`     | `yarn nx run web-docs:serve`     | Dev server → localhost:5173      |
| `build`     | `yarn nx run web-docs:build`     | `apps/web-docs/.vitepress/dist/` |
| `preview`   | `yarn nx run web-docs:preview`   | Preview production build         |
| `typecheck` | `yarn nx run web-docs:typecheck` | TypeScript check (no emit)       |
| `lint`      | `yarn nx run web-docs:lint`      | ESLint on `.vitepress/**`        |

The build emits `plain-english.json` beside the rendered pages. Web Portal packages it with the Docs output for GitHub Pages.

## Config

`.vitepress/config.ts` — sidebar auto-scanned via `scanSection()` at build time; numeric prefixes
stripped by `prettify()`. No config change needed when docs are added or removed.

`HLD_VERSION` in `config.ts` is the single variable to bump when a new Target Architecture version
is published.

## Run locally

```bash
yarn install
yarn nx run web-docs:serve    # → http://localhost:5173
```

`serve` and `build` run the `dev` configuration by default. Nx loads `.env.dev` by its naming rule when the file exists, so a fresh clone builds without it. Copy `.env.example` to `.env.dev` to set the site values. With `NEXT_PUBLIC_GTM_ID` set there, every page gets the consent banner, a footer with **Privacy** and **Cookie settings**, and the Google hosts in its CSP. Keep the ID out of `.env` and `.env.local`, which Nx loads in every configuration. The ID names the real Tag Manager container, so an Accept on `localhost` sends hits to the production GA4 property. Its `dataart.github.io` hostname include rule keeps them out of reports ([Analytics](<../../docs/Target Architecture (HLD)/v1/Containers/Analytics.md#tag-manager-container-rules>)).

The **Privacy** link and the **Cookie settings** fallback point at `/privacy/`, a Web Explorer page. Standalone `vitepress dev` and `preview` serve only Web Docs, so that link answers 404 there. Build `web-portal` to check it on the composed site. Both Privacy links carry `target="_self"`, so the VitePress router leaves the click to the browser for a full page load.

## Links

- Build and integration details are in [Web Docs LLD](<../../docs/System Architecture (LLD)/Web Docs/00. Overview.md>).
- Content structure, navigation and NFRs are in [Web Docs HLD](<../../docs/Target Architecture (HLD)/v1/Containers/Web Docs.md>).
- The consent banner and analytics design is in [Analytics HLD](<../../docs/Target Architecture (HLD)/v1/Containers/Analytics.md>).
- The comments integration design is in [Discuss HLD](<../../docs/Target Architecture (HLD)/v1/Containers/Discuss.md>).
- The comments theme components are in [Discuss LLD](<../../docs/System Architecture (LLD)/Discuss/00. Overview.md>).
