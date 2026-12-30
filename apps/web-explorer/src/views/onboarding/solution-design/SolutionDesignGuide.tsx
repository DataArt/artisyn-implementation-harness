import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Archive,
  Bot,
  CheckCircle2,
  CircleHelp,
  FileText,
  Folder,
  GitPullRequest,
  RotateCcw,
  User,
  XCircle,
} from 'lucide-react';
import { ROUTE_PATHS, onboardingPath } from '../../../paths';
import DecisionMatrix from './DecisionMatrix';
import StageExplorer from './StageExplorer';
import {
  ANSWERED_QUESTIONS,
  ARTICLE_URL,
  CORRECTION_COST,
  DESIGN_FOLDER,
  DESIGN_NOISE,
  EVALUATION_QUESTION,
  FEEDBACK_ROUTES,
  OPTIONS,
  REVIEW_QUESTIONS,
  SKIPPED_QUESTIONS,
  SKIP_DESIGN_WHEN,
  SOLUTION_FOLDER,
  STAGES,
  TAKEAWAYS,
  USE_DESIGN_WHEN,
  VIABILITY_QUESTION,
  WORK_ITEMS,
} from './data';
import './solution-design.css';

function Kicker({ num, children }: { num: string; children: string }) {
  return (
    <span className="sd-kicker">
      <b className="sd-kicker-num">{num}</b> {children}
    </span>
  );
}

/** Two runs of the same ticket: one starts building, one starts by asking. */
function TwoRuns() {
  return (
    <figure className="sd-runs">
      <div className="sd-run is-fast">
        <span className="sd-run-label">Agent first</span>
        <ol className="sd-run-steps">
          <li>“Add SSO”</li>
          <li>Picks a provider</li>
          <li>Generates config</li>
          <li className="is-done">Working code by lunch</li>
        </ol>
        <ul className="sd-questions" aria-label="Questions nobody asked">
          {SKIPPED_QUESTIONS.map((q) => (
            <li key={q}>
              <CircleHelp size={14} aria-hidden="true" /> {q}
            </li>
          ))}
        </ul>
      </div>
      <div className="sd-run is-design">
        <span className="sd-run-label">Design first</span>
        <ol className="sd-run-steps">
          <li>“Add SSO”</li>
          <li>Frame the real problem</li>
          <li>Compare the options</li>
          <li>Approve one</li>
          <li className="is-done">Then build it</li>
        </ol>
        <ul className="sd-questions" aria-label="Questions answered first">
          {ANSWERED_QUESTIONS.map((q) => (
            <li key={q}>
              <CheckCircle2 size={14} aria-hidden="true" /> {q}
            </li>
          ))}
        </ul>
      </div>
      <figcaption>
        Same ticket, two afternoons. Only one of them knows why it built what it built.
      </figcaption>
    </figure>
  );
}

/** What the agent takes on and what stays with the architect. */
function Partnership() {
  return (
    <div className="sd-partner">
      <div className="sd-partner-side is-agent">
        <span className="sd-side-label">
          <Bot size={16} aria-hidden="true" /> The agent does the legwork
        </span>
        <ul>
          <li>Reads the system docs</li>
          <li>Researches technologies</li>
          <li>Spots missed requirements</li>
          <li>Compares alternatives</li>
          <li>Flags security and ops risks</li>
          <li>Draws diagrams and specs</li>
          <li>Keeps the decision history</li>
        </ul>
      </div>
      <div className="sd-partner-core">
        <span>Judgment</span>
      </div>
      <div className="sd-partner-side is-you">
        <span className="sd-side-label">
          <User size={16} aria-hidden="true" /> You keep the judgment
        </span>
        <ul>
          <li>Which problem we solve</li>
          <li>Which criteria count</li>
          <li>Which option wins</li>
          <li>How long it will take</li>
          <li>Whether it is approved</li>
        </ul>
      </div>
    </div>
  );
}

function Triage() {
  return (
    <div className="sd-triage">
      <div className="sd-triage-col is-skip">
        <span className="sd-triage-head">
          Go straight to <code className="mono">/dev</code>
        </span>
        <ul>
          {SKIP_DESIGN_WHEN.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <div className="sd-triage-col is-use">
        <span className="sd-triage-head">
          Start with <code className="mono">/design</code> when…
        </span>
        <ul>
          {USE_DESIGN_WHEN.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <p className="sd-triage-foot">
        The goal is less uncertainty before code, not a form to fill in for every change.
      </p>
    </div>
  );
}

/** Research fans out; open questions either remove an option or only size it. */
function ResearchFan() {
  return (
    <figure className="sd-fan">
      <div className="sd-fan-source">
        <FileText size={15} aria-hidden="true" /> 00 Frame.md
      </div>
      <ArrowDown size={18} className="sd-fan-arrow" aria-hidden="true" />
      <ul className="sd-fan-options">
        {OPTIONS.map((o) => (
          <li key={o.name}>
            <span>{o.name}</span>
            {o.tag && <span className="sd-tag">{o.tag}</span>}
          </li>
        ))}
      </ul>
      <div className="sd-fan-ban">No recommendation at this stage</div>
      <div className="sd-oq">
        <div className="sd-oq-card is-v">
          <span className="sd-oq-type">
            <b>V</b> Viability
          </span>
          <p>“{VIABILITY_QUESTION}”</p>
          <span className="sd-oq-effect">Can rule an option out</span>
        </div>
        <div className="sd-oq-card is-e">
          <span className="sd-oq-type">
            <b>E</b> Evaluation input
          </span>
          <p>“{EVALUATION_QUESTION}”</p>
          <span className="sd-oq-effect">Changes cost and sizing only</span>
        </div>
      </div>
      <figcaption>
        3 to 5 options, always including a minimal change and an industry standard. Sometimes the
        best finding is that you need no new technology at all.
      </figcaption>
    </figure>
  );
}

/** design/ keeps the discussion; solution/ keeps only what was decided. */
function Certainty() {
  return (
    <figure className="sd-certainty">
      <div className="sd-folder is-design">
        <span className="sd-folder-name">
          <Folder size={16} aria-hidden="true" /> design/
        </span>
        <span className="sd-folder-role">How we decided</span>
        <ul className="sd-files">
          {DESIGN_FOLDER.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <ul className="sd-noise" aria-label="Stays in the history">
          {DESIGN_NOISE.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
      <div className="sd-filter" aria-hidden="true">
        <span>settled decisions only</span>
        <ArrowRight size={22} />
      </div>
      <div className="sd-folder is-solution">
        <span className="sd-folder-name">
          <Folder size={16} aria-hidden="true" /> solution/
        </span>
        <span className="sd-folder-role">What we will build</span>
        <ul className="sd-files">
          {SOLUTION_FOLDER.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
      <div className="sd-filter" aria-hidden="true">
        <ArrowRight size={22} />
      </div>
      <div className="sd-consumer">
        <code className="mono">/dev</code>
        <span>builds from the decision, not the debate</span>
      </div>
      <figcaption>
        An implementation agent should never have to guess which of five options was approved.
      </figcaption>
    </figure>
  );
}

function Estimates() {
  return (
    <figure className="sd-efforts">
      <figcaption>
        <FileText size={14} aria-hidden="true" /> solution/Efforts.md, as the agent hands it over
      </figcaption>
      <table>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Work item</th>
            <th scope="col">Estimate</th>
          </tr>
        </thead>
        <tbody>
          {WORK_ITEMS.map((w, i) => (
            <tr key={w}>
              <td>{i + 1}</td>
              <td>{w}</td>
              <td className="sd-blank">
                <span>you</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** The review outcomes and where each one leads. */
function ReviewRoutes() {
  return (
    <figure className="sd-review">
      <div className="sd-gate">
        <GitPullRequest size={18} aria-hidden="true" />
        <span>
          <b>Review Gate</b>
          <small>a person approves, outside the chat</small>
        </span>
      </div>
      <div className="sd-outcomes">
        <div className="sd-outcome is-approved">
          <span className="sd-outcome-head">
            <CheckCircle2 size={16} aria-hidden="true" /> Approved
          </span>
          <ol className="sd-chain">
            <li>Publish to architecture docs</li>
            <li>Implementation tickets</li>
            <li>
              <code className="mono">/dev TKT-456</code>
            </li>
          </ol>
        </div>
        <div className="sd-outcome is-concerns">
          <span className="sd-outcome-head">
            <RotateCcw size={16} aria-hidden="true" /> Concerns
          </span>
          <ul className="sd-routes">
            {FEEDBACK_ROUTES.map((r) => (
              <li key={r.stage}>
                <span>{r.concern}</span>
                <ArrowRight size={13} aria-hidden="true" />
                <b>{r.stage}</b>
              </li>
            ))}
          </ul>
          <span className="sd-outcome-foot">then back through review</span>
        </div>
        <div className="sd-outcome is-declined">
          <span className="sd-outcome-head">
            <XCircle size={16} aria-hidden="true" /> Declined
          </span>
          <p>
            <Archive size={14} aria-hidden="true" /> Archived as declined. None of it becomes
            permanent project knowledge.
          </p>
        </div>
      </div>
    </figure>
  );
}

/** Each artifact with the one question to ask of it, over a cost-of-correction ramp. */
function ReviewChecklist() {
  return (
    <div className="sd-check">
      <ol className="sd-check-list">
        {REVIEW_QUESTIONS.map((r) => (
          <li key={r.file}>
            <code className="mono">{r.file}</code>
            <span>{r.question}</span>
          </li>
        ))}
      </ol>
      <figure className="sd-ramp">
        <figcaption>Relative cost of changing your mind (conceptual)</figcaption>
        <ol aria-label="Stages from cheapest to most expensive to correct">
          {CORRECTION_COST.map((stage, i) => (
            <li key={stage} style={{ ['--sd-h' as string]: `${18 + i * 13.6}%` }}>
              <span className="sd-ramp-bar" aria-hidden="true" />
              <span className="sd-ramp-label">{stage}</span>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  );
}

/**
 * The Solution Design Protocol guide: a five-minute, visual retelling of the article, checked
 * against the canonical design skill.
 */
export default function SolutionDesignGuide() {
  return (
    <div className="sd-guide">
      <ul className="sd-stats">
        <li>
          <b>{STAGES.length}</b> stages
        </li>
        <li>
          <b>3–5</b> options researched
        </li>
        <li>
          <b>0</b> recommendations before Evaluate
        </li>
        <li>
          <b>1</b> human approval gate
        </li>
      </ul>

      <section className="sd-block" aria-labelledby="sd-why">
        <Kicker num="01">The problem</Kicker>
        <h2 id="sd-why">Making the wrong decision faster</h2>
        <p className="sd-lead">
          Ask an agent for SSO and you can have working code within hours. The most expensive
          failures, though, come from decisions nobody thought through, not from bad code. AI does
          not remove that risk. It makes it bigger.
        </p>
        <TwoRuns />
      </section>

      <section className="sd-block" aria-labelledby="sd-partner">
        <Kicker num="02">The deal</Kicker>
        <h2 id="sd-partner">AI as an architectural partner, not the architect</h2>
        <p className="sd-lead">
          The agent works within agreed limits and people keep the decisions. Instead of building
          comparison tables, you spend the time questioning them.
        </p>
        <Partnership />
      </section>

      <section className="sd-block" aria-labelledby="sd-when">
        <Kicker num="03">When</Kicker>
        <h2 id="sd-when">Not every ticket needs a design</h2>
        <Triage />
      </section>

      <section className="sd-block" aria-labelledby="sd-stages">
        <Kicker num="04">The lifecycle</Kicker>
        <h2 id="sd-stages">Ten stages, one command</h2>
        <p className="sd-lead">
          <code className="mono">/design TKT-123</code> runs them in order. Each stage has its own
          job and leaves its own artifact behind, so you never pick a technology before you
          understand the problem. Click a stage to see who does what.
        </p>
        <StageExplorer />
      </section>

      <section className="sd-block" aria-labelledby="sd-explore">
        <Kicker num="05">Research</Kicker>
        <h2 id="sd-explore">Explore without deciding</h2>
        <p className="sd-lead">
          Once you have a favourite, you start collecting arguments for it, and agents do the same.
          So Research lists options and leaves the choice to Evaluate.
        </p>
        <ResearchFan />
      </section>

      <section className="sd-block" aria-labelledby="sd-decide">
        <Kicker num="06">Evaluate</Kicker>
        <h2 id="sd-decide">A decision that says when it stops being true</h2>
        <p className="sd-lead">
          Every option is scored against the agreed criteria. Every recommendation answers one
          question: <em>what assumption, if wrong, would change it?</em> Try it.
        </p>
        <DecisionMatrix />
        <p className="sd-aside">
          A green matrix is not an approval. Read the reasoning, check the evidence and own the
          trade-offs.
        </p>
      </section>

      <section className="sd-block" aria-labelledby="sd-certainty">
        <Kicker num="07">Solution</Kicker>
        <h2 id="sd-certainty">The Certainty Principle</h2>
        <p className="sd-lead">
          The record of how you decided and the spec for what to build are different documents.
          Rejected options and open debates stay in the design history. The solution holds only
          settled decisions, each traceable to the analysis behind it.
        </p>
        <Certainty />
        <div className="sd-estimates">
          <div>
            <h3>AI drafts the breakdown. Engineers own the estimates.</h3>
            <p>
              The agent lists the work items, dependencies and order. The numbers are a promise made
              by a particular team, under its own constraints, so the column is left for you.
            </p>
          </div>
          <Estimates />
        </div>
      </section>

      <section className="sd-block" aria-labelledby="sd-review">
        <Kicker num="08">Review and publish</Kicker>
        <h2 id="sd-review">A human gate, and a loop rather than a waterfall</h2>
        <p className="sd-lead">
          An architect agent’s review helps, but it is not approval. The session pauses until a
          named reviewer decides. Each concern goes back to the stage that has to change.
        </p>
        <ReviewRoutes />
      </section>

      <section className="sd-block" aria-labelledby="sd-habit">
        <Kicker num="09">The habit</Kicker>
        <h2 id="sd-habit">Review the right thing at the right stage</h2>
        <p className="sd-lead">
          Don’t wait for the whole solution before questioning its foundations. By then, a misread
          requirement is copied into documents, diagrams and tickets.
        </p>
        <ReviewChecklist />
      </section>

      <section className="sd-block" aria-labelledby="sd-takeaways">
        <Kicker num="10">Takeaways</Kicker>
        <h2 id="sd-takeaways">Better decisions before they become expensive</h2>
        <ol className="sd-takeaways">
          {TAKEAWAYS.map((t, i) => (
            <li key={t.title}>
              <span className="sd-takeaway-num">{String(i + 1).padStart(2, '0')}</span>
              <span>
                <b>{t.title}</b>
                {t.body}
              </span>
            </li>
          ))}
        </ol>
        <div className="sd-cta">
          <div>
            <span className="sd-cta-label">Start a design</span>
            <code className="mono">/design TKT-123</code>
          </div>
          <div className="sd-cta-links">
            <Link href={ROUTE_PATHS.getStarted}>
              Install the harness <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href={onboardingPath('engineering-protocol')}>
              The Engineering Protocol <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <a href={ARTICLE_URL} target="_blank" rel="noopener noreferrer">
              Full article, 14 min <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sd-sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
