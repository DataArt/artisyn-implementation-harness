import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Footer from '../../../components/Footer';
import { ROUTE_PATHS } from '../../../paths';
import { ADOPTION, TAKEAWAYS } from './data';
import AdoptionPath from './AdoptionPath';
import CloudLadder from './CloudLadder';
import SystemDesignLevels from './SystemDesignLevels';
import ExtLink from '../../../components/ExtLink';
import '../../../components/article.css';
import '../../../components/concept-shell.css';
import './fit.css';
import './adoption.css';
import './cloud.css';

/**
 * From the ground to cloud agents: grow a system one level at a time, each added when the one
 * before it runs out. The seven levels of system design first, then the adoption path from pilot
 * to factory, then six levels from one local agent to cloud agents, and what the three share.
 */
export default function CloudAgents() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page as-page ff-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">COOKBOOK · FROM THE GROUND TO CLOUD AGENTS</span>
          <h1>Add complexity when the work asks for it.</h1>
          <p className="mc-hero-lead">
            Cloud agents can run the SDLC on their own. That is a destination, not a starting point.
            Ground a flow first: adopt it, validate it and keep the parts that work. Then move the
            repeated practices to the cloud, one at a time. The shift is technical, and it also
            changes how people think, work and trust each other.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="ff-levels">
          <span className="mc-kicker">
            <b className="mc-kicker-num">01</b> The rule
          </span>
          <h2 id="ff-levels">Seven levels of system design</h2>
          <p className="mc-lead">
            Engineers already know this rule from system design. Every level fixes a problem the
            level before it ran into, and every level brings a cost of its own. Step through them,
            and watch what each one adds and what it leaves for later.
          </p>
          <SystemDesignLevels />
          <div className="ff-dayone">
            <span className="ff-dayone-tag">Day one</span>
            <p>
              <b>Start with one server.</b> Each level waits until a real signal shows up: a slow
              page, a failed server, a bill. Nobody starts with shards. Teams that do pay for
              complexity they cannot use yet.
            </p>
          </div>
        </section>

        <section className="mc-block" aria-labelledby="ff-adopt">
          <span className="mc-kicker">
            <b className="mc-kicker-num">02</b> Adoption path
          </span>
          <h2 id="ff-adopt">From where we are to the factory</h2>
          <p className="mc-lead">
            Architecture matches the stage of evolution, and AI capabilities grow the same way. Many
            teams today have the tools and a pilot or two. The{' '}
            <Link href={ROUTE_PATHS.aiNativeSdlc}>vendor readings of the AI-native SDLC</Link>{' '}
            describe governed workflows and the software factory. The route there runs stage by
            stage, with no jump.
          </p>
          <AdoptionPath
            caption={
              <>
                Architecture matches the stage of evolution, as in{' '}
                <ExtLink href={ADOPTION.shoup.url} className="ap-ext">
                  {ADOPTION.shoup.label}
                </ExtLink>
                . The same engineering principle applies to AI transformation. Pick a stage to see
                what moves a team to the next one.
              </>
            }
          />
        </section>

        <section className="mc-block" aria-labelledby="ff-cloud">
          <span className="mc-kicker">
            <b className="mc-kicker-num">03</b> The same rule for AI delivery
          </span>
          <h2 id="ff-cloud">From the ground to cloud agents</h2>
          <p className="mc-lead">
            The AI SDLC grows the same way. A team grounds a flow on its own machines, under review,
            until the flow is adopted and validated. Only then do the repeated, well-understood
            practices move to cloud agents that run them on their own. Every level asks for a new
            habit before it asks for a new tool, so each one names the shift it asks of people.
          </p>
          <CloudLadder />
        </section>

        <section className="mc-block" aria-labelledby="ff-takeaways">
          <span className="mc-kicker">
            <b className="mc-kicker-num">04</b> Conclusion
          </span>
          <h2 id="ff-takeaways">Fit for purpose, at every level</h2>
          <p className="mc-lead">
            Servers, teams and agents follow one rule. Add a level when a real signal asks for it,
            pay its cost on purpose, and keep the record that says when to go further.
          </p>
          <ol className="ca-takeaways">
            {TAKEAWAYS.map((t, i) => (
              <li key={t.title}>
                <span className="as-rule-num">{String(i + 1).padStart(2, '0')}</span>
                <b>{t.title}</b>
                <span>{t.body}</span>
              </li>
            ))}
          </ol>
          <div className="ff-dayone">
            <span className="ff-dayone-tag">Day one</span>
            <p>
              <b>One engineer, one agent, one repository.</b> The cloud is where a flow ends up once
              the team trusts it, not where the team starts.
            </p>
          </div>
          <p className="as-back">
            <Link href={ROUTE_PATHS.agenticStack}>
              Next: which tool sits on which shelf of the agentic stack{' '}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
          <p className="as-back">
            <Link href={ROUTE_PATHS.harness}>
              AI agent harness features in Implementation Harness{' '}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
