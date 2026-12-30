import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Footer from '../../../components/Footer';
import { CONCEPTS, ROUTE_PATHS } from '../../../paths';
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
      <main className="container section mc-page as-page">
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
          <p className="as-back">
            <Link href={ROUTE_PATHS.whatIsHarness}>
              What is an AI agent harness? <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
          <p className="as-back">
            <Link href={ROUTE_PATHS.agenticStack}>
              The AI agentic stack <ArrowRight size={14} aria-hidden="true" />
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
