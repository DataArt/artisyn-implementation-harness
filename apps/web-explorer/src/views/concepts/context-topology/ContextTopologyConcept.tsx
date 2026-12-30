import Footer from '../../../components/Footer';
import { CONTEXT_LAYERS as LAYERS, TOPOLOGIES as SHAPES } from '../../../data/context-topology';
import { ROUTE_PATHS } from '../../../paths';
import { ClosingLinks, Sources, type Source } from '../ConceptParts';
import '../../../components/article.css';
import '../../../components/concept-shell.css';
import '../concept-pages.css';

const SOURCES: Source[] = [
  {
    title: "Your AI Coding Agent Doesn't Need More Context — It Needs a Map",
    by: 'Anton Merkulov, Medium',
    url: 'https://medium.com/@antonio.merkulov/your-ai-coding-agent-doesnt-need-more-context-it-needs-a-map-63dee5a960ad',
  },
  {
    title: 'Effective context engineering for AI agents',
    by: 'Anthropic Applied AI team, 29 September 2025',
    url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
  },
  {
    title: 'Harness engineering: leveraging Codex in an agent-first world',
    by: 'Ryan Lopopolo, OpenAI, 11 February 2026',
    url: 'https://openai.com/index/harness-engineering/',
  },
];

/** Concept article: what context topology is, its layers and the shapes it takes. */
export default function ContextTopologyConcept() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page as-page cp-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">CONCEPT</span>
          <h1>What is Context Topology?</h1>
          <p className="mc-hero-lead">
            Context topology is the shape of the context an AI coding agent works in: which layers
            of knowledge exist, who owns each one, and which repositories form a single project
            context. Context engineering decides what goes into the model&apos;s window for a task;
            context topology decides where that knowledge lives and how the agent finds it.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="ctc-problem">
          <h2 id="ctc-problem">The problem it solves</h2>
          <p className="mc-lead">
            The first instinct is to put everything into one instruction file. It grows with every
            correction until it costs tokens on every request and still misses what the agent needs.
            OpenAI&apos;s harness team reached the same conclusion:{' '}
            <q>give Codex a map, not a 1,000-page instruction manual.</q> A topology is that map: a
            small entry point that tells the agent where each kind of knowledge lives, loaded only
            when the task needs it.
          </p>
        </section>

        <section className="mc-block" aria-labelledby="ctc-layers">
          <h2 id="ctc-layers">Four layers of context</h2>
          <table className="mc-practices cp-table">
            <caption>Context layers, from strategic to operational</caption>
            <thead>
              <tr>
                <th scope="col">Layer</th>
                <th scope="col">The question it answers</th>
                <th scope="col">Who owns it</th>
              </tr>
            </thead>
            <tbody>
              {LAYERS.map((l) => (
                <tr key={l.name}>
                  <th scope="row">{l.name}</th>
                  <td>{l.question}</td>
                  <td>{l.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mc-lead">
            The first three layers usually have an owner. The project context, what was decided and
            built this sprint, has no owner by default, so its boundary is the decision that matters
            most.
          </p>
        </section>

        <section className="mc-block" aria-labelledby="ctc-shapes">
          <h2 id="ctc-shapes">Shapes a topology takes</h2>
          <ol className="as-rules cp-two-col">
            {SHAPES.map((s, i) => (
              <li key={s.id}>
                <span className="as-rule-num">{String(i + 1).padStart(2, '0')}</span>
                <b>{s.name}</b>
                <span>{s.summary}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mc-block" aria-labelledby="ctc-engineering">
          <h2 id="ctc-engineering">How it relates to context engineering</h2>
          <p className="mc-lead">
            Anthropic defines context engineering as{' '}
            <q>
              the set of strategies for curating and maintaining the optimal set of tokens
              (information) during LLM inference
            </q>
            , and treats context as <q>a finite resource with diminishing marginal returns.</q>{' '}
            Context topology is the structure those strategies work over. With a clear topology,
            retrieval stays small and correct; without one, every task starts with a search.
          </p>
          <ClosingLinks
            links={[
              { href: ROUTE_PATHS.contextTopology, label: 'Context topology in practice' },
              {
                href: ROUTE_PATHS.harness,
                label: 'AI agent harness features in Implementation Harness',
              },
            ]}
          />
        </section>

        <Sources id="ctc-sources" sources={SOURCES} />
      </main>
      <Footer />
    </>
  );
}
