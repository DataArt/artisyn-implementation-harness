import Link from 'next/link';
import Footer from '../../../components/Footer';
import { ROUTE_PATHS } from '../../../paths';
import { ClosingLinks, Sources, type Source } from '../ConceptParts';
import '../../../components/article.css';
import '../../../components/concept-shell.css';
import '../concept-pages.css';

const ROWS = [
  {
    label: 'Unit of work',
    prompt: 'One request',
    context: 'One task, across many turns',
    harness: 'Every task on the project',
  },
  {
    label: 'What you produce',
    prompt: 'Instructions, examples, output format',
    context: 'A curated set of tokens: retrieved docs, tool results, notes, history',
    harness: 'Instructions, context sources, tools, workflow stages and checks',
  },
  {
    label: 'Who owns it',
    prompt: 'The person asking',
    context: 'The agent or application builder',
    harness: 'The engineering team',
  },
  {
    label: 'How it fails',
    prompt: 'An unclear or ambiguous answer',
    context: 'The model loses the thread, misses a fact or drowns in noise',
    harness: 'The agent repeats mistakes, skips steps or ships unchecked work',
  },
];

const EXAMPLE = [
  {
    name: 'Prompt engineering',
    text: 'write a clear request with the limit, the error response and an example test.',
  },
  {
    name: 'Context engineering',
    text: 'make sure the agent sees the existing middleware, the decision that limits live at the gateway, and the error format the clients expect, and nothing it does not need.',
  },
  {
    name: 'Harness engineering',
    text: 'the project already has a convention file that points to that decision, a plan stage that checks the change against the architecture, and a test stage that fails if the endpoint can be called past the limit.',
  },
];

const ENOUGH = [
  'A one-off question or a short script: a good prompt is enough.',
  'A task that spans files, tools or hours: you need context engineering.',
  'A team shipping with agents every day: you need a harness, because the same context and checks must hold for every task and every person.',
];

const SOURCES: Source[] = [
  {
    title: 'Prompt engineering overview',
    by: 'Anthropic (Claude documentation)',
    url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview',
  },
  {
    title: 'Effective context engineering for AI agents',
    by: 'Anthropic Applied AI team, 29 September 2025',
    url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
  },
  {
    title: 'Harness design for long-running application development',
    by: 'Prithvi Rajasekaran, Anthropic, 24 March 2026',
    url: 'https://www.anthropic.com/research/harness-design-long-running-apps',
  },
];

/** Concept comparison: prompt, context and harness engineering side by side. */
export default function PromptVsContext() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page as-page cp-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">CONCEPT</span>
          <h1>Prompt Engineering vs Context Engineering vs Harness Engineering</h1>
          <p className="mc-hero-lead">
            Prompt engineering shapes one request. Context engineering shapes what the model sees
            across a whole task. Harness engineering shapes the system the agent works in. Each
            contains the one before it: a harness decides what context reaches the model, and
            context includes the prompt.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="pc-table">
          <h2 id="pc-table">Three disciplines, side by side</h2>
          <table className="mc-practices cp-table">
            <caption>Prompt, context and harness engineering compared</caption>
            <thead>
              <tr>
                <td />
                <th scope="col">Prompt engineering</th>
                <th scope="col">Context engineering</th>
                <th scope="col">Harness engineering</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td>{r.prompt}</td>
                  <td>{r.context}</td>
                  <td>{r.harness}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mc-block" aria-labelledby="pc-sources-say">
          <h2 id="pc-sources-say">What the sources say</h2>
          <p className="mc-lead">
            Anthropic&apos;s guide treats prompt engineering as one tool among several and warns
            that{' '}
            <q>Not every success criterion or failing eval is best solved by prompt engineering.</q>{' '}
            Its applied AI team describes context engineering as{' '}
            <q>the natural progression of prompt engineering</q> and defines it as{' '}
            <q>
              the set of strategies for curating and maintaining the optimal set of tokens
              (information) during LLM inference
            </q>
            . For long-running work, Anthropic&apos;s harness design study reports that prompt
            engineering and harness design both lift results <q>but both eventually hit ceilings</q>
            , and that{' '}
            <q>
              every component in a harness encodes an assumption about what the model can&apos;t do
              on its own
            </q>
            .
          </p>
        </section>

        <section className="mc-block" aria-labelledby="pc-example">
          <h2 id="pc-example">One example, three ways</h2>
          <p className="mc-lead">Task: add rate limiting to an API endpoint.</p>
          <ul className="cp-list">
            {EXAMPLE.map((e) => (
              <li key={e.name}>
                <b>{e.name}:</b> {e.text}
              </li>
            ))}
          </ul>
        </section>

        <section className="mc-block" aria-labelledby="pc-enough">
          <h2 id="pc-enough">When each is enough</h2>
          <ul className="cp-list">
            {ENOUGH.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="mc-lead">
            <Link href={ROUTE_PATHS.harnessEngineering}>What is Harness Engineering?</Link>
          </p>
          <ClosingLinks
            links={[
              { href: ROUTE_PATHS.contextTopologyConcept, label: 'What is Context Topology?' },
              {
                href: ROUTE_PATHS.harness,
                label: 'AI agent harness features in Implementation Harness',
              },
            ]}
          />
        </section>

        <Sources id="pc-sources" sources={SOURCES} />
      </main>
      <Footer />
    </>
  );
}
