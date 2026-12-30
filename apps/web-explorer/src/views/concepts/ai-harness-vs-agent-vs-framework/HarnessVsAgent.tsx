import Footer from '../../../components/Footer';
import { CONCEPTS, ROUTE_PATHS } from '../../../paths';
import { ClosingLinks } from '../ConceptParts';
import '../../../components/article.css';
import '../../../components/concept-shell.css';

const DEFINITION = CONCEPTS.find((c) => c.path === ROUTE_PATHS.harnessVsAgent)!.definition;

/**
 * Placeholder for the "AI harness vs AI agent vs agent framework" concept article: the
 * definition, a coming-soon note, and links to the two Harness background pages and the Harness
 * hub. Its route is noindex until the article is written.
 */
export default function HarnessVsAgent() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page as-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">CONCEPT</span>
          <h1>AI Harness vs AI Agent vs Agent Framework</h1>
          <p className="mc-hero-lead">{DEFINITION}</p>
        </header>

        <section className="mc-block" aria-labelledby="hv-soon">
          <span className="mc-kicker">Coming soon</span>
          <h2 id="hv-soon">The full article is being written</h2>
          <p className="mc-lead">
            Until it is ready, these pages explain the layers one at a time.
          </p>
          <ClosingLinks
            links={[
              { href: ROUTE_PATHS.whatIsHarness, label: 'What is an AI agent harness?' },
              { href: ROUTE_PATHS.agenticStack, label: 'The AI agentic stack' },
              {
                href: ROUTE_PATHS.harness,
                label: 'AI agent harness features in Implementation Harness',
              },
            ]}
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
