---
id: c982a461
type: Solution Efforts
title: 'GH-38 — Efforts: Delivery Statistics Format'
description: Work breakdown, completion evidence, sequencing and effort estimate for the delivery statistics schema revision
tags: [solution efforts, work breakdown, delivery statistics, stat.json, schema revision]
generated: { by: process:design-solution, at: 2026-12-17T10:00:00Z }
updated: { by: process:design-solution, at: 2026-12-17T12:40:00Z }
---

# GH-38 — Efforts: Delivery Statistics Format

Delivery starts from three independent entry points: the schema fields, the design findings contract, and the identity removal. Every other unit hangs off one of them.

All work sits in the `implementation-harness` package. Components and decisions are in [Architecture.md](Architecture.md).

## Work breakdown

| #   | Summary                                                                                                                                                                                                               | Type | Layer                                               | Depends on    |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------------------------------- | ------------- |
| 1   | Add the recording block to both schemas: basis, unclassified ratio, fitness verdict and the threshold that produced it                                                                                                | feat | Canonical schemas                                   | —             |
| 2   | Compute and write the recording block in both recorders                                                                                                                                                               | feat | Dev and design recorders                            | 1             |
| 3   | Carry the harness version in the record, read from the committed version file, null when absent                                                                                                                       | feat | Both recorders                                      | 1             |
| 4   | Capture ticket creation time from the tracker fetch, and record its source and the lead-time basis                                                                                                                    | feat | Dev and design recorders, context gathering         | 1             |
| 5   | Define the parseable WAF findings contract in the design report template                                                                                                                                              | feat | Design skill templates                              | —             |
| 6   | Derive the design-side findings inventory from that contract                                                                                                                                                          | feat | Design recorder                                     | 5             |
| 7   | Add the cost block with availability, reason, producer provenance, the attribution rule and the model. The usage envelope is untouched                                                                                | feat | Canonical schemas                                   | 1             |
| 8   | Build the counter-only cost reader for the measured host, and import ticket-scoped samples                                                                                                                            | feat | Dev recorder scripts                                | 7             |
| 9   | Document the optional deny entry for the transcript path as defence in depth. One provider of four carries a deny list today, so this unit documents the step rather than shipping it everywhere                      | docs | Launch and provider references                      | 8             |
| 10  | Prove the cost reader writes no conversation content and no local path into a record                                                                                                                                  | feat | Recorder test suite                                 | 8             |
| 11  | Remove the identity field from the dev schema, stop the recorder writing it, and drop the `--author` flag from the recorder CLI and the dev `patterns/metrics.md` init example                                        | feat | Canonical dev schema, recorder and dev pattern file | —             |
| 12  | Remove the Author row from the dev report template, and remove the git-identity read from context gathering                                                                                                           | feat | Dev skill templates and references                  | 11            |
| 13  | Correct the unqualified retention sentence in both canonical `patterns/metrics.md` files. The published contract promises more than the recorders deliver, and every installed project already reads it the wrong way | docs | Canonical skill patterns                            | 1             |
| 14  | Extend the recorder regression suite across every added field and its null semantics                                                                                                                                  | feat | Recorder test suite                                 | 2, 3, 4, 6, 7 |
| 15  | Build the coverage-and-fitness check that reports both across a project's records, so empty cost data is visible                                                                                                      | feat | Recorder scripts                                    | 2, 7          |
| 16  | Document the format in a new product section, and correct the two inaccurate lifecycle statements                                                                                                                     | docs | Product documentation                               | 14            |

## Done when

Each row states the evidence, not the work. `D` numbers are rows in the [decision register](Architecture.md#decision-register).

| #   | Done when                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Decisions                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| 1   | A schema diff across both canonical schemas shows the recording block at the record root: basis, unclassified ratio, fitness verdict and threshold. Every added field is optional. No existing required list grows: fourteen entries in the dev root list, sixteen in the design root list, sixteen in the dev `metrics.required` and seventeen in the design one. No existing closed object changes shape, and the quality block's sub-objects stay `additionalProperties: false`.                          | D1, D2, D5, D6              |
| 2   | A freshly written dev record and a freshly written design record each carry all four recording-block fields. The verdict matches the threshold stored beside it.                                                                                                                                                                                                                                                                                                                                             | D5, D6                      |
| 3   | A freshly written record carries the version read from the committed harness-version file. With that file renamed away, the field is null and the run still completes.                                                                                                                                                                                                                                                                                                                                       | D4                          |
| 4   | A record written after a tracker fetch carries the ticket creation time, its source and the lead-time basis. With no tracker data, all three are null.                                                                                                                                                                                                                                                                                                                                                       | D1                          |
| 5   | The design report template holds the findings block. A parser fixture extracts severity rows from a rendered report.                                                                                                                                                                                                                                                                                                                                                                                         | D14                         |
| 6   | A freshly written design record carries the findings inventory and the source kind. A report with no findings block leaves both null.                                                                                                                                                                                                                                                                                                                                                                        | D1, D14                     |
| 7   | A schema diff shows the cost block at the record root: three availability values — available, no producer configured, producer yielded nothing — each with a reason, plus producer provenance, the attribution rule and the model. No disabling value exists. The schema holds no currency field and no filesystem-path field. The usage envelope's seven required fields, its `scope` constant and its "accepts only" statement are unchanged. The `token_coverage` enum is byte-identical in both schemas. | D7, D8, D11, D16, D20       |
| 8   | The cost reader runs against a transcript fixture out of process. It imports one ticket-scoped sample through `usage --file`. `usage_samples` holds the counters, the cost block reads available, and a sample scoped to anything but `ticket` is rejected. A re-imported identical sample is ignored and a conflicting one fails.                                                                                                                                                                           | D9, D10, D11, D17, D19      |
| 9   | The launch reference records the deny entry as an optional hardening step, not as the control for decision 10. It names the one provider of four that supports a deny list. It states that the pattern must be absolute or home-relative, and that the harness ships no such entry.                                                                                                                                                                                                                          | D10, D10a                   |
| 10  | A test asserts that no key outside the fixed counter list reaches a record, covering the recorder-written provenance and model fields. A second assertion proves no sample's `session_id` equals a filename in the transcript directory. This closes the WAF P1.                                                                                                                                                                                                                                             | D10, D19                    |
| 11  | A dev schema diff shows no author field. A freshly written dev record has no author key. `timing.mjs init` accepts no `--author` flag, and the dev `patterns/metrics.md` init example and its following sentence no longer mention one. The fourteen records that already carry a name are unchanged.                                                                                                                                                                                                        | D12, D15, D18               |
| 12  | The dev report template holds no Author row. Context gathering runs no git-identity read, and a search across the templates and references returns no match.                                                                                                                                                                                                                                                                                                                                                 | D13                         |
| 13  | Both canonical `patterns/metrics.md` files state that the retention rule holds at the record root only. Both name the reason: each recorder rebuilds the whole `metrics` subtree on every save. The usage import's seven-field list is unchanged.                                                                                                                                                                                                                                                            | D2                          |
| 14  | The suite covers every added field and asserts the null semantics: an unknown value is written as null and never as zero. No added numeric field substitutes zero. The existing twenty-three records still validate, and a `metrics` rebuild leaves every new root block intact.                                                                                                                                                                                                                             | D2, D3, D5                  |
| 15  | The check runs over a project's records and reports cost coverage and fitness per record and in total. A record with no cost samples is reported as uncovered, with its availability reason. A record below the fitness threshold is listed.                                                                                                                                                                                                                                                                 | D22                         |
| 16  | The new product section states each field's formula, source fields, known-data denominator and caveats. It states that cost availability, not `token_coverage` and not the rendered coverage line, is the authoritative statement about cost. It records the operator obligation to keep dev and design samples disjoint. The two inaccurate lifecycle statements read correctly.                                                                                                                            | D1, D8, D16, D16a, D18, D21 |

## Sequencing

Units 1 to 4 and 11 to 12 land without the cost work. That smaller first slice stays available if the cost reader costs more than measured.

```mermaid
flowchart LR
  classDef entry fill:#047857,stroke:#064E3B,color:#fff
  classDef primary fill:#4A90D9,stroke:#2C5F8A,color:#fff
  classDef secondary fill:#7B68EE,stroke:#4B3AA8,color:#fff
  classDef store fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D

  subgraph FIELDS["Field scope"]
    W1["1 Recording block<br/>in both schemas"]:::entry
    W2["2 Recording block<br/>in both recorders"]:::primary
    W3["3 Harness version<br/>in the record"]:::primary
    W4["4 Ticket creation time<br/>and lead-time basis"]:::primary
    W7["7 Cost block<br/>in both schemas"]:::primary
    W13["13 Root qualifier on<br/>the retention sentence"]:::primary
  end
  subgraph COST["Cost source"]
    W8["8 Counter-only cost reader<br/>and sample import"]:::secondary
    W9["9 Deny entry for<br/>the transcript path"]:::secondary
    W10["10 Proof: no content,<br/>no local path"]:::secondary
  end
  subgraph QUALITY["Design quality"]
    W5["5 WAF findings<br/>contract"]:::entry
    W6["6 Design findings<br/>inventory"]:::secondary
  end
  subgraph IDENTITY["Identity removal"]
    W11["11 Identity field<br/>removed"]:::entry
    W12["12 Author row and<br/>git-identity read removed"]:::secondary
  end
  W14["14 Recorder<br/>regression suite"]:::store
  W15["15 Coverage and<br/>fitness check"]:::store
  W16["16 Product documentation<br/>and corrections"]:::store

  W1 --> W2
  W1 --> W3
  W1 --> W4
  W1 --> W7
  W7 --> W8
  W1 --> W13
  W8 --> W9
  W8 --> W10
  W5 --> W6
  W11 --> W12
  W2 --> W14
  W3 --> W14
  W4 --> W14
  W6 --> W14
  W7 --> W14
  W2 --> W15
  W7 --> W15
  W14 --> W16

  style FIELDS fill:#F5F9FD,stroke:#2C5F8A,color:#2C5F8A
  style COST fill:#F3F1FE,stroke:#4B3AA8,color:#4B3AA8
  style QUALITY fill:#F5F9FD,stroke:#2C5F8A,color:#2C5F8A
  style IDENTITY fill:#F0F7EE,stroke:#5A8A5A,color:#2D4A2D
```

Units 1, 5 and 11 are the three entry points, shown in green. They start in any order and in parallel.

## Spikes

No spike ticket is needed. The one question a spike would have answered, whether the host exposes token usage to a local script, was settled during Evaluate by direct measurement. The result is recorded in the Assumptions table in [Report.md](../design/Report.md).

## Effort estimate

These are the developer's estimates, recorded on 2026-12-17.

| #         | Description                                            | Estimate |
| --------- | ------------------------------------------------------ | -------- |
| 1         | Recording block in both schemas                        | 4h       |
| 2         | Recording block computed in both recorders             | 6h       |
| 3         | Harness version carried in the record                  | 2h       |
| 4         | Ticket creation time and lead-time basis               | 4h       |
| 5         | Parseable WAF findings contract in the report template | 2h       |
| 6         | Design-side findings inventory                         | 4h       |
| 7         | Cost block in both schemas                             | 4h       |
| 8         | Counter-only cost reader and sample import             | 8h       |
| 9         | Optional deny entry documented as defence in depth     | 1h       |
| 10        | Proof that the reader writes no content and no path    | 3h       |
| 11        | Identity removed from the dev schema, recorder and CLI | 1h       |
| 12        | Author row and git-identity read removed               | 1h       |
| 13        | Root qualifier on the retention sentence               | 1h       |
| 14        | Recorder regression suite across the added fields      | 6h       |
| 15        | Coverage-and-fitness check across a project's records  | 4h       |
| 16        | Product documentation and the two corrections          | 8h       |
| **Total** |                                                        | **59h**  |
