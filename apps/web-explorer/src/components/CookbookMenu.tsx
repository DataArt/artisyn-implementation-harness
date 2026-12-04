import { ROUTE_PATHS } from '../paths';
import NavMenu, { type NavEntry } from './NavMenu';

const RECIPES: NavEntry[] = [
  {
    href: ROUTE_PATHS.contextTopology,
    label: 'Context Topology',
    description: 'Shape your repositories and context before you launch the harness',
  },
  {
    href: ROUTE_PATHS.knowledgeFlow,
    label: 'Knowledge Flow',
    description: 'How docs are born with the work and graduate to permanent architecture docs',
  },
  {
    href: ROUTE_PATHS.operationalGraph,
    label: 'Operational Graph',
    description: 'Every doc a node: explore the graph and query it from a terminal',
  },
  {
    href: ROUTE_PATHS.agents,
    label: 'Agents',
    description: 'How AI agents search and use this site through WebMCP and llms.txt',
  },
];

const CASE_STUDIES: NavEntry[] = [
  {
    href: ROUTE_PATHS.dogfood,
    label: 'Dogfood',
    description: 'The harness running on its own repository',
  },
  {
    href: ROUTE_PATHS.migration,
    label: 'Migration',
    description: 'Vite to Next.js in a working day, measured',
  },
  {
    href: ROUTE_PATHS.teamAdoptionPath,
    label: 'Adoption (Greenfield)',
    description: 'Ten steps a team takes with the harness, each one opening the next',
  },
  {
    href: ROUTE_PATHS.adoption,
    label: 'Adoption (Brownfield)',
    description: 'An enterprise team adopts the harness, from denial to advocacy',
  },
];

/** Cookbook entry of the main navigation: recipes, then case studies. */
export default function CookbookMenu() {
  return (
    <NavMenu
      label="Cookbook"
      groups={[{ entries: RECIPES }, { title: 'Case studies', entries: CASE_STUDIES }]}
    />
  );
}
