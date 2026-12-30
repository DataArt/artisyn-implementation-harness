'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { seriesDark } from '../../../../theme';
import { LIFECYCLES, TIME } from '../../../../data/migration-case';
import { dollars, minutes, pct } from '../../../../format';
import { DataTable, Legend } from './parts';
import { lifecycleCost } from './time';

/**
 * The two lifecycles as tabs. The tab panel is the time chart: each row is a stage, and the
 * selected row opens what that stage produced and who decided, right below it.
 */
export default function LifecycleExplorer() {
  const [active, setActive] = useState(0);
  const [stageByLifecycle, setStageByLifecycle] = useState<number[]>(LIFECYCLES.map(() => -1));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const lifecycle = LIFECYCLES[active];
  const stageIndex = stageByLifecycle[active];
  const [work, wait] = seriesDark;
  const longest = Math.max(...lifecycle.stages.map((s) => s.work + s.wait), 1);

  /** Opens a stage, or closes it when it is already open; -1 means none is open. */
  const toggleStage = (i: number) =>
    setStageByLifecycle((prev) =>
      prev.map((value, l) => (l === active ? (value === i ? -1 : i) : value))
    );

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + LIFECYCLES.length) % LIFECYCLES.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="mc-block" aria-labelledby="mc-lifecycle">
      <span className="mc-kicker">
        <b className="mc-kicker-num">05</b> Lifecycles
      </span>
      <h2 id="mc-lifecycle">Two lifecycles, one record</h2>
      <p className="mc-lead">
        The design was settled and published to the architecture docs before any code was written.
        Delivery then followed it step by step, and every change of course was logged where the next
        person will look. Pick a lifecycle, then open a stage to see what it produced and who
        decided.
      </p>
      <div className="mc-phases" role="tablist" aria-label="Lifecycles">
        {LIFECYCLES.map((l, i) => (
          <button
            key={l.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`mc-tab-${l.id}`}
            aria-selected={i === active}
            aria-controls={`mc-panel-${l.id}`}
            tabIndex={i === active ? 0 : -1}
            className={i === active ? 'mc-phase is-active' : 'mc-phase'}
            onClick={() => setActive(i)}
            onKeyDown={onTabKey}
          >
            <span className="mc-phase-title">
              {l.name} <code className="mono">{l.command}</code>
            </span>
            <span className="mc-stages">{l.stages.map((s) => s.name).join(' → ')}</span>
            <span className="mc-phase-summary">{l.summary}</span>
            <span className="mc-phase-time">
              <span>
                <b className="is-agent">{minutes(TIME[l.id].agent)}</b> agent
              </span>
              <span>
                <b className="is-developer">{minutes(TIME[l.id].developer + TIME[l.id].other)}</b>{' '}
                developer &amp; CI
              </span>
              <span>
                <b>{dollars(lifecycleCost(l.id))}</b> AI cost
              </span>
            </span>
          </button>
        ))}
      </div>

      <div
        className="mc-panel"
        role="tabpanel"
        id={`mc-panel-${lifecycle.id}`}
        aria-labelledby={`mc-tab-${lifecycle.id}`}
      >
        <figure className="mc-chart mc-chart-flat">
          <figcaption>
            {lifecycle.name}: tracked minutes per stage, agent and developer or CI
          </figcaption>
          <Legend
            items={[
              { label: 'Agent working', color: work },
              { label: 'Developer deciding, or CI running', color: wait },
            ]}
          />
          <ul className="mc-rows" aria-label={`${lifecycle.name} stages`}>
            {lifecycle.stages.map((s, i) => {
              const open = i === stageIndex;
              const detailId = `mc-stage-${lifecycle.id}-${i}`;
              return (
                <li key={s.name}>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={detailId}
                    className={open ? 'mc-row is-active' : 'mc-row'}
                    onClick={() => toggleStage(i)}
                  >
                    <span className="mc-row-label">
                      <span className="mc-step-num">{i + 1}</span> {s.name}
                    </span>
                    <span className="mc-track" aria-hidden="true">
                      {s.work > 0 && (
                        <span
                          className="mc-seg"
                          style={{ width: pct(s.work, longest), background: work }}
                          title={`${minutes(s.work)} of agent work`}
                        />
                      )}
                      {s.wait > 0 && (
                        <span
                          className="mc-seg"
                          style={{ width: pct(s.wait, longest), background: wait }}
                          title={`${minutes(s.wait)} waiting`}
                        />
                      )}
                    </span>
                    <span className="mc-row-value">
                      <span className="mc-sr-only">: </span>
                      <span className="is-agent">{minutes(s.work)}</span>
                      <span className="mc-sr-only"> agent,</span>
                      <span aria-hidden="true"> · </span>
                      <span className="is-developer">{minutes(s.wait)}</span>
                      <span className="mc-sr-only"> developer or CI</span>
                      <ChevronDown size={14} className="mc-chevron" aria-hidden="true" />
                    </span>
                  </button>
                  {open && (
                    <div className="mc-stage" id={detailId}>
                      <h3>
                        {lifecycle.name}: {s.name}
                      </h3>
                      <p className="mc-stage-time">
                        {minutes(s.work)} agent · {minutes(s.wait)} developer or CI
                      </p>
                      <ul>
                        {s.produced.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                      <p className="mc-stage-decided">
                        <strong>Decided by:</strong> {s.decidedBy}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <DataTable
            caption={`${lifecycle.name}: tracked minutes per stage`}
            head={['Stage', 'Agent', 'Developer or CI']}
            rows={lifecycle.stages.map((s) => [s.name, minutes(s.work), minutes(s.wait)])}
          />
        </figure>
      </div>
    </section>
  );
}
