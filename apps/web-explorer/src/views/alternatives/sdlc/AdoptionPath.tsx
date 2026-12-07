'use client';

import { useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { ADOPTION } from './data';

const STEPS = ADOPTION.steps;
const START = STEPS.findIndex((s) => s.here);

/** Curve x range, for placing each stage's colour stop on the gradient. */
const X0 = 60;
const X1 = 960;

/**
 * Capability along an S-curve, four stages you can step through. The chosen stage pushes the
 * coloured curve up to its dot, and the panel lists what moves a team to the next stage.
 */
export default function AdoptionPath({ caption }: { caption: ReactNode }) {
  const [active, setActive] = useState(START);
  const step = STEPS[active];
  const next = STEPS[active + 1];

  return (
    <div className="sl-path">
      <figure className="sl-scurve">
        <svg viewBox="0 0 1000 350" role="img" aria-labelledby="sl-scurve-desc">
          <desc id="sl-scurve-desc">
            An S-curve of capability through four stages: Ideation (experiment), Assisted (pilot),
            Governed (scale) and Factory (optimize). You are here: Assisted. A dashed arrow jumps
            from Assisted straight to Factory, marked Skipping stages.
          </desc>
          <defs>
            <linearGradient
              id="sl-curve-grad"
              gradientUnits="userSpaceOnUse"
              x1={X0}
              x2={X1}
              y1="0"
              y2="0"
            >
              {STEPS.map((s) => (
                <stop key={s.name} offset={(s.at[0] - X0) / (X1 - X0)} stopColor={s.color} />
              ))}
            </linearGradient>
            <clipPath id="sl-curve-reach">
              <rect x="0" y="0" height="350" className="sl-reach" style={{ width: step.at[0] }} />
            </clipPath>
            <marker
              id="sl-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10" fill="none" className="sl-jump-head" />
            </marker>
          </defs>
          <line x1="60" y1="270" x2="960" y2="270" className="sl-axis" />
          <line x1="60" y1="270" x2="60" y2="14" className="sl-axis" />
          <text x="76" y="14" dominantBaseline="hanging" className="sl-axis-label">
            Capability
          </text>
          {STEPS.map((s) => (
            <line
              key={s.name}
              x1={s.at[0]}
              y1={s.at[1]}
              x2={s.at[0]}
              y2="270"
              className="sl-drop"
            />
          ))}
          <path d="M60,250 C400,250 520,60 960,55" className="sl-curve-base" />
          <path
            d="M60,250 C400,250 520,60 960,55"
            className="sl-curve"
            clipPath="url(#sl-curve-reach)"
          />
          <path d="M321,209 C350,70 600,10 805,48" className="sl-jump" markerEnd="url(#sl-arrow)" />
          <text x="560" y="34" textAnchor="middle" className="sl-jump-label">
            Skipping stages
          </text>
          <circle cx={STEPS[START].at[0]} cy={STEPS[START].at[1]} className="sl-here-ring" />
          <text x={STEPS[START].at[0] + 30} y={STEPS[START].at[1] + 34} className="sl-here-label">
            You are here
          </text>
          {STEPS.map((s, i) => (
            <g
              key={s.name}
              className={i === active ? 'sl-stop is-active' : 'sl-stop'}
              onClick={() => setActive(i)}
            >
              <circle
                cx={s.at[0]}
                cy={s.at[1]}
                className="sl-dot"
                style={{ fill: i <= active ? s.color : undefined }}
              />
              <text x={s.at[0]} y="304" textAnchor="middle" className="sl-stage-name">
                {s.name}
              </text>
              <text x={s.at[0]} y="334" textAnchor="middle" className="sl-stage-mode">
                {s.mode}
              </text>
            </g>
          ))}
        </svg>
        <figcaption>{caption}</figcaption>
      </figure>

      <div className="sl-steps" role="group" aria-label="Adoption stages">
        {STEPS.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={i === active ? 'sl-step is-active' : 'sl-step'}
            style={{ '--sl-step': s.color } as React.CSSProperties}
            aria-pressed={i === active}
            aria-controls="sl-step-panel"
            onClick={() => setActive(i)}
          >
            <span className="sl-step-num">{String(i + 1).padStart(2, '0')}</span>
            <b>{s.title}</b>
            <span>{s.mode}</span>
          </button>
        ))}
      </div>

      <div
        id="sl-step-panel"
        className="sl-step-panel"
        style={{ '--sl-step': step.color } as React.CSSProperties}
        aria-live="polite"
      >
        <div className="sl-step-head">
          <b>{step.title}</b>
          <span className="sl-adopt-mode">{step.mode}</span>
          {step.here && <span className="sl-here">You are here</span>}
        </div>
        <p>{step.body}</p>
        <div className="sl-step-cols">
          <div>
            <span className="sl-step-to is-now">What it looks like</span>
            <ul className="sl-looks">
              {step.looksLike.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="sl-step-to">
              {next ? (
                <>
                  To reach <b>{next.title}</b>
                </>
              ) : (
                'To keep improving'
              )}
            </span>
            <ul className="sl-actions">
              {step.actions.map((a) => (
                <li key={a}>
                  <ArrowRight size={14} aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
