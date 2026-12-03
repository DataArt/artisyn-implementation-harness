import { ONBOARDING_STEPS, ROUTE_PATHS, onboardingPath } from '../paths';
import NavMenu, { type NavEntry } from './NavMenu';

const STEPS: NavEntry[] = [
  {
    href: ROUTE_PATHS.onboarding,
    label: 'Overview',
    description: 'Six steps that bring a team onto the harness',
    exact: true,
  },
  ...ONBOARDING_STEPS.map((step, i) => ({
    href: onboardingPath(step.slug),
    label: `${i + 1}. ${step.title}`,
    description: step.summary,
  })),
];

/** Onboarding entry of the main navigation: the overview, then the steps in order. */
export default function OnboardingMenu() {
  return <NavMenu label="Onboarding" groups={[{ entries: STEPS }]} />;
}
