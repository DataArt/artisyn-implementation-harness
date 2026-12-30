import Link from 'next/link';
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Files,
  FlaskConical,
  Gauge,
  GitPullRequest,
  Search,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import Footer from '../../../../components/Footer';
import { repoUrl } from '../../../../env';
import { ROUTE_PATHS } from '../../../../paths';
import { seriesDark } from '../../../../theme';
import {
  ARTICLE,
  BEFORE_AFTER,
  CONSISTENT,
  DESIGN_FUNNEL,
  DESIGN_REVIEWS,
  DEVIATIONS,
  type FunnelStep,
  FACTS,
  FINDINGS_BY_RESOLUTION,
  FINDINGS_BY_STAGE,
  GAINS,
  PRACTICES,
  STANDARDS,
  STORY_FOLDER,
  type Comparison,
} from '../../../../data/migration-case';
import { dollars, minutes, pct, sum } from '../../../../format';
import LifecycleExplorer from './LifecycleExplorer';
import { DataTable, Legend } from './parts';
import TimeAndCost from './TimeAndCost';
import { HUMAN_TIME, LANES, TOTAL_COST, TOTAL_TIME, laneTotal } from './time';
import '../../../../components/article.css';

const GAIN_ICONS: Record<string, LucideIcon> = {
  'Static pages': Files,
  'Search engines': Search,
  'AI agents': Bot,
  Security: ShieldCheck,
  Tests: FlaskConical,
  'CI/CD': GitPullRequest,
  Lighthouse: Gauge,
  Accessibility,
};

const FINDINGS = sum(FINDINGS_BY_STAGE.map((f) => f.value));
const EARLY = FINDINGS_BY_STAGE[0];

/** The four numbers a reader should leave with, each with the split behind it. */
function Scoreboard() {
  const [agent, developer, other] = LANES.map((l) => laneTotal(l.key));
  return (
    <ul className="mc-score">
      <li className="is-lead">
        <span className="mc-score-label">Tracked time, design to merge-ready</span>
        <span className="mc-score-value">{minutes(TOTAL_TIME)}</span>
        <span className="mc-score-split" aria-hidden="true">
          {LANES.map((l, i) => (
            <span
              key={l.key}
              style={{ width: pct([agent, developer, other][i], TOTAL_TIME), background: l.color }}
            />
          ))}
        </span>
        <span className="mc-score-detail">
          <b className="is-agent">{minutes(agent)}</b> agent ·{' '}
          <b className="is-developer">{minutes(developer)}</b> developer ·{' '}
          <b className="is-other">{minutes(other)}</b> CI
        </span>
      </li>
      <li>
        <span className="mc-score-label">Developer time</span>
        <span className="mc-score-value">{minutes(HUMAN_TIME)}</span>
        <span className="mc-score-detail">reading, deciding and signing off</span>
      </li>
      <li>
        <span className="mc-score-label">Lighthouse score</span>
        <span className="mc-score-value">
          58 <span className="mc-arrow">→</span> 97
        </span>
        <span className="mc-score-detail">landing page; blocking time 4,290 → 50 ms</span>
      </li>
      <li>
        <span className="mc-score-label">Docs updated</span>
        <span className="mc-score-value">25</span>
        <span className="mc-score-detail">
          HLD, LLD, guides and READMEs, in the same pull request
        </span>
      </li>
    </ul>
  );
}

function FindingsChart() {
  const most = Math.max(...FINDINGS_BY_STAGE.map((f) => f.value));
  return (
    <figure className="mc-chart">
      <figcaption>Where each of the {FINDINGS} findings was first caught</figcaption>
      <div className="mc-rows">
        {FINDINGS_BY_STAGE.map((f, i) => (
          <div className="mc-row" key={f.label}>
            <span className="mc-row-label">{f.label}</span>
            <span className="mc-track" aria-hidden="true">
              <span
                className="mc-seg"
                style={{
                  width: pct(f.value, most),
                  background: i === 0 ? seriesDark[0] : '#3a4a5c',
                }}
                title={`${f.label}: ${f.value} findings`}
              />
            </span>
            <span className="mc-row-value">{f.value}</span>
          </div>
        ))}
      </div>
      <DataTable
        caption="Findings by the stage that caught them"
        head={['Stage', 'Findings']}
        rows={FINDINGS_BY_STAGE.map((f) => [f.label, f.value])}
      />
    </figure>
  );
}

function ResolutionChart() {
  const items = FINDINGS_BY_RESOLUTION.map((r, i) => ({ ...r, color: seriesDark[i] }));
  return (
    <figure className="mc-chart">
      <figcaption>How the {FINDINGS} findings were closed</figcaption>
      <div className="mc-stack" aria-hidden="true">
        {items.map((r) => (
          <span
            key={r.label}
            className="mc-seg"
            style={{ width: pct(r.value, FINDINGS), background: r.color }}
            title={`${r.label}: ${r.value}`}
          >
            {r.value / FINDINGS >= 0.12 ? r.value : ''}
          </span>
        ))}
      </div>
      <Legend items={items.map((r) => ({ label: `${r.label} (${r.value})`, color: r.color }))} />
      <DataTable
        caption="Findings by resolution"
        head={['Resolution', 'Findings']}
        rows={FINDINGS_BY_RESOLUTION.map((r) => [r.label, r.value])}
      />
    </figure>
  );
}

/** One before/after measure: the change up top, then paired bars on a shared scale. */
function Delta({ row }: { row: Comparison }) {
  const top = row.bars ? Math.max(...row.bars) || 1 : 1;
  return (
    <li className={`mc-delta is-${row.tone}`}>
      <span className="mc-delta-head">
        <span className="mc-delta-metric">{row.metric}</span>
        <span className="mc-delta-chip">{row.delta}</span>
      </span>
      <dl className="mc-delta-pair">
        {(['Vite', 'Next.js'] as const).map((label, i) => (
          <div key={label} className={i ? 'is-after' : 'is-before'}>
            <dt>{label}</dt>
            <dd>
              {row.bars && (
                <span className="mc-delta-track" aria-hidden="true">
                  <span style={{ width: pct(Math.max(row.bars[i], top * 0.015), top) }} />
                </span>
              )}
              <span className="mc-delta-value">{i ? row.after : row.before}</span>
            </dd>
          </div>
        ))}
      </dl>
      {row.note && <span className="mc-note">{row.note}</span>}
    </li>
  );
}

/** Bold every number in a note, so the counts read at a glance. */
const boldNumbers = (note: string) =>
  note.split(/(\d+)/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

/** A step's note; a split step shows its two counts in colour with a bar under them. */
function FunnelNote({ step }: { step: FunnelStep }) {
  const { split } = step;
  if (!split) return <span className="mc-funnel-note">{boldNumbers(step.note)}</span>;
  return (
    <>
      <span className="mc-funnel-note mc-funnel-split-note">
        <b className="is-other">{split.evidence}</b> settled by evidence,{' '}
        <b className="is-developer">{split.developer}</b> by the developer
      </span>
      <span className="mc-funnel-split" aria-hidden="true">
        <span className="is-evidence" style={{ width: pct(split.evidence, step.value) }} />
        <span className="is-decided" style={{ width: pct(split.developer, step.value) }} />
      </span>
    </>
  );
}

/** What the design session weighed, as a chain from the decisions framed to those recorded. */
function DesignFunnel() {
  return (
    <div className="mc-design">
      <h3 className="mc-subhead">Weighed before any code: the design session</h3>
      <ol className="mc-funnel">
        {DESIGN_FUNNEL.map((f) => (
          <li key={f.label}>
            <span className="mc-funnel-value">{f.value}</span>
            <span className="mc-funnel-label">{f.label}</span>
            <FunnelNote step={f} />
          </li>
        ))}
      </ol>
      <ul className="mc-reviews">
        {DESIGN_REVIEWS.map((r) => (
          <li key={r.label}>
            <span className="mc-review-value">{r.value}</span>
            <span>
              <strong>{r.label}</strong> {r.note}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MigrationCase() {
  const story = `${repoUrl}/tree/main/${STORY_FOLDER.split('/').map(encodeURIComponent).join('/')}`;
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">MIGRATION CASE · VITE → NEXT.JS</span>
          <h1>A full framework migration in one working day, with every decision on record.</h1>
          <p className="mc-hero-lead">
            This site moved from a single-page Vite app to a statically exported Next.js site: new
            routing, per-page SEO, a hashed security policy, agent tools, and the tests and docs to
            match. The harness ran it from design to merge. Every number below comes from the
            run&apos;s own records, not from estimates.
          </p>
          <Scoreboard />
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

        <section className="mc-block" aria-labelledby="mc-findings">
          <span className="mc-kicker">
            <b className="mc-kicker-num">01</b> Quality
          </span>
          <h2 id="mc-findings">Problems surface early, and all of them close</h2>
          <DesignFunnel />
          <div className="mc-callouts">
            <p>
              <span className="mc-callout-value">
                {Math.round((EARLY.value / FINDINGS) * 100)}%
              </span>
              of findings caught by the {EARLY.label.toLowerCase()}, before a line of code changed
            </p>
            <p>
              <span className="mc-callout-value">0</span>
              findings left open: each fixed, documented, accepted with a reason, or tracked as debt
              with an owner
            </p>
          </div>
          <h3 className="mc-subhead">Where findings were caught, and how they closed</h3>
          <div className="mc-pair">
            <FindingsChart />
            <ResolutionChart />
          </div>
          <h3 className="mc-subhead">
            {sum(DEVIATIONS.map((d) => d.value))} deviations from the approved design, each decided
          </h3>
          <ul className="mc-deviations">
            {DEVIATIONS.map((d) => (
              <li key={d.label}>
                <span className="mc-dev-count">{d.value}</span>
                <span>
                  <strong>{d.label}</strong> {d.note}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mc-block" aria-labelledby="mc-standards">
          <span className="mc-kicker">
            <b className="mc-kicker-num">02</b> Industry standards
          </span>
          <h2 id="mc-standards">Grounded in industry standards</h2>
          <p className="mc-lead">
            The harness is not a set of clever prompts. It applies the practices Anthropic describes
            for agents that work across many sessions, and it checks the work against public
            standards. The same stages, gates and record run on every change, so a good result does
            not depend on one lucky session.
          </p>
          <div className="mc-grounding">
            <a className="mc-article" href={ARTICLE.url} target="_blank" rel="noopener noreferrer">
              <span className="mc-article-source">
                {ARTICLE.source} · {ARTICLE.date}
              </span>
              <span className="mc-article-title">{ARTICLE.title}</span>
              <span className="mc-article-body">
                Long tasks fail when an agent tries to do everything at once or declares victory
                early. The article&apos;s answer: a fixed feature list, one feature at a time,
                progress written down, tests run like a user, and a state fit to merge.
              </span>
              <span className="mc-article-cta">
                Read the article <ArrowUpRight size={15} aria-hidden="true" />
                <span className="mc-sr-only"> (opens in a new tab)</span>
              </span>
            </a>
            <div className="mc-claims">
              <div className="mc-claim">
                <h3>Repeatable, not lucky</h3>
                <p>
                  Every change goes through the same lifecycle, gates and record. This site is built
                  that way day to day; see the <Link href={ROUTE_PATHS.dogfood}>Dogfood case</Link>.
                </p>
              </div>
              <div className="mc-claim">
                <h3>Worth the price</h3>
                <p>
                  <b>{dollars(TOTAL_COST)}</b> of AI usage bought a reviewed design, 31 delivered
                  steps, 151 tests, 25 updated docs and 58 closed findings, in one pull request.
                </p>
              </div>
            </div>
          </div>
          <table className="mc-practices">
            <caption>How the harness applies each practice, and what this run shows</caption>
            <thead>
              <tr>
                <th scope="col">Practice from the article</th>
                <th scope="col">In the harness</th>
                <th scope="col">In this run</th>
              </tr>
            </thead>
            <tbody>
              {PRACTICES.map((p) => (
                <tr key={p.practice}>
                  <th scope="row">{p.practice}</th>
                  <td>{p.harness}</td>
                  <td>{p.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="mc-standards" aria-label="Public standards the run was checked against">
            {STANDARDS.map((st) => (
              <li key={st.name}>
                <strong>{st.name}</strong>
                <span>{st.use}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mc-block" aria-labelledby="mc-gains">
          <span className="mc-kicker">
            <b className="mc-kicker-num">03</b> Outcome
          </span>
          <h2 id="mc-gains">What the site gained: faster, findable, ready for agents</h2>
          <p className="mc-lead">
            The framework was never the point. The migration turned a single-page app into a site
            that search engines can index page by page and AI agents can query directly, with the
            tests and gates that keep it that way. One change, eight capabilities.
          </p>
          <ul className="mc-gains">
            {GAINS.map((g) => {
              const Icon = GAIN_ICONS[g.area] ?? Files;
              return (
                <li key={g.area}>
                  <span className="mc-gain-head">
                    <span className="mc-gain-icon">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <h3>{g.area}</h3>
                  </span>
                  <span className="mc-gain-metric">{g.metric}</span>
                  <dl className="mc-gain-change">
                    <div>
                      <dt>Before</dt>
                      <dd>{g.before}</dd>
                    </div>
                    <div>
                      <dt>After</dt>
                      <dd>{g.after}</dd>
                    </div>
                  </dl>
                  <p>{g.value}</p>
                </li>
              );
            })}
          </ul>
          <h3 className="mc-subhead">Before and after, measured: one honest trade-off</h3>
          <p className="mc-lead">
            Lighthouse 13.4.1, mobile, simulated throttling, the same local setup for both builds.
            Page measures are for the landing page.
          </p>
          <ul className="mc-deltas">
            {BEFORE_AFTER.map((row) => (
              <Delta key={row.metric} row={row} />
            ))}
          </ul>
          <DataTable
            caption="Before and after, Vite and Next.js"
            head={['Measure', 'Vite', 'Next.js', 'Change']}
            rows={BEFORE_AFTER.map((r) => [r.metric, r.before, r.after, r.delta])}
          />
        </section>

        <TimeAndCost />

        <LifecycleExplorer />

        <section className="mc-block" aria-labelledby="mc-consistent">
          <span className="mc-kicker">
            <b className="mc-kicker-num">06</b> Consistency
          </span>
          <h2 id="mc-consistent">What stayed consistent</h2>
          <p className="mc-lead">
            A prompt can rewrite a page in minutes. A migration also needs the plan, the gates and
            the record that keep code, tests and docs telling the same story. That is what made a
            change this size safe to merge in one day.
          </p>
          <ul className="mc-consistent">
            {CONSISTENT.map((c, i) => (
              <li key={c.title}>
                <span className="mc-consistent-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mc-block mc-cta" aria-labelledby="mc-next">
          <h2 id="mc-next">Run your own</h2>
          <p className="mc-lead">
            Install the harness, then start a large change with{' '}
            <code className="mono">/design</code> and deliver it with{' '}
            <code className="mono">/dev</code>. Everything behind this page, the design, the
            solution and the implementation report with its metrics, sits together in one story
            folder.
          </p>
          <div className="hero-actions">
            <Link href={ROUTE_PATHS.getStarted} className="button button-primary">
              Get started <ArrowRight size={16} />
            </Link>
            <a href={story} className="button button-outline">
              See the whole story <ArrowUpRight size={16} />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
