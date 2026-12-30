import ExtLink from '../../../components/ExtLink';
import Footer from '../../../components/Footer';
import { docsPageUrl } from '../../../env';
import { ROUTE_PATHS, blogPostPath } from '../../../paths';
import { POSTS, UNIT_OF_WORK_SLUG } from '../../../data/blog';
import { ClosingLinks, Sources, type Source } from '../ConceptParts';
import '../../../components/article.css';
import '../../../components/concept-shell.css';
import '../concept-pages.css';

/** The blog post this page draws on, from the posts module. */
const UNIT_OF_WORK = POSTS.find((p) => p.slug === UNIT_OF_WORK_SLUG)!;

const STAYS_HUMAN = [
  { name: 'Intent', text: 'what to build, for whom, and what is out of scope.' },
  { name: 'Approval', text: 'the decisions that change a contract, a cost or a risk.' },
  {
    name: 'Accountability',
    text: 'the outcome in production, including what happens when it fails.',
  },
];

const ANTI_PATTERNS = [
  { name: 'Rubber-stamp approvals', text: 'a sign-off given without reading what it approves.' },
  { name: 'Agents merging their own work', text: 'no point where a person accepts the result.' },
  {
    name: 'Evidence that can disappear',
    text: "a green build after a failing test was removed. Keep run history outside the agent's reach.",
  },
  { name: 'Ownership by committee', text: 'when everyone approved, nobody owns the outcome.' },
];

const SOURCES: Source[] = [
  {
    title: 'Rethinking the Unit of Work in the Age of AI',
    by: 'Anton Merkulov, Medium, 28 December 2026',
    url: UNIT_OF_WORK.mediumUrl,
  },
  {
    title: 'Harness engineering for coding agent users',
    by: 'Birgitta Böckeler, Thoughtworks (martinfowler.com), 2 April 2026',
    url: 'https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html',
  },
  {
    title: 'Harness engineering: leveraging Codex in an agent-first world',
    by: 'Ryan Lopopolo, OpenAI, 11 February 2026',
    url: 'https://openai.com/index/harness-engineering/',
  },
];

/** Concept article: what human ownership means when agents do the work. */
export default function HumanOwnership() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page as-page cp-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">CONCEPT</span>
          <h1>Human Ownership in Agentic Engineering</h1>
          <p className="mc-hero-lead">
            Human ownership means that agents do the work while a named person owns every decision
            and every result. It is human-in-the-loop software development made concrete: not a
            person watching a stream of agent output, but a person accountable for an outcome, with
            the gates and the evidence to back that accountability.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="ho-human">
          <h2 id="ho-human">What stays human</h2>
          <ul className="cp-list">
            {STAYS_HUMAN.map((s) => (
              <li key={s.name}>
                <b>{s.name}:</b> {s.text}
              </li>
            ))}
          </ul>
          <p className="mc-lead">
            OpenAI&apos;s harness team describes the split in four words:{' '}
            <q>Humans steer. Agents execute.</q>
          </p>
        </section>

        <section className="mc-block" aria-labelledby="ho-gates">
          <h2 id="ho-gates">Where the gates sit</h2>
          <p className="mc-lead">
            A lifecycle puts the human decisions where they change the most: signing off the intent
            before planning, the plan before implementation, a deviation from the architecture when
            implementation finds one, and the evidence before merge. Commands that cannot be undone,
            such as a deploy or a push, stay with a person.
          </p>
          <ul className="cp-list">
            <li>
              <ExtLink
                href={docsPageUrl('Engineering Guide/Lifecycles/01 Dev Lifecycle')}
                className="cp-docs-link"
              >
                Lifecycle sign-offs in the Implementation Harness docs
              </ExtLink>
            </li>
            <li>
              <ExtLink
                href={docsPageUrl('Engineering Guide/01 Conventions')}
                className="cp-docs-link"
              >
                Guarded commands in the Implementation Harness docs
              </ExtLink>
            </li>
          </ul>
        </section>

        <section className="mc-block" aria-labelledby="ho-review">
          <h2 id="ho-review">Ownership is not review</h2>
          <p className="mc-lead">
            Reviewing every line does not scale when agents write most of them. Ownership scales by
            changing what is checked: the unit of ownership is the outcome a person answers for, and
            the unit of verification is a change small enough to check with confidence. AI lets the
            first grow while the second shrinks.
          </p>
          <blockquote className="cp-quote">
            <p>
              &ldquo;A good harness should not necessarily aim to fully eliminate human input, but
              to direct it to where our input is most important.&rdquo;
            </p>
            <footer>Birgitta Böckeler</footer>
          </blockquote>
        </section>

        <section className="mc-block" aria-labelledby="ho-anti">
          <h2 id="ho-anti">Anti-patterns</h2>
          <ul className="cp-list">
            {ANTI_PATTERNS.map((a) => (
              <li key={a.name}>
                <b>{a.name}:</b> {a.text}
              </li>
            ))}
          </ul>
          <ClosingLinks
            links={[
              {
                href: blogPostPath(UNIT_OF_WORK.slug),
                label: UNIT_OF_WORK.title,
              },
              {
                href: ROUTE_PATHS.harness,
                label: 'AI agent harness features in Implementation Harness',
              },
            ]}
          />
        </section>

        <Sources id="ho-sources" sources={SOURCES} />
      </main>
      <Footer />
    </>
  );
}
