import Link from 'next/link';
import Footer from '../../components/Footer';
import { ALTERNATIVES, ROUTE_PATHS, vsPath, type AlternativeSlug } from '../../paths';
import { FEATURE_GROUPS } from './data';
import './harness.css';

/**
 * One "X vs Implementation Harness" comparison. A stub for now: what the other tool is, the
 * rows the comparison will cover, and links to the other comparisons.
 */
export default function Comparison({ slug }: { slug: AlternativeSlug }) {
  const alt = ALTERNATIVES.find((a) => a.slug === slug)!;
  const others = ALTERNATIVES.filter((a) => a.slug !== slug);
  return (
    <>
      <main id="main" tabIndex={-1} className="container section al-page">
        <nav aria-label="Breadcrumb" className="al-crumbs">
          <Link href={ROUTE_PATHS.harness}>Harness</Link>
          <span aria-hidden="true">/</span>
          <span>vs</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{alt.name}</span>
        </nav>
        <div className="section-heading">
          <span className="al-eyebrow">COMPARISON</span>
          <h1>{alt.name} vs Implementation Harness</h1>
          <p>
            {alt.name}: {alt.summary.charAt(0).toLowerCase() + alt.summary.slice(1)}.
          </p>
        </div>
        <div className="al-stub" role="note">
          <strong>Comparison coming soon.</strong> It is being checked against the {alt.name} docs
          and will carry the date it was checked. It will compare the two on these rows:
          <ul>
            {FEATURE_GROUPS.map((g) => (
              <li key={g.id}>{g.title}</li>
            ))}
          </ul>
          Until then, the <Link href={ROUTE_PATHS.harness}>feature overview</Link> shows what the
          harness does.
        </div>
        <nav aria-label="Other comparisons" className="al-others">
          <p className="al-others-title">Other comparisons</p>
          <ul>
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={vsPath(o.slug)}>{o.name} vs Implementation Harness</Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <Footer />
    </>
  );
}
