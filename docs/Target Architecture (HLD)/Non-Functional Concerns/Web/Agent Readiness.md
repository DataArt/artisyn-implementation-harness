---
id: 1d72ae7a
type: NFR Interface
title: Agent Readiness — NFR Interface
description: NFR interface — what an Agent Readiness concern doc must answer about AI agents and crawlers using the web front end, with sourced default targets
tags: [NFR interface, non-functional concerns, Web, Agent Readiness]
generated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
updated: { by: artisyn-harness/4.7, at: 2026-12-08T00:01:22Z }
---

# Agent Readiness — NFR Interface

## Purpose

How well AI agents and crawlers can find, read and act on the web front end. It
follows the shared contract in [NFR Intent](<../../../Engineering Guide/Documentation/05 NFR Intent.md>).

## Must answer

- Can a client that runs no JavaScript read the main content of each public page?
- Which paths may crawlers and agents visit, and which are off limits?
- How do agents find the pages that matter (sitemap, `llms.txt`)?
- Do pages carry clear titles, headings, descriptions and structured data?
- Which actions should agents be able to take, and through which interface?
- How are agent actions limited, authenticated and logged?

## Applies when

The project has a web front end and the team confirmed the Web group at launch. The
action targets apply only where agents are meant to act on the site.

## Default targets

Every default is a proposal. Confirm or edit each one for the front end before
publishing. `llms.txt` and WebMCP are young proposals. Check their current status
before you commit to them.

| Target            | Default                                                    | Unit / conditions                                  | Source                                                                         |
| ----------------- | ---------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------ |
| Pre-rendered HTML | Main content present in the HTML response                  | Every public page, fetched without running scripts | [web.dev: Rendering on the Web](https://web.dev/articles/rendering-on-the-web) |
| Crawl rules       | A valid `robots.txt` that states agent and crawler access  | Site root, reviewed when paths change              | [RFC 9309: Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309)  |
| Sitemap           | An XML sitemap that lists every public page                | Updated on each deploy                             | [Sitemaps protocol](https://www.sitemaps.org/protocol.html)                    |
| `llms.txt`        | A `/llms.txt` that summarizes the site and links key pages | Site root, Markdown, kept in step with the sitemap | [llms.txt](https://llmstxt.org/)                                               |
| Agent actions     | Site actions exposed as WebMCP tools with clear schemas    | Only where agents act, each tool scoped and logged | [WebMCP](https://github.com/webmachinelearning/webmcp)                         |

## Verification

- Fetch each public page without JavaScript and confirm the main content is there.
- Validate `robots.txt` and the sitemap. Check that each sitemap URL returns 200.
- Check that `/llms.txt` exists and that its links resolve.
- For each WebMCP tool, call it from a test agent. Confirm its schema, its
  permission check and its log entry.

## Tradeoffs

- Pre-rendering costs build time and needs a cache plan for changing content.
- Opening pages and actions to agents increases traffic and abuse risk. Rate limits
  and authentication matter more.
- Young standards may change. Keep the files small so they are cheap to update.
