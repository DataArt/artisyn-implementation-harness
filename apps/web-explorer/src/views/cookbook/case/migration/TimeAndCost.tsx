import { CALENDAR, COST, TIME } from '../../../../data/migration-case';
import { dollars, minutes, pct } from '../../../../format';
import { DataTable } from './parts';
import {
  HUMAN_TIME,
  LANES,
  TOTAL_COST,
  TOTAL_TIME,
  laneTotal,
  lifecycleCost,
  lifecycleTime,
} from './time';

const ROWS = [
  { id: 'design', name: 'Solution Design', command: '/design' },
  { id: 'development', name: 'Development', command: '/dev' },
] as const;

const share = (value: number, of: number) => `${Math.round((value / of) * 100)}%`;
const agentHourly = TOTAL_COST / (laneTotal('agent') / 60);
const longest = Math.max(...ROWS.map((r) => lifecycleTime(r.id)));

/** One bar split into agent, developer and CI time. Labels sit inside segments wide enough. */
function SplitBar({ values, of, big }: { values: number[]; of: number; big?: boolean }) {
  return (
    <span className={big ? 'mc-split is-big' : 'mc-split'} aria-hidden="true">
      {LANES.map((lane, i) => (
        <span
          key={lane.key}
          className="mc-seg"
          style={{ width: pct(values[i], of), background: lane.color }}
          title={`${lane.short}: ${minutes(values[i])}`}
        >
          {values[i] / of >= (big ? 0.09 : 0.14) ? minutes(values[i]) : ''}
        </span>
      ))}
    </span>
  );
}

/** The calendar from first to last tracked minute, with the untracked night shaded. */
function Calendar() {
  const at = (m: number) => pct(m, CALENDAR.span);
  const { design, development, span } = CALENDAR;
  const ticks = [0, 6, 12, 18];
  return (
    <figure className="mc-cal">
      <figcaption>
        <strong>{minutes(span)}</strong> on the calendar, a night&apos;s sleep included.{' '}
        {minutes(TOTAL_TIME)} of it was tracked.
      </figcaption>
      <div className="mc-cal-track" aria-hidden="true">
        <span
          className="mc-cal-span is-design"
          style={{ left: at(design.start), width: at(design.pause.start - design.start) }}
        />
        <span
          className="mc-cal-span is-pause"
          style={{ left: at(design.pause.start), width: at(design.pause.end - design.pause.start) }}
        >
          overnight, not tracked
        </span>
        <span
          className="mc-cal-span is-design"
          style={{ left: at(design.pause.end), width: at(design.end - design.pause.end) }}
        >
          /design
        </span>
        <span
          className="mc-cal-span is-dev"
          style={{ left: at(development.start), width: at(development.end - development.start) }}
        >
          /dev
        </span>
      </div>
      <div className="mc-cal-axis" aria-hidden="true">
        {ticks.map((h) => (
          <span key={h} style={{ left: at(h * 60) }}>
            {h}h
          </span>
        ))}
      </div>
    </figure>
  );
}

/**
 * Who spent the time and what the AI cost: the total split by lane, the same split per
 * lifecycle with its cost, and the calendar span the run fitted into.
 */
export default function TimeAndCost() {
  const totals = LANES.map((l) => laneTotal(l.key));
  return (
    <section className="mc-block" aria-labelledby="mc-time">
      <span className="mc-kicker">
        <b className="mc-kicker-num">04</b> Time and cost
      </span>
      <h2 id="mc-time">Who spent the time, and what it cost</h2>
      <p className="mc-lead">
        Every minute of the run is on record. The agent did the work. The developer read, decided
        and signed off. CI checked each push. The developer spent {minutes(HUMAN_TIME)} in total,
        and the AI cost {dollars(TOTAL_COST)}.
      </p>

      <div className="mc-time-grid">
        <figure className="mc-card mc-time-total">
          <figcaption>
            <span className="mc-figure">{minutes(TOTAL_TIME)}</span>
            <span className="mc-figure-label">where the tracked time went</span>
          </figcaption>
          <SplitBar values={totals} of={TOTAL_TIME} big />
          <ul className="mc-lanes">
            {LANES.map((lane, i) => (
              <li key={lane.key}>
                <span className="mc-swatch" style={{ background: lane.color }} aria-hidden="true" />
                <span className="mc-lane-name">{lane.label}</span>
                <span className="mc-lane-value">{minutes(totals[i])}</span>
                <span className="mc-lane-share">{share(totals[i], TOTAL_TIME)}</span>
              </li>
            ))}
          </ul>
        </figure>

        <figure className="mc-card mc-cost">
          <figcaption>
            <span className="mc-figure">{dollars(TOTAL_COST)}</span>
            <span className="mc-figure-label">what the AI cost, by lifecycle</span>
          </figcaption>
          <span className="mc-cost-bar" aria-hidden="true">
            {ROWS.map((r) => (
              <span
                key={r.id}
                className={`mc-seg is-${r.id}`}
                style={{ width: pct(lifecycleCost(r.id), TOTAL_COST) }}
              >
                {dollars(lifecycleCost(r.id))}
              </span>
            ))}
          </span>
          <dl className="mc-cost-list">
            {ROWS.map((r) => (
              <div key={r.id}>
                <dt>
                  <span className={`mc-dot is-${r.id}`} aria-hidden="true" />
                  {r.name}
                </dt>
                <dd>
                  {dollars(lifecycleCost(r.id))}
                  {COST[r.id].length > 1 && (
                    <span className="mc-cost-parts"> ({COST[r.id].map(dollars).join(' + ')})</span>
                  )}
                </dd>
              </div>
            ))}
            <div className="mc-cost-rate">
              <dt>Per hour of agent work</dt>
              <dd>≈ {dollars(agentHourly)}</dd>
            </div>
          </dl>
        </figure>
      </div>

      <figure className="mc-card mc-by-lifecycle">
        <figcaption>The same time, by lifecycle</figcaption>
        <ul>
          {ROWS.map((r) => {
            const values = LANES.map((l) => TIME[r.id][l.key]);
            return (
              <li key={r.id}>
                <span className="mc-bl-name">
                  {r.name} <code className="mono">{r.command}</code>
                </span>
                <span className="mc-bl-bar">
                  <span style={{ width: pct(lifecycleTime(r.id), longest) }}>
                    <SplitBar values={values} of={lifecycleTime(r.id)} />
                  </span>
                </span>
                <span className="mc-bl-total">
                  {minutes(lifecycleTime(r.id))}
                  <span className="mc-sr-only">
                    {' '}
                    in total: {LANES.map((l, i) => `${l.short} ${minutes(values[i])}`).join(', ')};
                    AI cost {dollars(lifecycleCost(r.id))}
                  </span>
                </span>
                <span className="mc-bl-cost" aria-hidden="true">
                  {dollars(lifecycleCost(r.id))}
                </span>
              </li>
            );
          })}
        </ul>
        <Calendar />
        <DataTable
          caption="Tracked minutes and AI cost by lifecycle"
          head={['Lifecycle', ...LANES.map((l) => l.short), 'Total', 'AI cost']}
          rows={[
            ...ROWS.map((r) => [
              r.name,
              ...LANES.map((l) => minutes(TIME[r.id][l.key])),
              minutes(lifecycleTime(r.id)),
              dollars(lifecycleCost(r.id)),
            ]),
            ['Both', ...totals.map(minutes), minutes(TOTAL_TIME), dollars(TOTAL_COST)],
          ]}
        />
      </figure>
    </section>
  );
}
