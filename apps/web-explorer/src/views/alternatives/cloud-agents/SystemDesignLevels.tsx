'use client';

import { useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EDGES, LEVELS, NODES, atLevel, type DiagramNode, type LevelId } from './data';
import LevelFacts from './LevelFacts';

const byId = new Map(NODES.map((n) => [n.id, n]));

/** Horizontal-vertical-horizontal connector from the right side of one node to the left of the next. */
function connector(a: DiagramNode, b: DiagramNode): string {
  const x1 = a.x + a.w;
  const y1 = a.y + a.h / 2;
  const x2 = b.x;
  const y2 = b.y + b.h / 2;
  const mx = (x1 + x2) / 2;
  return y1 === y2 ? `M${x1},${y1} H${x2}` : `M${x1},${y1} H${mx} V${y2} H${x2}`;
}

/**
 * The seven levels of system design as one diagram you step through. Parts already in the system
 * are solid, the part this level adds is highlighted, and the parts not needed yet stay as faint
 * outlines marked "add when needed".
 */
export default function SystemDesignLevels() {
  const [level, setLevel] = useState<LevelId>(1);
  const current = LEVELS[level - 1];
  const go = (l: number) => setLevel(Math.min(7, Math.max(1, l)) as LevelId);

  function onTabsKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowRight') go(level + 1);
    else if (e.key === 'ArrowLeft') go(level - 1);
    else return;
    e.preventDefault();
  }

  const inSystem = (n: DiagramNode) => n.from <= level;
  const shown = NODES.filter(inSystem).map((n) => atLevel(n.label, level));

  return (
    <div className="ff-levels">
      <div className="ff-tabs" role="group" aria-label="System design levels" onKeyDown={onTabsKey}>
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={
              l.id === level ? 'ff-tab is-active' : l.id < level ? 'ff-tab is-done' : 'ff-tab'
            }
            aria-pressed={l.id === level}
            aria-controls="ff-level-panel"
            onClick={() => setLevel(l.id)}
          >
            <span className="ff-tab-num">{l.id}</span>
            <span className="ff-tab-name">{l.name}</span>
          </button>
        ))}
      </div>

      <figure className="ff-stage">
        <p className="ff-stage-title">
          Level {level} · <b>{current.name}</b>
        </p>
        <p className="ff-metric">
          <b>{current.metric.value}</b>
          <span>{current.metric.label} · illustrative</span>
        </p>
        <svg viewBox="0 0 960 400" role="img" aria-labelledby="ff-diagram-desc">
          <desc id="ff-diagram-desc">
            Level {level}, {current.name}. In the system: {shown.join(', ')}. Added at this level:{' '}
            {NODES.filter((n) => n.from === level && !n.group)
              .map((n) => atLevel(n.label, level))
              .join(', ')}
            .
          </desc>
          <defs>
            <pattern id="ff-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M32,0 H0 V32" className="ff-grid-line" />
            </pattern>
          </defs>
          <rect width="960" height="400" fill="url(#ff-grid)" />

          {EDGES.map((e) => {
            const a = byId.get(e.from)!;
            const b = byId.get(e.to)!;
            const on = level >= e.levels[0] && level <= e.levels[1];
            const isNew = on && e.levels[0] === level;
            return (
              <path
                key={`${e.from}-${e.to}`}
                d={connector(a, b)}
                className={on ? (isNew ? 'ff-edge is-on is-new' : 'ff-edge is-on') : 'ff-edge'}
              />
            );
          })}

          {NODES.map((n) => {
            const state = n.from === level ? 'is-new' : n.from < level ? 'is-on' : 'is-ghost';
            if (n.group && state === 'is-ghost') return null;
            const label = atLevel(n.label, level);
            const sub = atLevel(n.sub, level);
            return (
              <g key={n.id} className={`ff-node ${state}${n.group ? ' is-group' : ''}`}>
                <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={n.group ? 14 : 9} />
                {n.group ? (
                  <text
                    x={n.x + n.w / 2}
                    y={n.y + 12}
                    textAnchor="middle"
                    className="ff-group-label"
                  >
                    {label}
                  </text>
                ) : state === 'is-ghost' ? (
                  <>
                    <text
                      x={n.x + n.w / 2}
                      y={n.y + n.h / 2 - 4}
                      textAnchor="middle"
                      className="ff-label"
                    >
                      {label}
                    </text>
                    <text
                      x={n.x + n.w / 2}
                      y={n.y + n.h / 2 + 13}
                      textAnchor="middle"
                      className="ff-sub"
                    >
                      add when needed
                    </text>
                  </>
                ) : (
                  <>
                    <text
                      x={n.x + n.w / 2}
                      y={n.y + n.h / 2 + (sub ? -4 : 5)}
                      textAnchor="middle"
                      className="ff-label"
                    >
                      {label}
                    </text>
                    {sub && (
                      <text
                        x={n.x + n.w / 2}
                        y={n.y + n.h / 2 + 13}
                        textAnchor="middle"
                        className="ff-sub"
                      >
                        {sub}
                      </text>
                    )}
                  </>
                )}
              </g>
            );
          })}
        </svg>
        <figcaption className="ff-legend">
          <span className="ff-key is-on">In the system</span>
          <span className="ff-key is-new">Added at this level</span>
          <span className="ff-key is-ghost">Not needed yet</span>
        </figcaption>
      </figure>

      <div id="ff-level-panel" className="ff-panel" aria-live="polite">
        <LevelFacts when={current.when} adds={current.adds} costs={current.costs} />
        <div className="ff-nav">
          <button
            type="button"
            className="ff-step"
            onClick={() => go(level - 1)}
            disabled={level === 1}
          >
            <ArrowLeft size={14} aria-hidden="true" /> Previous level
          </button>
          <button
            type="button"
            className="ff-step"
            onClick={() => go(level + 1)}
            disabled={level === 7}
          >
            Next level <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
