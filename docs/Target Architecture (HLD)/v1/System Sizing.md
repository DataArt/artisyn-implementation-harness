---
id: 79bf09c2
type: System Sizing
title: System Sizing
description: Capacity dimensions and targets for the public site
tags: [sizing, capacity, nfr]
generated: { by: process:okf-migration, at: 2026-08-17T23:37:37Z }
updated: { by: process:dev-test, at: 2026-12-08T01:06:04Z }
---

# System Sizing

_The site is public, so its potential audience is unbounded; no formal capacity targets defined._

| Dimension        | Target           | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Concurrent users | ~10              | Current planning assumption, not an access restriction — the site is publicly reachable with no auth boundary                                                                                                                                                                                                                                                                                                                                                                                             |
| Traffic pattern  | Bursty           | Irregular; peaks on workshop days                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Data storage     | < 100 MB         | Static site content only — excludes giscus/GitHub Discussions comment data, hosted externally on GitHub. Includes the build-time operational graph JSON: Web Docs's `docs/graph.json` (~280 KB raw observed at 250 docs) and Web Explorer's operational graph data (~60 KB raw, bundled into the Operational Graph page); both grow with doc and edge count. Hard ceiling: the published site stays ≤ 1 GB, gated in CI at 900 MB ([NFR-17](Non-Functional%20Concerns/Well%20Architected/Reliability.md)) |
| Response time    | See NFR-WP1..WP4 | Browser-side speed targets are NFR-WP1..WP4 in [Web Performance](Non-Functional%20Concerns/Web/Performance.md). No separate latency figure is set                                                                                                                                                                                                                                                                                                                                                         |
| Availability     | Best-effort      | No SLA defined                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
