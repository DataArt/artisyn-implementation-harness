import OnboardingHub from '../../views/onboarding/OnboardingHub';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.onboarding));

export default function OnboardingPage() {
  return <OnboardingHub />;
}
