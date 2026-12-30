import Comparison from '../../../../views/harness/Comparison';
import { ALTERNATIVES, vsPath, routeFor, toMetadata } from '../../../../routes';
import type { AlternativeSlug } from '../../../../paths';

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return toMetadata(routeFor(vsPath(slug)));
}

/** One page per current comparison; a dropped comparison's slug has no page and gets 404. */
export function generateStaticParams() {
  return ALTERNATIVES.map((alt) => ({ slug: alt.slug }));
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Comparison slug={slug as AlternativeSlug} />;
}
