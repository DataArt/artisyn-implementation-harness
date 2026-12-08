---
name: WAR Design Report Template
description: Template for a dated Well-Architected design audit snapshot
type: reference
---

# Well-Architected Design Audit — {VERSION}

_Assessed: {YYYY-MM-DD}. Architecture version: {VERSION}._
_Scope: all WAF pillars | <pillar name>._

---

## Summary

| Pillar     | Rating   | Headline |
| ---------- | -------- | -------- |
| <Pillar 1> | 🟢/🟡/🔴 |          |
| <Pillar 2> | 🟢/🟡/🔴 |          |

---

## Pillar Assessments

<full pillar detail>

---

## Web and Deployment concerns

One entry per doc under `Non-Functional Concerns/Web/` and `Non-Functional Concerns/Deployment/`. Write "None in this version." when there are none.

| Concern         | Rating   | Headline |
| --------------- | -------- | -------- |
| <Group/Concern> | 🟢/🟡/🔴 |          |

<full concern detail>

---

## Top Recommendations

P1 items — address before implementation.

| #   | Pillar or concern | Recommendation |
| --- | ----------------- | -------------- |
| 1   |                   |                |

---

## Docs Reviewed

- `System Overview.md`
- `System Sizing.md`
- `Containers/` — all files
- `Non-Functional Concerns/index.md` and every doc it lists; without an index, every file in the folder, subfolders included
