import Moved, { movedMetadata } from '../../../../components/Moved';
import Comparison from '../../../../views/alternatives/Comparison';
import {
  ALTERNATIVES,
  RETIRED_ALTERNATIVES,
  vsPath,
  routeFor,
  toMetadata,
} from '../../../../routes';
import type { AlternativeSlug } from '../../../../paths';

export const dynamicParams = false;

const isRetired = (slug: string) => (RETIRED_ALTERNATIVES as readonly string[]).includes(slug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return isRetired(slug) ? movedMetadata(vsPath(slug)) : toMetadata(routeFor(vsPath(slug)));
}

/** Current comparisons, plus retired ones that now redirect to the agentic stack. */
export function generateStaticParams() {
  return [...ALTERNATIVES.map((alt) => alt.slug), ...RETIRED_ALTERNATIVES].map((slug) => ({
    slug,
  }));
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (isRetired(slug)) return <Moved from={vsPath(slug)} />;
  return <Comparison slug={slug as AlternativeSlug} />;
}
