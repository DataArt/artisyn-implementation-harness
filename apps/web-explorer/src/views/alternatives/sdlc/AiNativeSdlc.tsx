import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import Footer from '../../../components/Footer';
import { ROUTE_PATHS } from '../../../paths';
import { ADOPTION, AGREEMENTS, AS_OF, DRO, TERMS } from './data';
import AdoptionPath from './AdoptionPath';
import SdlcExplorer from './SdlcExplorer';
import '../../cookbook/case/migration/migration-case.css';
import '../stack/stack.css';
import './sdlc.css';

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="sl-ext">
      {children}
      <ArrowUpRight size={14} aria-hidden="true" />
      <span className="as-sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * The AI-native SDLC: the names in circulation, the traditional cycle, four readings and a merged
 * one over the six stages, the few stages the Implementation Harness covers, the core concepts
 * and the adoption path.
 */
export default function AiNativeSdlc() {
  return (
    <>
      <main className="container section mc-page as-page sl-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">HARNESS · AI-NATIVE SDLC</span>
          <h1>One lifecycle, many names, no standard yet.</h1>
          <p className="mc-hero-lead">
            SDLC, AI-DLC, ADLC, agentic development, product development. Every vendor now describes
            the software lifecycle with agents in it, and no two describe it the same way. Here are
            the traditional cycle and four readings side by side, a merged one, and the parts the
            Implementation Harness covers.
          </p>
          <p className="as-asof">
            State as of <time dateTime={AS_OF.iso}>{AS_OF.label}</time>. There is no single vision
            or convention yet, so check the date.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="sl-names">
          <span className="mc-kicker">
            <b className="mc-kicker-num">01</b> The names
          </span>
          <h2 id="sl-names">Six terms for overlapping ideas</h2>
          <dl className="sl-terms">
            {TERMS.map((t) => (
              <div key={t.term}>
                <dt>
                  {t.url ? (
                    <a href={t.url} target="_blank" rel="noopener noreferrer" className="sl-ext">
                      {t.term}
                      <ArrowUpRight size={14} aria-hidden="true" />
                      <span className="as-sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    t.term
                  )}
                </dt>
                <dd>{t.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mc-block" aria-labelledby="sl-readings">
          <span className="mc-kicker">
            <b className="mc-kicker-num">02</b> The readings
          </span>
          <h2 id="sl-readings">The traditional cycle and four readings on six stages</h2>
          <p className="mc-lead">
            Each reading is laid over the traditional six stages, Plan to Maintain, each in its own
            colour, and links to its source. Under it sit the harness lifecycles. Each one runs
            whole, as one unit: Solution Design is the Design stage, Development is the build. The
            rest of the cycle belongs to other tools and to people.
          </p>
          <SdlcExplorer />
        </section>

        <section className="mc-block" aria-labelledby="sl-agree">
          <span className="mc-kicker">
            <b className="mc-kicker-num">03</b> Core concepts
          </span>
          <h2 id="sl-agree">Core concepts</h2>
          <p className="mc-lead">The stage names differ. These ideas show up in every reading.</p>

          <h3 className="sl-concept-title">Delegate, review, own</h3>
          <p className="sl-concept-lead">{DRO.intro}</p>
          <ol className="sl-dro">
            {DRO.steps.map((step) => (
              <li key={step.id} className={`is-${step.id}`}>
                <span className="sl-dro-who">{step.who}</span>
                <b>{step.name}</b>
                <span>{step.body}</span>
                <small>
                  <Check size={12} strokeWidth={3} aria-hidden="true" /> {step.harness}
                </small>
              </li>
            ))}
          </ol>
          <figure className="sl-quote">
            <blockquote>“{DRO.quote}”</blockquote>
            <figcaption>
              <a href={DRO.source.url} target="_blank" rel="noopener noreferrer" className="sl-ext">
                {DRO.source.label}
                <ArrowUpRight size={14} aria-hidden="true" />
                <span className="as-sr-only"> (opens in a new tab)</span>
              </a>
            </figcaption>
          </figure>

          <h3 className="sl-concept-title">Four more, in every reading</h3>
          <ol className="as-rules">
            {AGREEMENTS.map((a, i) => (
              <li key={a.title}>
                <span className="as-rule-num">{String(i + 1).padStart(2, '0')}</span>
                <b>{a.title}</b>
                <span>{a.body}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mc-block" aria-labelledby="sl-adopt">
          <span className="mc-kicker">
            <b className="mc-kicker-num">04</b> Adoption path
          </span>
          <h2 id="sl-adopt">From where we are to the factory</h2>
          <p className="mc-lead">
            Architecture matches the stage of evolution, and AI capabilities grow the same way. Many
            teams today have the tools and a pilot or two. The readings above describe governed
            workflows and the software factory. The route there runs stage by stage, with no jump.
          </p>
          <AdoptionPath
            caption={
              <>
                Architecture matches the stage of evolution, as in{' '}
                <ExtLink href={ADOPTION.shoup.url}>{ADOPTION.shoup.label}</ExtLink>. The same
                engineering principle applies to AI transformation. Pick a stage to see what moves a
                team to the next one.
              </>
            }
          />
          <p className="as-back">
            <Link href={ROUTE_PATHS.agenticStack}>
              Next: which tool sits on which shelf of the agentic stack{' '}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
