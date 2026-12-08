import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Footer from '../../components/Footer';
import { ALTERNATIVES, ROUTE_PATHS, vsPath } from '../../paths';
import { FEATURE_GROUPS, STATS } from './data';
import { VISUALS } from './visuals';
import Applicability from './Applicability';
import Concepts from './Concepts';
import '../cookbook/case/migration/migration-case.css';
import './alternatives.css';

/**
 * The Harness hub: what the harness does, group by group, the tools it is compared with,
 * then which flow fits a task. Each comparison page reuses the groups as its rows.
 */
export default function AlternativesHub() {
  return (
    <>
      <main className="container section mc-page al-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">HARNESS</span>
          <h1>The Implementation Harness, feature by feature.</h1>
          <p className="mc-hero-lead">
            What the harness does, in pictures. Every comparison measures the other tool on these
            same {FEATURE_GROUPS.length} groups.
          </p>
          <ul className="al-stats">
            {STATS.map((s) => (
              <li key={s.label}>
                <span className="al-stat-value">{s.value}</span>
                <span className="al-stat-label">{s.label}</span>
              </li>
            ))}
          </ul>
        </header>

        <section className="mc-block" aria-labelledby="al-concepts">
          <span className="mc-kicker">
            <b className="mc-kicker-num">01</b> Concepts
          </span>
          <h2 id="al-concepts">The ideas behind it</h2>
          <Concepts />
        </section>

        <section className="mc-block" aria-labelledby="al-features">
          <span className="mc-kicker">
            <b className="mc-kicker-num">02</b> Features
          </span>
          <h2 id="al-features">What the harness does</h2>
          <ol className="al-groups">
            {FEATURE_GROUPS.map((g, i) => {
              const Visual = VISUALS[g.id];
              return (
                <li key={g.id} className={`al-group is-${g.id}`}>
                  <span className="al-group-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{g.title}</h3>
                  <p className="al-group-summary">{g.summary}</p>
                  {Visual && <Visual />}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mc-block" aria-labelledby="al-compare">
          <span className="mc-kicker">
            <b className="mc-kicker-num">03</b> vs
          </span>
          <h2 id="al-compare">How it compares</h2>
          <p className="mc-lead">
            Each comparison is checked against the other tool&apos;s own docs, cites them, and
            carries the date it was checked. They are being written now. Only engineering harnesses
            are compared here; coding agents such as Pi and platforms such as Glean sit on other
            shelves of the <Link href={ROUTE_PATHS.agenticStack}>agentic stack</Link>.
          </p>
          <ul className="al-alts">
            {ALTERNATIVES.map((alt) => (
              <li key={alt.slug}>
                <Link href={vsPath(alt.slug)} className="al-alt">
                  <span className="al-alt-vs">vs</span>
                  <span className="al-alt-name">{alt.name}</span>
                  <span className="al-alt-summary">{alt.summary}</span>
                  <span className="al-alt-foot">
                    Comparison coming soon
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mc-block" aria-labelledby="al-flow">
          <span className="mc-kicker">
            <b className="mc-kicker-num">04</b> First decision
          </span>
          <h2 id="al-flow">Before you start: pick a flow</h2>
          <p className="mc-lead">
            Not every task needs a lifecycle. Match the flow to how complex the task is.
          </p>
          <Applicability />
        </section>
      </main>
      <Footer />
    </>
  );
}
