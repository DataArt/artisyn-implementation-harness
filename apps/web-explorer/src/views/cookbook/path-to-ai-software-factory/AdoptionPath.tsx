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
    <div className="ap-path">
      <figure className="ap-scurve">
        <svg viewBox="0 0 1000 350" role="img" aria-labelledby="ap-scurve-desc">
          <desc id="ap-scurve-desc">
            An S-curve of capability through four stages: Ideation (experiment), Assisted (pilot),
            Governed (scale) and Factory (optimize). You are here: Assisted. A dashed arrow jumps
            from Assisted straight to Factory, marked Skipping stages.
          </desc>
          <defs>
            <linearGradient
              id="ap-curve-grad"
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
            <clipPath id="ap-curve-reach">
              <rect x="0" y="0" height="350" className="ap-reach" style={{ width: step.at[0] }} />
            </clipPath>
            <marker
              id="ap-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10" fill="none" className="ap-jump-head" />
            </marker>
          </defs>
          <line x1="60" y1="270" x2="960" y2="270" className="ap-axis" />
          <line x1="60" y1="270" x2="60" y2="14" className="ap-axis" />
          <text x="76" y="14" dominantBaseline="hanging" className="ap-axis-label">
            Capability
          </text>
          {STEPS.map((s) => (
            <line
              key={s.name}
              x1={s.at[0]}
              y1={s.at[1]}
              x2={s.at[0]}
              y2="270"
              className="ap-drop"
            />
          ))}
          <path d="M60,250 C400,250 520,60 960,55" className="ap-curve-base" />
          <path
            d="M60,250 C400,250 520,60 960,55"
            className="ap-curve"
            clipPath="url(#ap-curve-reach)"
          />
          <path d="M321,209 C350,70 600,10 805,48" className="ap-jump" markerEnd="url(#ap-arrow)" />
          <text x="560" y="34" textAnchor="middle" className="ap-jump-label">
            Skipping stages
          </text>
          <circle cx={STEPS[START].at[0]} cy={STEPS[START].at[1]} className="ap-here-ring" />
          <text x={STEPS[START].at[0] + 30} y={STEPS[START].at[1] + 34} className="ap-here-label">
            You are here
          </text>
          {STEPS.map((s, i) => (
            <g
              key={s.name}
              className={i === active ? 'ap-stop is-active' : 'ap-stop'}
              onClick={() => setActive(i)}
            >
              <circle
                cx={s.at[0]}
                cy={s.at[1]}
                className="ap-dot"
                style={{ fill: i <= active ? s.color : undefined }}
              />
              <text x={s.at[0]} y="304" textAnchor="middle" className="ap-stage-name">
                {s.name}
              </text>
              <text x={s.at[0]} y="334" textAnchor="middle" className="ap-stage-mode">
                {s.mode}
              </text>
            </g>
          ))}
        </svg>
        <figcaption>{caption}</figcaption>
      </figure>

      <div className="ap-steps" role="group" aria-label="Adoption stages">
        {STEPS.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={i === active ? 'ap-step is-active' : 'ap-step'}
            style={{ '--ap-step': s.color } as React.CSSProperties}
            aria-pressed={i === active}
            aria-controls="ap-step-panel"
            onClick={() => setActive(i)}
          >
            <span className="ap-step-num">{String(i + 1).padStart(2, '0')}</span>
            <b>{s.title}</b>
            <span>{s.mode}</span>
          </button>
        ))}
      </div>

      <div
        id="ap-step-panel"
        className="ap-step-panel"
        style={{ '--ap-step': step.color } as React.CSSProperties}
        aria-live="polite"
      >
        <div className="ap-step-head">
          <b>{step.title}</b>
          <span className="ap-adopt-mode">{step.mode}</span>
          {step.here && <span className="ap-here">You are here</span>}
        </div>
        <p>{step.body}</p>
        <div className="ap-step-cols">
          <div>
            <span className="ap-step-to is-now">What it looks like</span>
            <ul className="ap-looks">
              {step.looksLike.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="ap-step-to">
              {next ? (
                <>
                  To reach <b>{next.title}</b>
                </>
              ) : (
                'To keep improving'
              )}
            </span>
            <ul className="ap-actions">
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
