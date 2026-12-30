---
id: 985330d3
type: Non-Functional Requirements
title: SEO Strategy
description: 'Search-visibility strategy for Web Explorer and Web Docs: keyword clusters, one keyword per page and Search Console review'
tags:
  [
    nfr,
    seo,
    search visibility,
    keyword clusters,
    harness engineering,
    context engineering,
    context topology,
    concepts,
    blog,
    search console,
    web-explorer,
    web-docs,
  ]
generated: { by: process:docs-writer, at: 2026-12-29T19:00:00Z }
updated: { by: process:dev-implement, at: 2026-12-30T16:26:12Z }
---

# SEO Strategy

Each indexed page targets one primary keyword from the terms people use for AI coding-agent engineering. The goal is that teams looking for an engineering harness find the open-source Implementation Harness on Google. Technical crawlability (pre-rendered HTML, metadata, sitemaps, `llms.txt`) lives in [Agent Readiness](<Agent Readiness.md>). This doc owns what the pages rank for. It follows the [NFR Intent](<../../../../Engineering Guide/Documentation/05 NFR Intent.md>) contract.

## Scope

These rules govern Web Explorer and Web Docs at `https://dataart.github.io/artisyn-implementation-harness/`, a GitHub Pages project subpath. The site is public. The readers are Google Search and the people who search it.

```mermaid
flowchart LR
    C1["P1 Harness engineering"]:::source
    C2["P1 Context engineering"]:::source
    C3["P1 AI SDLC"]:::source
    C4["P1 Practical implementation"]:::source
    C5["P2 AI software factory"]:::source
    C6["P2 Agent governance and quality"]:::source
    C7["P2 AI adoption and productivity"]:::source
    C8["P2 AI engineering blog"]:::source

    subgraph LIVE["Indexed pages that own a query"]
        HOME["/"]:::pages
        HE["/concepts/harness-engineering/"]:::pages
        WHAT["/concepts/what-is-an-ai-agent-harness/"]:::pages
        STACK["/concepts/agentic-stack/"]:::pages
        HUB["/harness/"]:::pages
        PVC["/concepts/prompt-vs-context-vs-harness-engineering/"]:::pages
        TOPOC["/concepts/context-topology/"]:::pages
        TOPO["/cookbook/context-topology/"]:::pages
        TAPC["/cookbook/team-adoption-path/context/"]:::pages
        KF["/harness/knowledge-flow/"]:::pages
        ADLC["/concepts/adlc/"]:::pages
        GS["/get-started/"]:::pages
        CASES["/cookbook/case/dogfood/\n/cookbook/case/migration/"]:::pages
        PATH["/cookbook/path-to-ai-software-factory/"]:::pages
        HO["/concepts/human-ownership/"]:::pages
        POST["/blog/rethinking-the-unit-of-work-in-the-age-of-ai/"]:::pages
        TAP["/cookbook/team-adoption-path/"]:::pages
        ADOPT["/cookbook/case/adoption/"]:::pages
        BLOG["/blog/"]:::pages
    end

    subgraph PLANNED["Target pages, not built"]
        HOWTO["How to build an AI harness"]:::target
        AGENTS["AGENTS.md and CLAUDE.md practices"]:::target
        TOOLS["Claude Code, Codex, Copilot pages"]:::target
        MEASURE["Measurement guide"]:::target
    end

    C1 --> HOME & HE & WHAT & STACK & HUB
    C2 --> PVC & TOPOC & TOPO & TAPC & KF
    C3 --> ADLC
    C4 --> GS & CASES
    C4 -.-> HOWTO & AGENTS & TOOLS
    C5 --> PATH
    C6 --> HO & POST
    C7 --> TAP & ADOPT
    C7 -.-> MEASURE
    C8 --> BLOG

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef target fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
    style LIVE fill:#ECFEFF,stroke:#67E8F9,color:#0E7490
    style PLANNED fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
```

::: details Text version

Each query cluster maps to the indexed pages that own its query. Target pages are not built yet.

- P1 Harness engineering: `/`, `/concepts/harness-engineering/`, `/concepts/what-is-an-ai-agent-harness/`, `/concepts/agentic-stack/`, `/harness/`.
- P1 Context engineering: `/concepts/prompt-vs-context-vs-harness-engineering/`, `/concepts/context-topology/`, `/cookbook/context-topology/`, `/cookbook/team-adoption-path/context/`, `/harness/knowledge-flow/`.
- P1 AI SDLC: `/concepts/adlc/`.
- P1 Practical implementation: `/get-started/`, `/cookbook/case/dogfood/`, `/cookbook/case/migration/`. Target pages: "How to build an AI harness", "AGENTS.md and CLAUDE.md practices" and "Claude Code, Codex, Copilot pages".
- P2 AI software factory: `/cookbook/path-to-ai-software-factory/`.
- P2 Agent governance and quality: `/concepts/human-ownership/`, `/blog/rethinking-the-unit-of-work-in-the-age-of-ai/`.
- P2 AI adoption and productivity: `/cookbook/team-adoption-path/`, `/cookbook/case/adoption/`. Target page: Measurement guide.
- P2 AI engineering blog: `/blog/`.

:::

Cluster P2 Agent governance and quality is held by the Human Ownership concept page and the first blog post.

## Market terms

The site uses the names the market already uses. Each name has a public source.

| Term                | Source                                                                                                                                                                                                                       | Use on the site                                                                                                                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Harness engineering | OpenAI, Ryan Lopopolo, [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/), 11 Feb 2026                                                                           | Harness Engineering concept page, landing page                                                                                                                                                                                                   |
| Harness             | Birgitta Böckeler (Thoughtworks), [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html), 2 Apr 2026: "everything in an AI agent except the model itself" | What is an AI agent harness page                                                                                                                                                                                                                 |
| Context engineering | Anthropic Applied AI, [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), 29 Sep 2025                                                          | Prompt vs context vs harness engineering page, Context Topology concept page                                                                                                                                                                     |
| Context topology    | The project author's Medium article already appears in Google results for it                                                                                                                                                 | `/concepts/context-topology/` is the canonical page since 2026-12-30. `/cookbook/context-topology/` stays live as the worked example. The Medium article links the cookbook page today; re-point it to the concept page, the new canonical owner |

Google shows these "People also search for" queries for "AI harness" (observed 2026-12-29):

| Related query          | Related query             |
| ---------------------- | ------------------------- |
| What is harness in AI  | Open-source agent harness |
| AI harness vs agent    | Harness agent             |
| AI harness example     | AI harness architecture   |
| Agent harness tutorial | Agent harness framework   |

## Keyword clusters

Priority is a relevance judgement, not measured search volume. Search Console query data replaces it at the first review (see Review cadence).

| Priority | Cluster                      | Keywords                                                                                                                                                                                                                 |
| -------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1       | Harness engineering          | harness engineering, AI harness, engineering harness, agent harness, AI coding harness, open-source AI harness, harness architecture, AI agent harness features                                                          |
| P1       | Context engineering          | context engineering, context topology, context engineering for coding agents, AI context management, repository context, context engineering vs prompt engineering, agent knowledge management, context topology example |
| P1       | AI SDLC                      | AI SDLC, agentic SDLC, AI-driven development lifecycle, ADLC, AI-native software development, AI-assisted software engineering                                                                                           |
| P1       | Practical implementation     | how to build an AI harness, agent harness tutorial, harness engineering example, Claude Code harness, Codex harness, GitHub Copilot workflow, AGENTS.md best practices                                                   |
| P2       | AI software factory          | AI software factory, agentic software factory, agent-first software engineering, autonomous software engineering                                                                                                         |
| P2       | Agent governance and quality | AI coding agent governance, AI agent guardrails, human-in-the-loop software development, AI code verification, human ownership                                                                                           |
| P2       | AI adoption and productivity | AI adoption in software engineering, enterprise AI coding adoption, AI developer productivity, measuring AI coding productivity, DORA metrics for AI                                                                     |
| P2       | AI engineering blog          | AI engineering blog                                                                                                                                                                                                      |

## Search intent map

Each indexed page owns one primary query, so no two pages compete for it. The title template appends " | Implementation Harness". The landing title is absolute.

| Intent          | Primary query                              | Page                                                  | Title                                                                       |
| --------------- | ------------------------------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------- |
| Explore         | open-source agent harness                  | `/`                                                   | Implementation Harness — open-source AI agent harness for engineering teams |
| Understand      | harness engineering                        | `/concepts/harness-engineering/`                      | Harness engineering: designing the system around a coding agent             |
| Learn / Compare | what is an AI harness; AI harness vs agent | `/concepts/what-is-an-ai-agent-harness/`              | What is an AI agent harness?                                                |
| Compare         | AI harness vs agent                        | `/concepts/agentic-stack/`                            | The agentic stack: AI harness, coding agent, model                          |
| Evaluate        | AI agent harness features                  | `/harness/`                                           | AI agent harness features: Implementation Harness, feature by feature       |
| Compare         | context engineering vs prompt engineering  | `/concepts/prompt-vs-context-vs-harness-engineering/` | Prompt engineering vs context engineering vs harness engineering            |
| Learn           | context topology                           | `/concepts/context-topology/`                         | Context topology: how project context is shaped and owned                   |
| Implement       | context topology example                   | `/cookbook/context-topology/`                         | Context topology in practice: shape your repositories before you launch     |
| Understand      | AI SDLC, ADLC                              | `/concepts/adlc/`                                     | AI SDLC: the AI-native software development lifecycle                       |
| Understand      | AI software factory                        | `/cookbook/path-to-ai-software-factory/`              | The path to an AI software factory: from one local agent to cloud agents    |
| Understand      | human-in-the-loop software development     | `/concepts/human-ownership/`                          | Human ownership in agentic engineering: human-in-the-loop that holds        |
| Implement       | agent harness tutorial                     | `/get-started/`                                       | How to set up an AI engineering harness                                     |
| Adopt           | AI adoption in software engineering        | `/cookbook/team-adoption-path/`                       | AI adoption roadmap for software engineering teams                          |
| Learn           | repository context                         | `/cookbook/team-adoption-path/context/`               | Context in the repository: the main asset, not prompts                      |
| Adopt / Measure | enterprise AI coding adoption              | `/cookbook/case/adoption/`                            | Enterprise AI coding adoption: a case study                                 |
| Evaluate        | AI harness examples                        | `/cookbook/case/dogfood/`                             | Dogfooding: an AI agent harness built with itself                           |
| Evaluate        | AI harness examples                        | `/cookbook/case/migration/`                           | Migration case: Vite to Next.js                                             |
| Learn           | agent knowledge management                 | `/harness/knowledge-flow/`                            | Knowledge Flow: AI agent knowledge management                               |
| Learn           | none                                       | `/harness/operational-graph/`                         | Operational Graph: a docs knowledge graph for agents                        |
| Read            | AI engineering blog                        | `/blog/`                                              | AI engineering blog: notes on harness engineering and human ownership       |
| Read            | AI code verification                       | `/blog/rethinking-the-unit-of-work-in-the-age-of-ai/` | Rethinking the Unit of Work in the Age of AI                                |

Two queries map to two pages each. For "AI harness vs agent", the What is page owns the definition and the agentic stack page owns the layer comparison. For "AI harness examples", each case page shows a different example. Comparison pages `/harness/vs/<slug>/` stay `noindex` until each tool is researched.

The Concepts placeholders stay `noindex` until their articles are written. Indexed, `/concepts/ai-harness-vs-agent-vs-framework/` would be a third page for "AI harness vs agent". `/concepts/ai-software-factory/` would compete with the Cookbook page that holds "AI software factory".

Five pages changed on 2026-12-30 have titles that do not start with their primary query. They keep their editorial titles, an exception to NFR-SEO2 accepted on 2026-12-30:

| Page                                                  | Title starts                                           | Primary query                             |
| ----------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------- |
| `/concepts/human-ownership/`                          | Human ownership in agentic engineering…                | human-in-the-loop software development    |
| `/cookbook/path-to-ai-software-factory/`              | The path to an AI software factory…                    | AI software factory                       |
| `/blog/rethinking-the-unit-of-work-in-the-age-of-ai/` | Rethinking the Unit of Work in the Age of AI           | AI code verification                      |
| `/cookbook/team-adoption-path/context/`               | Context in the repository: the main asset, not prompts | repository context                        |
| `/concepts/prompt-vs-context-vs-harness-engineering/` | Prompt engineering vs context engineering…             | context engineering vs prompt engineering |

Older pages also have editorial titles. The landing `/` has the absolute title "Implementation Harness — open-source AI agent harness…" for "open-source agent harness". The Team Adoption Path hub is "AI adoption roadmap for software engineering teams" for "AI adoption in software engineering". `/get-started/`, `/cookbook/case/dogfood/`, `/cookbook/case/migration/`, `/harness/knowledge-flow/` and `/concepts/agentic-stack/` are editorial too.

Some indexed pages own no primary query: the Team Adoption Path topics other than `/context/`, `/onboarding/solution-design-protocol/`, `/agents/`, `/privacy/` and `/harness/operational-graph/`. NFR-SEO1 exempts them.

The Concepts section took three queries from older pages on 2026-12-30. The Harness hub gave up "harness engineering" and now owns "AI agent harness features". The Team Adoption Path topic `/cookbook/team-adoption-path/context/` gave up "context engineering vs prompt engineering". Its title is now "Context in the repository: the main asset, not prompts". `/cookbook/context-topology/` gave up "context topology" and now owns "context topology example". The Harness hub also gave up "AI harness architecture"; no page owns it. The What is page covers it in visible copy and is its natural owner later.

These target pages are approved but not built:

| Target                                 | Cluster                      | Primary query                                               |
| -------------------------------------- | ---------------------------- | ----------------------------------------------------------- |
| Tutorial beyond install                | Practical implementation     | how to build an AI harness                                  |
| AGENTS.md and CLAUDE.md best practices | Practical implementation     | AGENTS.md best practices                                    |
| Claude Code, Codex and Copilot pages   | Practical implementation     | Claude Code harness, Codex harness, GitHub Copilot workflow |
| Measurement guide                      | AI adoption and productivity | measuring AI coding productivity, DORA metrics for AI       |
| Web Docs title and description review  | All                          | one per Web Docs page                                       |

## Requirements

| ID       | Requirement                                                                                                                                                                                                                                                                                                                                               | Priority |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| NFR-SEO1 | Every indexed Web Explorer page has one primary keyword from the intent map. No two pages share a primary keyword. The two split queries in the intent map are the exceptions. Indexed pages listed under the intent map as owning no query are exempt                                                                                                    | P1       |
| NFR-SEO2 | Titles and descriptions live only in the route registry (`apps/web-explorer/src/routes.ts`). The keyword comes first in the title, because Google truncates title links to the device width ([title links](https://developers.google.com/search/docs/appearance/title-link)). The title template is `%s \| Implementation Harness` (`src/app/layout.tsx`) | P1       |
| NFR-SEO3 | Every indexed page has exactly one H1 in the static HTML. H1s stay editorial; titles and descriptions carry the keyword. The keyword also appears in visible copy and in internal link text                                                                                                                                                               | P1       |
| NFR-SEO4 | The landing H1 is "AI engineering harness. Structured by design." The hero copy says open source and names Claude Code, Codex and GitHub Copilot                                                                                                                                                                                                          | P1       |
| NFR-SEO5 | `<site>/sitemap-index.xml` is submitted in Google Search Console. A project subpath cannot serve the origin-root `robots.txt`, so submission is the discovery path (see [Agent Readiness](<Agent Readiness.md>) NFR-AR1)                                                                                                                                  | P1       |
| NFR-SEO6 | Off-site links point to the matching page: the GitHub repo README, About and topics; the context topology Medium article; LinkedIn posts; the DataArt blog; curated lists such as awesome-claude-code                                                                                                                                                     | P2       |

`<meta name="keywords">` stays in the route registry, but it is no lever. Google does not use it ([Google blog, 2009](https://developers.google.com/search/blog/2009/09/google-does-not-use-keywords-meta-tag)). No effort goes into it.

A new subpath site starts with low authority. So backlinks (NFR-SEO6) carry the most weight after the on-page rules.

No retired path redirects (see [Agent Readiness](<Agent Readiness.md>) NFR-18), so an off-site link to one lands on the 404 page. Re-point each such link to the page that now holds its content.

| Retired path                                                                          | Page that holds the content now                     |
| ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `/harness/stack/`, `/harness/vs/pi/`, `/harness/vs/glean/`, `/harness/agentic-stack/` | `/concepts/agentic-stack/`                          |
| `/harness/what-is-an-ai-agent-harness/`                                               | `/concepts/what-is-an-ai-agent-harness/`            |
| `/harness/sdlc/`                                                                      | `/concepts/adlc/`                                   |
| `/harness/cloud-agents/`                                                              | `/cookbook/path-to-ai-software-factory/`            |
| `/cookbook/knowledge-flow/`, `/docs-flow/`                                            | `/harness/knowledge-flow/`                          |
| `/cookbook/operational-graph/`                                                        | `/harness/operational-graph/`                       |
| `/cookbook/agents/`                                                                   | `/agents/`                                          |
| `/dogfood/`                                                                           | `/cookbook/case/dogfood/`                           |
| `/migration-case/`                                                                    | `/cookbook/case/migration/`                         |
| `/inside-the-loop/` and `/inside-the-loop/<slug>/`                                    | `/cookbook/team-adoption-path/` and its topic pages |

## Verification

| ID       | Method                                                                                                                                  | Pass criteria                                                                            |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| NFR-SEO1 | Compare the route registry with the intent map at each review                                                                           | Each indexed page maps to one row, except the exempt pages; no duplicate primary keyword |
| NFR-SEO2 | Inspect `src/routes.ts` and `src/app/layout.tsx`; the metadata gate in `check-site.mjs` checks every title and description is non-empty | Titles start with the keyword; no title or description is set outside the registry       |
| NFR-SEO3 | Count `<h1` in each indexed page's exported `out/<route>/index.html`. No build gate checks this                                         | Exactly one H1 per indexed page in the exported HTML                                     |
| NFR-SEO4 | Read the exported `out/index.html`                                                                                                      | The H1 text and the hero copy match the requirement                                      |
| NFR-SEO5 | Search Console, Sitemaps report                                                                                                         | `sitemap-index.xml` shows as read with both child sitemaps                               |
| NFR-SEO6 | Search Console, Links report                                                                                                            | Each listed source links the matching page                                               |

## Review cadence

Search Console measures rank; GA4 measures landings after consent. The cluster priorities change only with this data.

```mermaid
flowchart LR
    SHIP["Pages and titles ship"]:::pipe
    WAIT["2 to 4 weeks"]:::pipe
    GSC["Search Console\nPerformance, Queries\nimpressions, clicks, position per page"]:::gate
    GA4["GA4, consent-gated\nlanding pages"]:::gate
    REVIEW["Review intent map\nand cluster priorities"]:::source
    MONTH["Monthly"]:::pipe

    SHIP --> WAIT --> GSC --> REVIEW
    GA4 --> REVIEW
    REVIEW --> MONTH --> GSC

    classDef pipe fill:#FEF3C7,stroke:#B45309,color:#78350F
    classDef gate fill:#D1FAE5,stroke:#059669,color:#064e3b
    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
```

::: details Text version

1. Pages and titles ship.
2. Wait 2 to 4 weeks.
3. Read Search Console, Performance, Queries: impressions, clicks and position per page.
4. Review the intent map and cluster priorities, with Search Console and GA4 landing pages (consent-gated) as input.
5. Repeat monthly from step 3.

:::

| Step       | When                         | Input                                                           | Output                                                                                 |
| ---------- | ---------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| First read | 2 to 4 weeks after a release | Search Console queries per page                                 | Measured priorities replace the relevance judgement                                    |
| Review     | Monthly                      | Search Console impressions, clicks, position; GA4 landing pages | Retitle pages with impressions and no clicks; move a keyword when the wrong page ranks |
