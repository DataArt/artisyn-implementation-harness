import Link from 'next/link';
import Footer from '../../../components/Footer';
import { ROUTE_PATHS } from '../../../paths';
import { ClosingLinks, Sources, type Source } from '../ConceptParts';
import '../../../components/article.css';
import '../../../components/concept-shell.css';
import '../concept-pages.css';

const PARTS = [
  {
    part: 'Instructions',
    acts: 'before',
    examples: 'A short AGENTS.md or CLAUDE.md that works as a map, skills for recurring tasks',
  },
  {
    part: 'Context',
    acts: 'before',
    examples: 'Architecture docs, decisions and conventions the agent can find when it needs them',
  },
  {
    part: 'Tools',
    acts: 'during',
    examples: 'Shell, browser, test runners, the issue tracker, scoped by permission',
  },
  {
    part: 'Workflow',
    acts: 'during',
    examples: 'Stages with gates: plan, implement, test, document, each with a sign-off',
  },
  {
    part: 'Checks',
    acts: 'after',
    examples: 'Tests, linters, type checks, structural tests, review by a second agent',
  },
];

const SIGNS = [
  'The agent repeats the same mistake after it was corrected.',
  'Every new session starts with the same long explanation of the project.',
  'Reviews catch problems a test or a linter could have caught first.',
  'Nobody can say which decisions the agent made and which a person approved.',
];

const SOURCES: Source[] = [
  {
    title: 'Harness engineering: leveraging Codex in an agent-first world',
    by: 'Ryan Lopopolo, OpenAI, 11 February 2026',
    url: 'https://openai.com/index/harness-engineering/',
  },
  {
    title: 'Harness engineering for coding agent users',
    by: 'Birgitta Böckeler, Thoughtworks (martinfowler.com), 2 April 2026',
    url: 'https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html',
  },
];

/** Concept article: what harness engineering is, where the term came from, and its parts. */
export default function HarnessEngineering() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page as-page cp-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">CONCEPT</span>
          <h1>What is Harness Engineering?</h1>
          <p className="mc-hero-lead">
            Harness engineering is the practice of designing everything around a model so that a
            coding agent produces reliable work: the instructions it reads, the context it can
            reach, the tools it may use, the workflow it follows and the checks that judge its
            output. The model stays the same; the harness decides how much of its ability turns into
            work you can trust.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="he-origin">
          <h2 id="he-origin">Where the term came from</h2>
          <p className="mc-lead">
            The word took hold in early 2026. In February, OpenAI described how a team built a
            product with Codex agents writing the code, and summed up the shift in four words:{' '}
            <q>Humans steer. Agents execute.</q> The team&apos;s job became to{' '}
            <q>
              design environments, specify intent, and build feedback loops that allow Codex agents
              to do reliable work
            </q>
            . In April, Birgitta Böckeler of Thoughtworks gave the term its working definition:{' '}
            <q>
              The term harness has emerged as a shorthand to mean everything in an AI agent except
              the model itself
            </q>
            .
          </p>
        </section>

        <section className="mc-block" aria-labelledby="he-parts">
          <h2 id="he-parts">What a harness engineer builds</h2>
          <p className="mc-lead">
            Böckeler sorts the parts of a harness into guides, which steer the agent before it acts,
            and sensors, which observe the result after it acts. Each can be computational
            (deterministic) or inferential (judged by another model).
          </p>
          <table className="mc-practices cp-table">
            <caption>The parts of a harness</caption>
            <thead>
              <tr>
                <th scope="col">Part</th>
                <th scope="col">Acts</th>
                <th scope="col">Examples</th>
              </tr>
            </thead>
            <tbody>
              {PARTS.map((p) => (
                <tr key={p.part}>
                  <th scope="row">{p.part}</th>
                  <td>{p.acts}</td>
                  <td>{p.examples}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mc-lead">
            OpenAI&apos;s team put it plainly:{' '}
            <q>give Codex a map, not a 1,000-page instruction manual.</q>
          </p>
        </section>

        <section className="mc-block" aria-labelledby="he-prompts">
          <h2 id="he-prompts">How it differs from writing prompts</h2>
          <p className="mc-lead">
            A prompt shapes one request. A harness shapes every request the agent makes on the
            project, and it keeps working when the person who wrote it is not there. Prompting asks
            for a good answer; harness engineering makes a good answer the likely outcome and a bad
            one easy to catch.
          </p>
          <p className="mc-lead">
            <Link href={ROUTE_PATHS.promptVsContext}>
              Prompt engineering vs context engineering vs harness engineering
            </Link>
          </p>
        </section>

        <section className="mc-block" aria-labelledby="he-signs">
          <h2 id="he-signs">Signs a team needs it</h2>
          <ul className="cp-list">
            {SIGNS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="mc-lead">
            Böckeler&apos;s aim for a good harness is a useful test:{' '}
            <q>
              A good harness should not necessarily aim to fully eliminate human input, but to
              direct it to where our input is most important.
            </q>
          </p>
          <ClosingLinks
            links={[
              { href: ROUTE_PATHS.whatIsHarness, label: 'What is an AI agent harness?' },
              {
                href: ROUTE_PATHS.harness,
                label: 'AI agent harness features in Implementation Harness',
              },
            ]}
          />
        </section>

        <Sources id="he-sources" sources={SOURCES} />
      </main>
      <Footer />
    </>
  );
}
