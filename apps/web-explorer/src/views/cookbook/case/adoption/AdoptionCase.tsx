import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Boxes,
  Gauge,
  Hammer,
  Rocket,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import Footer from '../../../../components/Footer';
import { ROUTE_PATHS } from '../../../../paths';
import { pct } from '../migration/parts';
import {
  DELIVERIES,
  FACTS,
  HANDOFFS,
  LOOP,
  PHASES,
  PILLARS,
  SCORES,
  SOURCE,
  STAGES,
  type Delivery,
} from './data';
import '../migration/migration-case.css';
import './adoption-case.css';

const PILLAR_ICONS: Record<string, LucideIcon> = {
  Build: Hammer,
  'Shared harness': Boxes,
  Context: BookOpen,
  Review: ShieldCheck,
  Measurement: Gauge,
  Release: Rocket,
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
function AdoptionCurve() {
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
            key={STAGES[i].id}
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
          key={STAGES[i].id}
          className={`ad-dot is-${STAGES[i].id}`}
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

/** Planned against actual on one shared scale, for one delivery. */
function DeliveryCard({ d }: { d: Delivery }) {
  const top = Math.max(d.plan.value, d.actual.value);
  return (
    <li className="ad-delivery">
      <h3>{d.name}</h3>
      <p className="ad-delivery-summary">{d.summary}</p>
      <dl className="ad-compare">
        {[d.plan, d.actual].map((row, i) => (
          <div key={row.label} className={i ? 'is-actual' : 'is-plan'}>
            <dt>{row.label}</dt>
            <dd>
              <span className="ad-compare-track" aria-hidden="true">
                <span style={{ width: pct(row.value, top) }} />
              </span>
              <span className="ad-compare-value">{row.text}</span>
            </dd>
          </div>
        ))}
      </dl>
      <ul className="ad-points">
        {d.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </li>
  );
}

export default function AdoptionCase() {
  return (
    <>
      <main className="container section mc-page ad-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">ADOPTION CASE · ENTERPRISE WEB ESTATE</span>
          <h1>Denial, resistance, acceptance, advocacy: an enterprise team adopts the harness.</h1>
          <p className="mc-hero-lead">
            One delivery team runs the websites of more than a dozen brands, on an estate built over
            many years. It moved to AI-first delivery with the implementation harness. It was not
            easy: about six weeks of hard workshops took the team through every stage of adoption,
            and the workshops still run every week. The numbers below are the client&apos;s
            published results and the team&apos;s own telemetry.
          </p>
          <a className="ad-source" href={SOURCE.url} target="_blank" rel="noopener noreferrer">
            <span className="ad-source-publisher">{SOURCE.publisher}</span>
            {SOURCE.label}
            <ArrowUpRight size={15} aria-hidden="true" />
            <span className="mc-sr-only"> (opens in a new tab)</span>
          </a>
          <ul className="mc-score">
            {SCORES.map((s, i) => (
              <li key={s.label} className={i === 0 ? 'is-lead' : undefined}>
                <span className="mc-score-label">{s.label}</span>
                <span className="mc-score-value">{s.value}</span>
                <span className="mc-score-detail">{s.detail}</span>
              </li>
            ))}
          </ul>
          <ul className="mc-facts">
            {FACTS.map((f) => (
              <li key={f.label}>
                <span className="mc-fact-value">{f.value}</span>
                <span className="mc-fact-label">{f.label}</span>
                <span className="mc-fact-detail">{f.detail}</span>
              </li>
            ))}
          </ul>
        </header>

        <section className="mc-block" aria-labelledby="ad-journey">
          <span className="mc-kicker">
            <b className="mc-kicker-num">01</b> The adoption curve
          </span>
          <h2 id="ad-journey">Nobody started as a fan</h2>
          <p className="mc-lead">
            The team went through every stage of adoption, and none of them could be skipped. The
            workshops were hard: every two weeks at first, then weekly. What moved the team on each
            time was evidence, not persuasion.
          </p>
          <AdoptionCurve />
          <ol className="ad-stages">
            {STAGES.map((s, i) => (
              <li key={s.id} className={`is-${s.id}`}>
                <span className="ad-stage-head">
                  <span className="ad-stage-num">{i + 1}</span>
                  <span className="ad-stage-when">{s.when}</span>
                </span>
                <h3>{s.name}</h3>
                <p className="ad-mood">{s.mood}</p>
                <dl>
                  <div>
                    <dt>What happened</dt>
                    <dd>{s.happened}</dd>
                  </div>
                  <div>
                    <dt>What moved it</dt>
                    <dd>{s.moved}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
          <p className="ad-note">
            The curve shows how the room felt, as the workshop leads saw it. The numbers on this
            page are measured.
          </p>

          <div className="ad-loop">
            <div className="ad-loop-head">
              <h3>After the curve: the workshops never stopped</h3>
              <p>
                Advocacy is not the finish line. The weekly workshops keep the team in touch, catch
                feedback early and turn it into steady improvements to the harness.
              </p>
            </div>
            <ol className="ad-loop-steps">
              {LOOP.map((step, i) => (
                <li key={step.title}>
                  <span className="ad-loop-num">{i + 1}</span>
                  <strong>{step.title}</strong>
                  <span>{step.body}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mc-block" aria-labelledby="ad-pods">
          <span className="mc-kicker">
            <b className="mc-kicker-num">02</b> Team model
          </span>
          <h2 id="ad-pods">From handoffs to pods</h2>
          <p className="mc-lead">
            Before, each feature passed through separate teams, with a handoff at every step. Now
            one cross-functional pod owns a feature end to end, and the harness gives every pod the
            same way of working.
          </p>
          <div className="ad-shift">
            <figure className="mc-card ad-shift-before">
              <figcaption>Before: a handoff at every step</figcaption>
              <ol className="ad-chain">
                {HANDOFFS.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
              <span className="ad-shift-note">{HANDOFFS.length - 1} handoffs per feature</span>
            </figure>
            <span className="ad-shift-arrow" aria-hidden="true">
              <ArrowRight size={22} />
            </span>
            <figure className="mc-card ad-shift-after">
              <figcaption>After: one pod, end to end</figcaption>
              <ul className="ad-pod">
                {HANDOFFS.map((h) => (
                  <li key={h}>{h}</li>
                ))}
                <li className="is-business">Business stakeholder</li>
                <li className="is-harness">Claude Code + harness</li>
              </ul>
              <span className="ad-shift-note">0 handoffs inside the pod</span>
            </figure>
          </div>
          <ol className="ad-phases">
            {PHASES.map((p, i) => (
              <li key={p.name}>
                <span className="ad-phase-num">Phase {i + 1}</span>
                <h3>{p.name}</h3>
                <p>{p.summary}</p>
                <ul>
                  {p.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section className="mc-block" aria-labelledby="ad-harness">
          <span className="mc-kicker">
            <b className="mc-kicker-num">03</b> The harness at work
          </span>
          <h2 id="ad-harness">How the harness runs every pod</h2>
          <p className="mc-lead">
            The same harness sits in each of the 14 repositories: skills, agents and documentation
            templates, tailored per repository. Documentation is written and approved first; Claude
            Code builds from it.
          </p>
          <ul className="ad-pillars">
            {PILLARS.map((p) => {
              const Icon = PILLAR_ICONS[p.name] ?? Boxes;
              return (
                <li key={p.name}>
                  <span className="mc-gain-head">
                    <span className="mc-gain-icon">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <h3>{p.name}</h3>
                  </span>
                  <span className="ad-pillar-metric">{p.metric}</span>
                  <p>{p.body}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mc-block" aria-labelledby="ad-results">
          <span className="mc-kicker">
            <b className="mc-kicker-num">04</b> Results
          </span>
          <h2 id="ad-results">Live in production, not a pilot</h2>
          <p className="mc-lead">
            This is how the client&apos;s brand websites are built and released today. Two
            deliveries show what it looks like.
          </p>
          <ul className="ad-deliveries">
            {DELIVERIES.map((d) => (
              <DeliveryCard key={d.name} d={d} />
            ))}
          </ul>
          <div className="mc-callouts ad-outcomes">
            <p>
              <span className="mc-callout-value">40%</span>
              lower running cost, at most. Most of it comes from the pod model, which removed the
              handoffs.
            </p>
            <p>
              <span className="mc-callout-value">30%</span>
              shorter lead time from idea to code-complete, against tickets estimated before the
              program. This is the AI-assisted engineering.
            </p>
          </div>
        </section>

        <section className="mc-block mc-cta" aria-labelledby="ad-next">
          <h2 id="ad-next">Take the same path</h2>
          <p className="mc-lead">
            The Team Adoption Path lays out the steps this team went through, one opening the next.
            Start there, then install the harness in your own repositories.
          </p>
          <div className="hero-actions">
            <Link href={ROUTE_PATHS.teamAdoptionPath} className="button button-primary">
              Team Adoption Path <ArrowRight size={16} />
            </Link>
            <Link href="/get-started/" className="button button-outline">
              Get started <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
