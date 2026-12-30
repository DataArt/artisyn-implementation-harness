import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Footer from '../../../components/Footer';
import { CONCEPTS, ROUTE_PATHS } from '../../../paths';
import '../../../components/article.css';
import '../../../components/concept-shell.css';

/** The first sentence of the lead is the Concepts menu definition, so the two never drift. */
const DEFINITION = CONCEPTS.find((c) => c.path === ROUTE_PATHS.softwareFactory)!.definition;

/**
 * Placeholder for the "What is an AI software factory?" concept article: the definition, a
 * coming-soon note, and the links to the path in Cookbook and the Harness hub. Its route is
 * noindex until the article is written.
 */
export default function AiSoftwareFactory() {
  return (
    <>
      <main className="container section mc-page as-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">CONCEPT</span>
          <h1>What is an AI Software Factory?</h1>
          <p className="mc-hero-lead">
            {DEFINITION} It is the far end of a gradual path, not a tool you install.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="sf-soon">
          <span className="mc-kicker">Coming soon</span>
          <h2 id="sf-soon">The full article is being written</h2>
          <p className="mc-lead">
            Until it is ready, the path below walks through how a team gets there, one level at a
            time.
          </p>
          <p className="as-back">
            <Link href={ROUTE_PATHS.pathToSoftwareFactory}>
              The path to an AI software factory <ArrowRight size={14} aria-hidden="true" />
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
