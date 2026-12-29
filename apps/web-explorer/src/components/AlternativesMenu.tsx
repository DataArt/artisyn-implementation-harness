import { ALTERNATIVES, ROUTE_PATHS, vsPath } from '../paths';
import NavMenu, { type NavEntry } from './NavMenu';

const OVERVIEW: NavEntry[] = [
  {
    href: ROUTE_PATHS.harness,
    label: 'Feature overview',
    description: 'What the harness does, feature by feature',
    exact: true,
  },
  {
    href: ROUTE_PATHS.whatIsHarness,
    label: 'What is a harness?',
    description: 'Harness vs agent vs model, its parts, and examples',
  },
  {
    href: ROUTE_PATHS.agenticStack,
    label: 'Agentic stack',
    description: 'Harness, coding agent, model: which tool sits on which shelf',
  },
  {
    href: ROUTE_PATHS.aiNativeSdlc,
    label: 'AI-native SDLC',
    description: 'Four vendor lifecycles, one merged reading, where the harness fits',
  },
  {
    href: ROUTE_PATHS.cloudAgents,
    label: 'Ground to cloud',
    description: 'From one local agent to cloud agents, one level at a time',
  },
];

const COMPARISONS: NavEntry[] = ALTERNATIVES.map((alt) => ({
  href: vsPath(alt.slug),
  label: alt.name,
  description: alt.summary,
}));

/**
 * Harness entry of the main navigation: the feature overview, what a harness is, the agentic stack, the AI-native
 * SDLC and ground to cloud, then each comparison under "vs".
 */
export default function AlternativesMenu() {
  return (
    <NavMenu
      label="Harness"
      groups={[{ entries: OVERVIEW }, { title: 'vs', entries: COMPARISONS }]}
    />
  );
}
