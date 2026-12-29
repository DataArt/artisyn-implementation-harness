import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withMermaid } from 'vitepress-plugin-mermaid';
import { defineConfig } from 'vitepress';
import { scanSection } from './utils/sidebar';
import { HLD_VERSION } from './utils/constants';
import { registerContainers } from './utils/markdown-containers';
import { AGENT_INDEX_MAX_BYTES, SITE_ORIGIN, buildAgentIndex } from './utils/agent-index';
import { docsCsp } from './utils/analytics';
import { buildProjection, type WebDocsGraph } from '../../../scripts/ci/graph-json.mjs';

// GitHub Pages project-site URL shape: https://dataart.github.io/artisyn-implementation-harness/docs/
// Web Docs is served under the /docs/ subpath; web-portal composes it alongside
// Web Explorer (served at the project-site root) into one deploy artifact.
const base = '/artisyn-implementation-harness/docs/';
// The project-site root (Web Explorer), derived from `base`: the consent
// banner's GA cookie path and the shared /privacy/ page both live there.
if (!base.endsWith('/docs/'))
  throw new Error(`config: base ${base} must end in /docs/ for the site root to be derived`);
const siteRoot = base.slice(0, -'docs/'.length);
const gtmId = process.env.NEXT_PUBLIC_GTM_ID || '';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const graphFile = 'graph.json';
// The GraphExplorer data loader stores its build-time projection here
// (graphExplorer.data.ts), so buildEnd writes the same object the page embeds.
const GRAPH_KEY = Symbol.for('web-docs:graph');
const plainEnglishAsset = 'plain-english.json';
const installedRules = ['.agents/skills/dev/scripts', '.claude/skills/dev/scripts'].map(
  (directory) => `${directory}/${plainEnglishAsset}`
);
const canonicalRules = `skills/implementation-harness/canonical/skills/dev/scripts/${plainEnglishAsset}`;

export default withMermaid(
  defineConfig({
    title: 'Implementation Harness',
    description: 'AI-first engineering lifecycles',
    base,
    // sitemap.xml on every build. VitePress resolves each page path against the
    // hostname, so it is the whole docs root, base included (GH-64 addendum 01).
    sitemap: { hostname: `${SITE_ORIGIN}${base}` },
    head: [
      ['link', { rel: 'icon', type: 'image/png', href: `${base}favicon.png` }],
      [
        'meta',
        {
          'http-equiv': 'Content-Security-Policy',
          // The Google hosts are added only when the build has a container ID.
          content: docsCsp(gtmId),
        },
      ],
      [
        'meta',
        {
          name: 'keywords',
          content:
            'agent-skills, agent-skills-manager, agent-skills-tools, agentic-development, ai-assisted-development, ai-sdlc, ai-sdlc-framework, architecture-governance, coding-agents, context-engineering, context-engineering-framework, context-engineering-kit, developer-tools, developer-tools-ai-agent, engineering-workflows, implementation-harness, software-architecture, software-architecture-and-design, software-development-lifecycle',
        },
      ],
      // The Search Console meta, on every page, only when the variable is set
      // (the same variable Web Explorer reads).
      ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
        ? [
            [
              'meta',
              {
                name: 'google-site-verification',
                content: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
              },
            ] as [string, Record<string, string>],
          ]
        : []),
      // Applies the persisted sidebar/aside collapse state before hydration
      // (same pattern VitePress itself uses for dark mode) so returning
      // visitors don't see the panel flash open then collapse on load.
      [
        'script',
        { id: 'check-sidebar-collapse' },
        `(()=>{try{const d=document.documentElement;
          if(localStorage.getItem('vp-sidebar-collapsed')==='true')d.classList.add('sidebar-collapsed');
          if(localStorage.getItem('vp-aside-collapsed')==='true')d.classList.add('aside-collapsed');
        }catch(e){}})();`,
      ],
    ],

    srcDir: '../../docs',
    srcExclude: ['Stories/**'],

    // Writes graph.json: the Web Docs graph projection from the shared
    // read-only adapter (scripts/ci/graph-json.mjs). It is built from the docs
    // Markdown, the tracked edge file and the scope config, so nothing
    // generated sits in source control. It writes the projection the
    // GraphExplorer data loader stored, so the page and this file share one
    // revision; if the graph inputs changed during the build, the revisions
    // differ and the build fails. The adapter throws on a broken graph input,
    // which also fails the build.
    //
    // It also writes agent-index.json: a search index over the built pages that
    // Web Explorer's WebMCP search tool fetches from /docs/agent-index.json.
    async buildEnd(siteConfig) {
      const loaded = (globalThis as unknown as Record<symbol, WebDocsGraph | undefined>)[GRAPH_KEY];
      const current = buildProjection('web-docs', { dir: repoRoot });
      if (loaded && loaded.revision !== current.revision)
        throw new Error(
          `graph.json: the page was built with graph revision ${loaded.revision}, but the graph inputs now give ${current.revision}; rebuild`
        );
      const graph = loaded ?? current;
      fs.writeFileSync(path.join(siteConfig.outDir, graphFile), JSON.stringify(graph));

      // Publish the exact installed rules without exposing the provider directories.
      const rulesFile = [...installedRules, canonicalRules]
        .map((file) => path.resolve(siteConfig.srcDir, '..', file))
        .find((file) => fs.existsSync(file));
      if (!rulesFile) throw new Error('Cannot publish the Plain English rule JSON.');
      fs.copyFileSync(rulesFile, path.join(siteConfig.outDir, plainEnglishAsset));

      const { index, textCap } = buildAgentIndex(
        siteConfig.outDir,
        base,
        siteConfig.site.title,
        siteConfig.site.description,
        path.join(siteConfig.srcDir, 'public')
      );
      if (index.entries.length === 0)
        throw new Error('agent-index: no pages found in the build output');
      const empty = index.entries.filter((e) => !e.title || !e.text).map((e) => e.path);
      if (empty.length > 0)
        throw new Error(`agent-index: pages without a title or text: ${empty.join(', ')}`);
      const indexFile = path.join(siteConfig.outDir, 'agent-index.json');
      fs.writeFileSync(indexFile, JSON.stringify(index));
      const bytes = fs.statSync(indexFile).size;
      if (bytes > AGENT_INDEX_MAX_BYTES)
        throw new Error(`agent-index: ${bytes} bytes exceeds the ${AGENT_INDEX_MAX_BYTES} limit`);
      console.log(
        `agent-index: ${index.entries.length} entries, ${bytes} bytes, text cap ${textCap ?? 'none'}`
      );
    },

    // Raw HTML in markdown source is disabled — any <script>/<iframe>/event-handler
    // attribute pasted into docs/ (e.g. from a workshop transcript) renders as inert
    // text instead of executing in readers' browsers. Styled wrapper divs that used
    // to rely on raw HTML passthrough now go through the custom container above.
    markdown: {
      html: false,
      config(markdown) {
        registerContainers(markdown);
        const renderLink = markdown.renderer.rules.link_open;
        markdown.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
          const link = tokens[index];
          const href = link.attrGet('href');
          if (installedRules.some((file) => href === `../../../${file}`)) {
            link.attrSet('href', `/${plainEnglishAsset}`);
          }
          return renderLink
            ? renderLink(tokens, index, options, env, renderer)
            : renderer.renderToken(tokens, index, options);
        };
      },
    },

    themeConfig: {
      search: {
        provider: 'local',
      },

      socialLinks: [
        {
          icon: 'github',
          link: `https://github.com/${process.env.VITE_GITHUB_ORG}/${process.env.VITE_GITHUB_REPO}`,
        },
        { icon: 'linkedin', link: 'https://www.linkedin.com/company/dataart/posts/?feedView=all' },
        {
          icon: {
            svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><image href="${base}da-favicon.png" width="32" height="32"/></svg>`,
          },
          link: 'https://www.dataart.com/artisyn',
        },
      ],

      nav: [
        { text: 'Explore', link: '/Harness/01%20Explore/00%20Overview' },
        { text: 'Quick Start', link: '/Harness/02%20Quick%20Start/00%20Overview' },
        { text: 'Lifecycles', link: '/Harness/03%20Lifecycles/00%20Overview' },
        { text: 'Adoption', link: '/Harness/04%20Adoption/00%20Adoption%20Path' },
        { text: 'Principles', link: '/Harness/05%20Principles/00%20Overview' },
        { text: 'Roadmap', link: '/Harness/06%20Roadmap/00%20Overview' },
        { text: 'Operational Graph', link: '/Harness/07%20Operational%20Graph/00%20Overview' },
        { text: '🔒', link: '/Harness/08%20Security%20Scan/00%20Overview' },
        { text: 'Distribution', link: '/Harness/09%20Distribution/00%20Overview' },
      ],

      sidebar: {
        '/Target Architecture (HLD)/': scanSection(`Target Architecture (HLD)/${HLD_VERSION}`),
        '/System Architecture (LLD)/': scanSection('System Architecture (LLD)'),
        '/Engineering Guide/': scanSection('Engineering Guide'),
        '/Harness/00 The Story/': [
          { text: 'The Story', items: scanSection('Harness/00 The Story') },
        ],
        '/Harness/01 Explore/': [{ text: 'Explore', items: scanSection('Harness/01 Explore') }],
        '/Harness/02 Quick Start/': [
          { text: 'Quick Start', items: scanSection('Harness/02 Quick Start') },
        ],
        '/Harness/03 Lifecycles/': [
          { text: 'Lifecycles', items: scanSection('Harness/03 Lifecycles') },
        ],
        '/Harness/04 Adoption/': [{ text: 'Adoption', items: scanSection('Harness/04 Adoption') }],
        '/Harness/05 Principles/': [
          { text: 'Principles', items: scanSection('Harness/05 Principles') },
        ],
        '/Harness/06 Roadmap/': [{ text: 'Roadmap', items: scanSection('Harness/06 Roadmap') }],
        '/Harness/07 Operational Graph/': [
          { text: 'Operational Graph', items: scanSection('Harness/07 Operational Graph') },
        ],
        '/Harness/08 Security Scan/': [
          { text: '🔒 Security Scan', items: scanSection('Harness/08 Security Scan') },
        ],
        '/Harness/09 Distribution/': [
          { text: 'Distribution', items: scanSection('Harness/09 Distribution') },
        ],
        '/Harness/': [],
      },
    },

    vite: {
      // Build-time values for the consent banner and the footer links
      // (theme/index.ts, SiteFooter.vue). With no ID, `__GTM_ID__` is '' and
      // the consent code is dropped from the bundle.
      define: {
        __GTM_ID__: JSON.stringify(gtmId),
        __PRIVACY_URL__: JSON.stringify(`${siteRoot}privacy/`),
        __COOKIE_PATH__: JSON.stringify(siteRoot),
      },
      plugins: [
        {
          // The dev server serves graph.json the way the built site does, built
          // fresh from the graph inputs on each request, so the Graph Explorer
          // runs the same fetch-and-validate path in dev as in production.
          name: 'web-docs:dev-graph-json',
          apply: 'serve',
          configureServer(server) {
            server.middlewares.use((req, res, next) => {
              const pathname = (req.url ?? '').split('?')[0];
              if (pathname !== `${base}${graphFile}`) return next();
              try {
                const graph = buildProjection('web-docs', { dir: repoRoot });
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.setHeader('Cache-Control', 'no-store');
                res.end(JSON.stringify(graph));
              } catch (error) {
                server.config.logger.error(
                  `graph.json: ${error instanceof Error ? error.message : String(error)}`
                );
                res.statusCode = 500;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end('graph.json: the graph inputs are invalid; see the dev server log.');
              }
            });
          },
        },
      ],
      optimizeDeps: {
        // mermaid 11.x uses fastdom for DOM measurement batching; it's a UMD/CJS
        // module Vite's dependency scanner doesn't discover on its own (only
        // reached via mermaid's dynamically-loaded diagram chunks), so without
        // forcing it into the pre-bundle it's served raw and fails the browser's
        // ESM "no default export" check — recurs on every dep-cache invalidation
        // (e.g. adding a new dependency), not just a one-time stale-cache fluke.
        include: ['mermaid', 'fastdom', 'fastdom/extensions/fastdom-promised.js'],
      },
    },
  })
);
