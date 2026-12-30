import { ALTERNATIVES, ROUTE_PATHS, vsPath } from '../paths';
import NavMenu, { type NavEntry } from './NavMenu';

const OVERVIEW: NavEntry[] = [
  {
    href: ROUTE_PATHS.harness,
    label: 'Feature overview',
    description: 'The harness, feature by feature',
    exact: true,
  },
];

const FEATURES: NavEntry[] = [
  {
    href: ROUTE_PATHS.operationalGraph,
    label: 'Operational Graph',
    description: 'Docs as a queryable graph',
  },
  {
    href: ROUTE_PATHS.knowledgeFlow,
    label: 'Knowledge Flow',
    description: 'Docs born with the work',
  },
];

const COMPARISONS: NavEntry[] = ALTERNATIVES.map((alt) => ({
  href: vsPath(alt.slug),
  label: alt.name,
  description: alt.menu,
}));

/**
 * Harness entry of the main navigation: the feature overview, the feature pages, then each
 * comparison under "vs". Industry concepts, including what a harness is and the agentic stack,
 * live in the Concepts menu.
 */
export default function HarnessMenu() {
  return (
    <NavMenu
      label="Harness"
      groups={[
        { entries: OVERVIEW },
        { title: 'Features', entries: FEATURES },
        { title: 'vs', entries: COMPARISONS },
      ]}
    />
  );
}
