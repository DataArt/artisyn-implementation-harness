'use client';

import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CLOUD_LEVELS } from './data';
import LevelFacts from './LevelFacts';

const LAST = CLOUD_LEVELS.length;

/**
 * Six levels from one local agent to cloud agents, drawn as steps that rise. Five stand on the
 * ground, the last one sits past the cloud line. The chosen step opens its facts, with the shift
 * it asks of people.
 */
export default function CloudLadder() {
  const [level, setLevel] = useState(1);
  const current = CLOUD_LEVELS[level - 1];
  const go = (l: number) => setLevel(Math.min(LAST, Math.max(1, l)));

  function onStepsKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowRight') go(level + 1);
    else if (e.key === 'ArrowLeft') go(level - 1);
    else return;
    e.preventDefault();
  }

  return (
    <div className="ca-ladder">
      <div
        className="ca-steps"
        role="group"
        aria-label="Cloud readiness levels"
        onKeyDown={onStepsKey}
      >
        {CLOUD_LEVELS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            className={[
              'ca-step',
              l.where === 'cloud' ? 'is-cloud' : '',
              l.id === level ? 'is-active' : l.id < level ? 'is-done' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{ '--ca-rise': i } as CSSProperties}
            aria-pressed={l.id === level}
            aria-controls="ca-level-panel"
            onClick={() => setLevel(l.id)}
          >
            <span className="ca-step-num">{l.id}</span>
            <span className="ca-step-name">{l.name}</span>
            <span className="ca-step-bar" aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="ca-zones" aria-hidden="true">
        <span className="is-ground">On the ground</span>
        <span className="is-cloud">In the cloud</span>
      </div>

      <div id="ca-level-panel" className="ff-panel" aria-live="polite">
        <p className="ca-panel-title">
          Level {level} · <b>{current.name}</b>
          <span className={current.where === 'cloud' ? 'ca-where is-cloud' : 'ca-where'}>
            {current.where === 'cloud' ? 'In the cloud' : 'On the ground'}
          </span>
        </p>
        <LevelFacts
          when={current.when}
          adds={current.adds}
          costs={current.costs}
          people={current.people}
        />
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
            disabled={level === LAST}
          >
            Next level <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
