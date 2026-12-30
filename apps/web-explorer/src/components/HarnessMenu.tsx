import { ALTERNATIVES, ROUTE_PATHS, vsPath } from '../paths';
import NavMenu, { type NavEntry } from './NavMenu';

const OVERVIEW: NavEntry[] = [
  {
    href: ROUTE_PATHS.harness,
    label: 'Feature overview',
    description: 'What the harness does, feature by feature',
    exact: true,
  },
];

const FEATURES: NavEntry[] = [
  {
    href: ROUTE_PATHS.operationalGraph,
    label: 'Operational Graph',
    description: 'Every doc a node: explore the graph and query it from a terminal',
  },
  {
    href: ROUTE_PATHS.knowledgeFlow,
    label: 'Knowledge Flow',
    description: 'How docs are born with the work and graduate to permanent architecture docs',
  },
];

/** The pages that explain what a harness is and where it sits, before the comparisons. */
const BACKGROUND: NavEntry[] = [
  {
    href: ROUTE_PATHS.whatIsHarness,
    label: 'What is an AI agent harness?',
    description: 'Harness vs agent vs model, its parts, and examples',
  },
  {
    href: ROUTE_PATHS.agenticStack,
    label: 'AI agentic stack',
    description: 'Harness, coding agent, model: which tool sits on which shelf',
  },
];

const COMPARISONS: NavEntry[] = ALTERNATIVES.map((alt) => ({
  href: vsPath(alt.slug),
  label: alt.name,
  description: alt.summary,
}));

/**
 * Harness entry of the main navigation: the feature overview, the feature pages, the background
 * pages (what a harness is, the agentic stack), then each comparison under "vs". Industry
 * concepts live in the Concepts menu.
 */
export default function HarnessMenu() {
  return (
    <NavMenu
      label="Harness"
      groups={[
        { entries: OVERVIEW },
        { title: 'Features', entries: FEATURES },
        { title: 'Background', entries: BACKGROUND },
        { title: 'vs', entries: COMPARISONS },
      ]}
    />
  );
}
