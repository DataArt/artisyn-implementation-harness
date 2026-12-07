'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, Link2 } from 'lucide-react';
import {
  FEEDBACK,
  GOVERNANCE,
  MERGED,
  MERGED_LANES,
  ORG_MERGED,
  ORG_SPINE,
  READINGS,
  SPINE,
  SPINE_GAPS,
  SPINE_LANES,
  type Lane,
  type OrgProcess,
  type Span,
  type Reading,
  type VendorStage,
} from './data';

const TABS = [
  ...READINGS.map((r) => ({ id: r.id, short: r.short, name: r.tab ?? r.title })),
  { id: 'merged', short: 'Merged', name: 'One common reading' },
];

/** Grid placement for a zero-based inclusive span. */
const place = ([from, to]: Span) => ({ gridColumn: `${from + 1} / ${to + 2}` });

/** One colour per spine stage, the same on every tab. */
const tone = (i: number) => `var(--sl-st-${i})`;

/** A stage's colour stripe: its own colour, or a gradient across the stages it spans. */
const stripe = ([from, to]: Span) =>
  ({
    '--sl-stripe':
      from === to
        ? tone(from)
        : `linear-gradient(90deg, ${Array.from({ length: to - from + 1 }, (_, i) => tone(from + i)).join(', ')})`,
  }) as React.CSSProperties;

/** The six stage colours with their names, where no spine header shows them. */
function Legend({ className = '' }: { className?: string }) {
  return (
    <ul className={`sl-legend ${className}`} aria-label="Stage colours">
      {SPINE.map((s, i) => (
        <li key={s}>
          <span className="sl-swatch" style={{ background: tone(i) }} aria-hidden="true" />
          {s}
        </li>
      ))}
    </ul>
  );
}

/** "Plan" or "Build – Test", for the span label shown when the grid collapses to a list. */
const spanLabel = (labels: readonly string[], [from, to]: Span) =>
  from === to ? labels[from] : `${labels[from]} – ${labels[to]}`;

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="sl-ext">
      {children}
      <ArrowUpRight size={14} aria-hidden="true" />
      <span className="as-sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Org and title on one line, byline in the top-right corner, summary under them. */
function SourceHead({
  org,
  title,
  url,
  byline,
  summary,
}: {
  org: string;
  title: string;
  url?: string;
  byline?: string;
  summary: React.ReactNode;
}) {
  return (
    <header className="sl-source">
      <div className="sl-source-top">
        <h3>
          <span className="sl-source-org">{org}</span>
          {url ? <ExtLink href={url}>{title}</ExtLink> : title}
        </h3>
        {byline && <span className="sl-source-byline">{byline}</span>}
      </div>
      <p>{summary}</p>
    </header>
  );
}

/**
 * Harness lifecycles as whole bars, with the columns they leave to someone else, in stage order;
 * under them the organisational harness that covers the rest.
 */
function Lanes({
  labels,
  lanes,
  gaps,
  org,
}: {
  labels: readonly string[];
  lanes: Lane[];
  gaps: { span: Span; note: string }[];
  org: OrgProcess[];
}) {
  const items = [
    ...lanes.map((lane) => ({ span: lane.span, lane, note: lane.note })),
    ...gaps.map((g) => ({ span: g.span, lane: undefined, note: g.note })),
  ].sort((a, b) => a.span[0] - b.span[0]);

  return (
    <div className="sl-lanes">
      <span className="sl-lanes-title">Implementation Harness</span>
      <ul className="sl-grid" style={{ '--sl-cols': labels.length } as React.CSSProperties}>
        {items.map(({ span, lane, note }) =>
          lane ? (
            <li
              key={lane.command}
              className={`sl-lane is-${lane.command.slice(1)}`}
              style={place(span)}
            >
              <span className="sl-span">{spanLabel(labels, span)}</span>
              <code className="mono">{lane.command}</code>
              <b>{lane.name}</b>
              <small>{note}</small>
            </li>
          ) : (
            <li key={`gap-${span[0]}`} className="sl-gap" style={place(span)}>
              <span className="sl-span">{spanLabel(labels, span)}</span>
              {note}
            </li>
          )
        )}
      </ul>
      <span className="sl-lanes-title is-org">
        Organisational harness
        <small>Your own processes. Not in the bundle, but they connect to it.</small>
      </span>
      <ul className="sl-grid" style={{ '--sl-cols': labels.length } as React.CSSProperties}>
        {org.map((o) => (
          <li key={o.name} className="sl-org" style={place(o.span)}>
            <span className="sl-span">{spanLabel(labels, o.span)}</span>
            <b>{o.name}</b>
            <span>{o.body}</span>
            <small>
              <Link2 size={12} aria-hidden="true" /> {o.link}
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Three rows on the six traditional stages: the reading's stages, then the Implementation Harness lanes, then the
 * organisational harness that covers the rest.
 */
function Chart({
  label,
  stages,
  lanes,
  gaps,
  org,
}: {
  label: string;
  stages: VendorStage[];
  lanes: Lane[];
  gaps: { span: Span; note: string }[];
  org: OrgProcess[];
}) {
  return (
    <div className="sl-chart">
      <div className="sl-grid sl-spine" aria-hidden="true">
        {SPINE.map((s, i) => (
          <span key={s} style={stripe([i, i])}>
            {s}
          </span>
        ))}
      </div>
      <ol className="sl-grid sl-stages" aria-label={label}>
        {stages.map((s) => (
          <li key={s.name} className="sl-stage" style={{ ...place(s.span), ...stripe(s.span) }}>
            {spanLabel(SPINE, s.span) !== s.name && (
              <span className="sl-span">{spanLabel(SPINE, s.span)}</span>
            )}
            <b>{s.name}</b>
            <span>{s.body}</span>
            {s.activities && (
              <ul className="sl-activities">
                {s.activities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            )}
            {s.from && <small className="sl-from">Gathers: {s.from}</small>}
          </li>
        ))}
      </ol>
      <Legend className="is-narrow" />
      <Lanes labels={SPINE} lanes={lanes} gaps={gaps} org={org} />
    </div>
  );
}

function StagesPanel({ reading }: { reading: Reading }) {
  return (
    <>
      <SourceHead {...reading} />
      <Chart
        label={`${reading.org} stages`}
        stages={reading.stages}
        lanes={SPINE_LANES}
        gaps={SPINE_GAPS}
        org={ORG_SPINE}
      />
      <p className="sl-across">
        <b>Across the stages.</b> {reading.across}
      </p>
      {reading.more && (
        <p className="sl-more">
          {reading.more.map((m) => (
            <ExtLink key={m.url} href={m.url}>
              {m.label}
            </ExtLink>
          ))}
        </p>
      )}
    </>
  );
}

/** Four stages on the same three rows, then governance under all of them and the loop back. */
function MergedPanel() {
  return (
    <>
      <SourceHead
        org="Our synthesis"
        title="One common reading"
        summary="Four stages, not six. AI makes ideation wide enough to reach a spec ready for construction, so Plan and Design merge. Build and Test stay one loop. Deploy and Maintain stay apart: they are different operations processes."
      />
      <p className="sl-more">
        <span>Drawn from</span>
        {READINGS.filter((r) => r.id !== 'traditional').map((r) => (
          <ExtLink key={r.id} href={r.url}>
            {r.org}
          </ExtLink>
        ))}
      </p>
      <Chart
        label="Merged stages"
        stages={MERGED}
        lanes={MERGED_LANES}
        gaps={SPINE_GAPS}
        org={ORG_MERGED}
      />
      <div className="sl-band">
        <span>{GOVERNANCE.name}</span>
        <ul className="as-chips">
          {GOVERNANCE.harness.map((h) => (
            <li key={h}>
              <span className="as-chip is-supported">{h}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="sl-loop">
        <span>{FEEDBACK.name}</span>
        <span className="as-chip is-supported">
          <code className="mono">{FEEDBACK.harness.command}</code> {FEEDBACK.harness.name}
        </span>
      </div>
    </>
  );
}

/** The readings as tabs: the traditional cycle, four sources, then the merged one. */
export default function SdlcExplorer() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = TABS[active];
  const reading = READINGS.find((r) => r.id === tab.id);

  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + TABS.length) % TABS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="sl-explorer">
      <div className="sl-tabs" role="tablist" aria-label="Lifecycle readings">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`sl-tab-${t.id}`}
            aria-selected={i === active}
            aria-controls={`sl-panel-${t.id}`}
            tabIndex={i === active ? 0 : -1}
            className={i === active ? 'sl-tab is-active' : 'sl-tab'}
            onClick={() => setActive(i)}
            onKeyDown={onKey}
          >
            <span className="sl-tab-short">{t.short}</span>
            <span className="sl-tab-name">{t.name}</span>
          </button>
        ))}
      </div>
      <div
        className="sl-panel"
        role="tabpanel"
        id={`sl-panel-${tab.id}`}
        aria-labelledby={`sl-tab-${tab.id}`}
      >
        {reading ? <StagesPanel reading={reading} /> : <MergedPanel />}
      </div>
    </div>
  );
}
