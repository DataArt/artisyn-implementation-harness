import Footer from '../../../components/Footer';
import CopyCommand from '../../../components/CopyCommand';
import TerminalScenarios from '../../../components/TerminalScenarios';
import GraphExplorer from './GraphExplorer';
import { ogScenarios, tryCommands } from './og-scenarios';
import './operational-graph.css';

/**
 * The operational graph recipe: what the graph is made of, this repo's graph to explore,
 * and a replay of the CLI agents use to read it, with the same commands to run locally.
 */

const parts = [
  {
    title: 'Nodes',
    path: 'docs/**/*.md',
    text: 'Every doc is a node. Its frontmatter gives the id, type, description and tags; its folder gives the tier. docs/.ogignore keeps files out.',
  },
  {
    title: 'Authored edges',
    path: 'docs/.og/edges.tsv',
    text: 'Lifecycle stages record which docs a story changed, one line per edge. It is plain text, so Git merges it like code.',
  },
  {
    title: 'Derived edges',
    path: 'docs/.og/graph-cache.json',
    text: 'The CLI works out the rest from the Markdown, such as shared keywords and an HLD container matching its LLD folder. The cache is ignored by Git.',
  },
];

export default function OperationalGraph() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container og-page">
        <section>
          <p className="eyebrow">OPERATIONAL GRAPH</p>
          <h1>Every doc a node, every link an edge.</h1>
          <p className="og-lead">
            The operational graph connects the docs across the Product, HLD, LLD, Engineering Guide
            and Stories tiers. Agents use it to find the right doc before they open one, and to see
            what a change touched. It has no database and no server: a small Node CLI reads it
            straight from the repo.
          </p>
        </section>

        <section className="og-parts" aria-label="What the graph is made of">
          {parts.map((p) => (
            <article className="og-part" key={p.title}>
              <h2>{p.title}</h2>
              <code>{p.path}</code>
              <p>{p.text}</p>
            </article>
          ))}
        </section>

        <section className="og-graph" aria-label="Graph Explorer">
          <div className="og-graph-head">
            <p className="eyebrow">GRAPH EXPLORER</p>
            <h2>This repo&apos;s graph</h2>
            <p>
              Every doc a dot, ringed by tier from Product at the centre out to Stories, and every
              authored edge a line between them. Pick a doc to see its neighbours.
            </p>
          </div>
          <GraphExplorer />
        </section>

        <section className="og-sim" aria-labelledby="og-sim-title">
          <div className="og-graph-head">
            <p className="eyebrow">SIMULATION</p>
            <h2 id="og-sim-title">Ask the graph from a terminal</h2>
            <p>
              Agents read the graph through <code>docs/.og/cli.mjs</code>, which ships with the
              harness. It reads the docs&apos; frontmatter and <code>docs/.og/edges.tsv</code>,
              works out the rest, and prints JSON. This replays a real session on this repo.
            </p>
          </div>
          <TerminalScenarios
            scenarios={ogScenarios}
            order={['check', 'search', 'query']}
            initial="check"
            product="operational-graph"
            ariaLabel="Simulated operational graph CLI session"
          />
          <div className="og-try">
            <h3>Try it yourself</h3>
            <p>
              Clone the repo and run these from its root. They only read the graph; none of them
              changes a tracked file.
            </p>
            <ul>
              {tryCommands.map((c) => (
                <li key={c.command}>
                  <span>{c.text}</span>
                  <CopyCommand command={c.command} label={`Copy: ${c.command}`} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
