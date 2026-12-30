---
status: triaged
candidate: .harness/evolve/20261230T131000Z-root-large-request-routes-to-lifecycle/Report.md
timestamp: 2026-12-29T09:23:11Z
ticket: GH-64
---

# Route a large plain-chat request into a lifecycle instead of working outside a ticket

## Observation

The developer liked that the assistant stopped before coding a request that came in as plain chat. The assistant judged the change too large for work outside a ticket, because it touched an approved NFR and many docs, and offered to run it through the dev lifecycle instead. The developer wants the canonical harness root instruction extended with this way of working (developer, 2026-12-29, `/evolve reflect`).

## Evidence

From this session, 2026-12-28 to 2026-12-29:

- The developer asked in plain chat to "setup google analytics", pasting a GTM snippet. No lifecycle run was active.
- Before writing code, the assistant read the HLD. It found that the request contradicts an approved P1 requirement: NFR-16 says the Web Explorer policy "names no third-party host" (decided 2026-11-22), and both CI gates enforce it. The assistant then offered three routes in one question: `/design` first, `/dev` with a ticket, or do it in chat. It named the lifecycle record each route leaves.
- The developer chose `/dev` with a ticket. That became GH-64. Its plan audit later raised 21 review findings (RF-001 to RF-021). One was a P1 NFR-10 issue: the giscus token could leak into GA through the page URL. The Document stage now lists about ten permanent docs to change (NFR-16, NFR-10, the Security N/A table, System Overview, two container docs, a new LLD page, a new container doc, CLAUDE.md, the README and the Giscus Setup table).
- Earlier in the same session, a small request (adding the Search Console meta to Web Docs) went through the existing "work outside a ticket" rule as intended. The code was verified, `@docs-writer` aligned three docs, and one commit followed. So the existing rule worked for a small change.
- The canonical rule today (`skills/implementation-harness/canonical/root-instructions/INTERFACE.md`, "How: work outside a ticket") only says what to do after plain-chat code lands: spawn `@docs-writer`. It gives no test for when a plain-chat request is too big for that path and should go to `/dev` or `/design` first. This repo's `CLAUDE.md` and `AGENTS.md` carry the same text.

## Impact

The developer reports the lifecycle route as the right call for this kind of change. Observed: the lifecycle surfaced a P1 security issue and an architecture-model gap before any code was written. Neither would have come up under the docs-after-the-fact path. How often plain-chat requests are this large is not measured.

## Suggested direction (developer's, not yet triaged)

Extend the canonical root instruction so the assistant checks a plain-chat request before coding. If the request is large, the assistant suggests a lifecycle instead of working outside a ticket. Large means it changes an approved HLD decision or NFR, spans containers, or touches many permanent docs. The existing docs-writer rule stays for small changes.

## Open questions for triage

- What counts as "large": an HLD or NFR conflict, more than one container, new infrastructure or a third party, or a doc count? Which of these are checkable before coding?
- Should the assistant only suggest the route and let the developer pick, as in this session? Or should it refuse to code until a lifecycle starts?
- How should it choose between `/design` and `/dev`, for example when an approved decision changes?
- Where does the text go: the canonical `root-instructions/INTERFACE.md` only, or also this repo's `CLAUDE.md` and `AGENTS.md`? Does a patch bundle need to reach installed projects?
- Does creating the ticket stay a tracker write that needs explicit approval (memory: no tracker writes without approval)?
