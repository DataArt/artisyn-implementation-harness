import { pct } from '../format';
import './adoption-journey.css';

/**
 * The adoption journey: a curve from doubt to buy-in, the four stages under it, and the
 * workshop loop that keeps running after it. The Adoption case and the Onboarding overview
 * both render it, each with its own wording.
 */

/** One stage of the adoption curve, in order: denial, resistance, acceptance, advocacy. */
export type Stage = {
  id: 'denial' | 'resistance' | 'acceptance' | 'advocacy';
  name: string;
  when: string;
  /** The room's mood, summarised by the people who ran the workshops. */
  mood: string;
  happened: string;
  moved: string;
};

type LoopStep = { title: string; body: string };

type Props = {
  stages: Stage[];
  note: string;
  loopTitle: string;
  loopText: string;
  loop: LoopStep[];
  /** Labels of the two facts under each stage. */
  happenedLabel?: string;
  movedLabel?: string;
};

/** The curve's points, one per stage, on a 1000 × 220 grid: low is doubt, high is buy-in. */
const POINTS = [
  [125, 120],
  [375, 176],
  [625, 92],
  [875, 36],
];
const CURVE =
  'M0,112 C60,112 90,120 125,120 S300,178 375,176 S560,94 625,92 S820,37 875,36 S960,30 1000,28';

/** The adoption curve: a drawn line with one dot per stage, and the stages as cards under it. */
function AdoptionCurve({ stages }: { stages: Stage[] }) {
  return (
    <div className="ad-curve">
      <svg
        className="ad-curve-svg"
        viewBox="0 0 1000 220"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="ad-line" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#8c9dad" />
            <stop offset="0.38" stopColor="#f09a72" />
            <stop offset="0.62" stopColor="#7db2f0" />
            <stop offset="1" stopColor="#5fd0a6" />
          </linearGradient>
          <linearGradient id="ad-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#7c6cf0" stopOpacity="0.22" />
            <stop offset="1" stopColor="#7c6cf0" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${CURVE} L1000,220 L0,220 Z`} fill="url(#ad-fill)" />
        <path
          d={CURVE}
          fill="none"
          stroke="url(#ad-line)"
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
        />
        {POINTS.map(([x, y], i) => (
          <line
            key={stages[i].id}
            x1={x}
            x2={x}
            y1={y}
            y2={220}
            className="ad-curve-drop"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {POINTS.map(([x, y], i) => (
        <span
          key={stages[i].id}
          className={`ad-dot is-${stages[i].id}`}
          style={{ left: pct(x, 1000), top: pct(y, 220) }}
          aria-hidden="true"
        />
      ))}
      <span className="ad-axis" aria-hidden="true">
        <span>doubt</span>
        <span>buy-in</span>
      </span>
    </div>
  );
}

export default function AdoptionJourney({
  stages,
  note,
  loopTitle,
  loopText,
  loop,
  happenedLabel = 'What happened',
  movedLabel = 'What moved it',
}: Props) {
  return (
    <div className="ad-journey">
      <AdoptionCurve stages={stages} />
      <ol className="ad-stages">
        {stages.map((s, i) => (
          <li key={s.id} className={`is-${s.id}`}>
            <span className="ad-stage-head">
              <span className="ad-stage-num">{i + 1}</span>
              <span className="ad-stage-when">{s.when}</span>
            </span>
            <h3>{s.name}</h3>
            <p className="ad-mood">{s.mood}</p>
            <dl>
              <div>
                <dt>{happenedLabel}</dt>
                <dd>{s.happened}</dd>
              </div>
              <div>
                <dt>{movedLabel}</dt>
                <dd>{s.moved}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
      <p className="ad-note">{note}</p>

      <div className="ad-loop">
        <div className="ad-loop-head">
          <h3>{loopTitle}</h3>
          <p>{loopText}</p>
        </div>
        <ol className="ad-loop-steps">
          {loop.map((step, i) => (
            <li key={step.title}>
              <span className="ad-loop-num">{i + 1}</span>
              <strong>{step.title}</strong>
              <span>{step.body}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
