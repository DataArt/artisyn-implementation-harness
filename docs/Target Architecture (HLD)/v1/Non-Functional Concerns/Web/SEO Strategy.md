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
    search console,
    web-explorer,
    web-docs,
  ]
generated: { by: process:docs-writer, at: 2026-12-29T19:00:00Z }
updated: { by: process:docs-writer, at: 2026-12-29T19:00:00Z }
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

    subgraph LIVE["Indexed pages today"]
        HOME["/"]:::pages
        WHAT["/harness/what-is-an-ai-agent-harness/"]:::pages
        HUB["/harness/"]:::pages
        STACK["/harness/stack/"]:::pages
        SDLC["/harness/sdlc/"]:::pages
        CLOUD["/harness/cloud-agents/"]:::pages
        TOPO["/cookbook/context-topology/"]:::pages
        CTX["/cookbook/team-adoption-path/context/"]:::pages
        KF["/cookbook/knowledge-flow/"]:::pages
        GS["/get-started/"]:::pages
        CASES["/cookbook/case/dogfood/\n/cookbook/case/migration/"]:::pages
        TAP["/cookbook/team-adoption-path/"]:::pages
        ADOPT["/cookbook/case/adoption/"]:::pages
    end

    subgraph PLANNED["Target pages, not built"]
        HOWTO["How to build an AI harness"]:::target
        AGENTS["AGENTS.md and CLAUDE.md practices"]:::target
        TOOLS["Claude Code, Codex, Copilot pages"]:::target
        MEASURE["Measurement guide"]:::target
    end

    C1 --> HOME & WHAT & HUB & STACK
    C2 --> TOPO & CTX & KF
    C3 --> SDLC
    C4 --> GS & CASES
    C4 -.-> HOWTO & AGENTS & TOOLS
    C5 --> CLOUD
    C7 --> TAP & ADOPT
    C7 -.-> MEASURE
    C6 -.-> HUB

    classDef source fill:#DBEAFE,stroke:#1D4ED8,color:#172554
    classDef pages fill:#CFFAFE,stroke:#67E8F9,color:#0E7490
    classDef target fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
    style LIVE fill:#ECFEFF,stroke:#67E8F9,color:#0E7490
    style PLANNED fill:#F8FAFC,stroke:#64748B,stroke-dasharray:5 3,color:#334155
```

Cluster P2 Agent governance and quality has no dedicated page. The landing page and the AI SDLC page cover it in visible copy only.

## Market terms

The site uses the names the market already uses. Each name has a public source.

| Term                | Source                                                                                                                                                                                                                       | Use on the site                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Harness engineering | OpenAI, Ryan Lopopolo, [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/), 11 Feb 2026                                                                           | Harness section hub, landing page                                                   |
| Harness             | Birgitta Böckeler (Thoughtworks), [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html), 2 Apr 2026: "everything in an AI agent except the model itself" | What is an AI agent harness page                                                    |
| Context engineering | Anthropic Applied AI, [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), 29 Sep 2025                                                          | Context topology page, Team Adoption Path context                                   |
| Context topology    | The project author's Medium article already appears in Google results for it                                                                                                                                                 | `/cookbook/context-topology/` is the canonical page. The Medium article links to it |

Google shows these "People also search for" queries for "AI harness" (observed 2026-12-29):

| Related query          | Related query             |
| ---------------------- | ------------------------- |
| What is harness in AI  | Open-source agent harness |
| AI harness vs agent    | Harness agent             |
| AI harness example     | AI harness architecture   |
| Agent harness tutorial | Agent harness framework   |

## Keyword clusters

Priority is a relevance judgement, not measured search volume. Search Console query data replaces it at the first review (see Review cadence).

| Priority | Cluster                      | Keywords                                                                                                                                                                                       |
| -------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | Harness engineering          | harness engineering, AI harness, engineering harness, agent harness, AI coding harness, open-source AI harness, harness architecture                                                           |
| P1       | Context engineering          | context engineering, context topology, context engineering for coding agents, AI context management, repository context, context engineering vs prompt engineering, agent knowledge management |
| P1       | AI SDLC                      | AI SDLC, agentic SDLC, AI-driven development lifecycle, ADLC, AI-native software development, AI-assisted software engineering                                                                 |
| P1       | Practical implementation     | how to build an AI harness, agent harness tutorial, harness engineering example, Claude Code harness, Codex harness, GitHub Copilot workflow, AGENTS.md best practices                         |
| P2       | AI software factory          | AI software factory, agentic software factory, agent-first software engineering, autonomous software engineering                                                                               |
| P2       | Agent governance and quality | AI coding agent governance, AI agent guardrails, human-in-the-loop software development, AI code verification                                                                                  |
| P2       | AI adoption and productivity | AI adoption in software engineering, enterprise AI coding adoption, AI developer productivity, measuring AI coding productivity, DORA metrics for AI                                           |

## Search intent map

Each indexed page owns one primary query, so no two pages compete for it. The title template appends " | Implementation Harness". The landing title is absolute.

| Intent          | Primary query                                | Page                                    | Title                                                                       |
| --------------- | -------------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------- |
| Explore         | open-source agent harness                    | `/`                                     | Implementation Harness — open-source AI agent harness for engineering teams |
| Learn / Compare | what is an AI harness; AI harness vs agent   | `/harness/what-is-an-ai-agent-harness/` | What is an AI agent harness?                                                |
| Understand      | harness engineering; AI harness architecture | `/harness/`                             | Harness engineering for AI coding agents                                    |
| Compare         | AI harness vs agent                          | `/harness/stack/`                       | The agentic stack: AI harness, coding agent, model                          |
| Understand      | AI SDLC, ADLC                                | `/harness/sdlc/`                        | AI SDLC: the AI-native software development lifecycle                       |
| Understand      | AI software factory                          | `/harness/cloud-agents/`                | From local AI agents to a software factory                                  |
| Learn           | context topology                             | `/cookbook/context-topology/`           | Context topology: context engineering for coding agents                     |
| Learn           | context engineering vs prompt engineering    | `/cookbook/team-adoption-path/context/` | Context engineering vs prompt engineering                                   |
| Implement       | agent harness tutorial                       | `/get-started/`                         | How to set up an AI engineering harness                                     |
| Adopt           | AI adoption in software engineering          | `/cookbook/team-adoption-path/`         | AI adoption roadmap for software engineering teams                          |
| Adopt / Measure | enterprise AI coding adoption                | `/cookbook/case/adoption/`              | Enterprise AI coding adoption: a case study                                 |
| Evaluate        | AI harness examples                          | `/cookbook/case/dogfood/`               | Dogfooding: an AI agent harness built with itself                           |
| Evaluate        | AI harness examples                          | `/cookbook/case/migration/`             | Migration case: Vite to Next.js                                             |
| Learn           | agent knowledge management                   | `/cookbook/knowledge-flow/`             | Knowledge Flow: AI agent knowledge management                               |
| Learn           | none                                         | `/cookbook/operational-graph/`          | Operational Graph: a docs knowledge graph for agents                        |

Two queries map to two pages each. For "AI harness vs agent", the What is page owns the definition and the agentic stack page owns the layer comparison. For "AI harness examples", each case page shows a different example. Comparison pages `/harness/vs/<slug>/` stay `noindex` until each tool is researched.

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
| NFR-SEO1 | Every indexed Web Explorer page has one primary keyword from the intent map. No two pages share a primary keyword. The two split queries in the intent map are the exceptions                                                                                                                                                                             | P1       |
| NFR-SEO2 | Titles and descriptions live only in the route registry (`apps/web-explorer/src/routes.ts`). The keyword comes first in the title, because Google truncates title links to the device width ([title links](https://developers.google.com/search/docs/appearance/title-link)). The title template is `%s \| Implementation Harness` (`src/app/layout.tsx`) | P1       |
| NFR-SEO3 | Every indexed page has exactly one H1 in the static HTML. H1s stay editorial; titles and descriptions carry the keyword. The keyword also appears in visible copy and in internal link text                                                                                                                                                               | P1       |
| NFR-SEO4 | The landing H1 is "AI engineering harness. Structured by design." The hero copy says open source and names Claude Code, Codex and GitHub Copilot                                                                                                                                                                                                          | P1       |
| NFR-SEO5 | `<site>/sitemap-index.xml` is submitted in Google Search Console. A project subpath cannot serve the origin-root `robots.txt`, so submission is the discovery path (see [Agent Readiness](<Agent Readiness.md>) NFR-AR1)                                                                                                                                  | P1       |
| NFR-SEO6 | Off-site links point to the matching page: the GitHub repo README, About and topics; the context topology Medium article; LinkedIn posts; the DataArt blog; curated lists such as awesome-claude-code                                                                                                                                                     | P2       |

`<meta name="keywords">` stays in the route registry, but it is no lever. Google does not use it ([Google blog, 2009](https://developers.google.com/search/blog/2009/09/google-does-not-use-keywords-meta-tag)). No effort goes into it.

A new subpath site starts with low authority. So backlinks (NFR-SEO6) carry the most weight after the on-page rules.

## Verification

| ID       | Method                                                                                                                                  | Pass criteria                                                                      |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| NFR-SEO1 | Compare the route registry with the intent map at each review                                                                           | Each indexed page maps to one row; no duplicate primary keyword                    |
| NFR-SEO2 | Inspect `src/routes.ts` and `src/app/layout.tsx`; the metadata gate in `check-site.mjs` checks every title and description is non-empty | Titles start with the keyword; no title or description is set outside the registry |
| NFR-SEO3 | Count `<h1` in each indexed page's exported `out/<route>/index.html`. No build gate checks this                                         | Exactly one H1 per indexed page in the exported HTML                               |
| NFR-SEO4 | Read the exported `out/index.html`                                                                                                      | The H1 text and the hero copy match the requirement                                |
| NFR-SEO5 | Search Console, Sitemaps report                                                                                                         | `sitemap-index.xml` shows as read with both child sitemaps                         |
| NFR-SEO6 | Search Console, Links report                                                                                                            | Each listed source links the matching page                                         |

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

| Step       | When                         | Input                                                           | Output                                                                                 |
| ---------- | ---------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| First read | 2 to 4 weeks after a release | Search Console queries per page                                 | Measured priorities replace the relevance judgement                                    |
| Review     | Monthly                      | Search Console impressions, clicks, position; GA4 landing pages | Retitle pages with impressions and no clicks; move a keyword when the wrong page ranks |
