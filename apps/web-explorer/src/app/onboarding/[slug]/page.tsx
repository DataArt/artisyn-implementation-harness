import OnboardingStep from '../../../views/onboarding/OnboardingStep';
import { ONBOARDING_STEPS, onboardingPath, routeFor, toMetadata } from '../../../routes';
import type { OnboardingSlug } from '../../../paths';

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return toMetadata(routeFor(onboardingPath(slug)));
}

export function generateStaticParams() {
  return ONBOARDING_STEPS.map((step) => ({ slug: step.slug }));
}

export default async function OnboardingStepPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <OnboardingStep slug={slug as OnboardingSlug} />;
}
