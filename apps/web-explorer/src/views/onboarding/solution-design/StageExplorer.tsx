'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { Bot, FileText, RotateCcw, User } from 'lucide-react';
import { MOVEMENTS, STAGES } from './data';

/**
 * The ten stages as a rail of tabs grouped by movement. The panel under the rail splits the
 * selected stage into what the agent does and what you own.
 */
export default function StageExplorer() {
  const [active, setActive] = useState(2);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = STAGES[active];

  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + STAGES.length) % STAGES.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="sd-explorer">
      <div className="sd-rail" role="tablist" aria-label="Design lifecycle stages">
        {MOVEMENTS.map((m) => (
          <div className={`sd-movement is-${m.id}`} key={m.id}>
            <span className="sd-movement-name">{m.name}</span>
            <div className="sd-movement-stages">
              {STAGES.map((s, i) =>
                s.movement === m.id ? (
                  <button
                    key={s.id}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`sd-tab-${s.id}`}
                    aria-selected={i === active}
                    aria-controls="sd-stage-panel"
                    tabIndex={i === active ? 0 : -1}
                    className={i === active ? 'sd-node is-active' : 'sd-node'}
                    onClick={() => setActive(i)}
                    onKeyDown={onKey}
                  >
                    <span className="sd-node-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="sd-node-name">{s.name}</span>
                  </button>
                ) : null
              )}
            </div>
          </div>
        ))}
      </div>

      <div
        className="sd-stage"
        role="tabpanel"
        id="sd-stage-panel"
        aria-labelledby={`sd-tab-${stage.id}`}
      >
        <div className="sd-stage-head">
          <h3>
            <span className="sd-stage-num">{String(active + 1).padStart(2, '0')}</span>
            {stage.name}
          </h3>
          <span className="sd-file">
            <FileText size={14} aria-hidden="true" />
            {stage.artifact}
          </span>
        </div>
        <div className="sd-split">
          <div className="sd-side is-agent">
            <span className="sd-side-label">
              <Bot size={15} aria-hidden="true" /> The agent
            </span>
            <ul>
              {stage.agent.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="sd-side is-you">
            <span className="sd-side-label">
              <User size={15} aria-hidden="true" /> You
            </span>
            <p>{stage.you}</p>
          </div>
        </div>
        {stage.id === 'address-feedback' && (
          <p className="sd-loop-note">
            <RotateCcw size={14} aria-hidden="true" /> This is where the lifecycle loops back. It is
            not a waterfall.
          </p>
        )}
      </div>
      <p className="sd-hint">Use the arrow keys or click a stage.</p>
    </div>
  );
}
