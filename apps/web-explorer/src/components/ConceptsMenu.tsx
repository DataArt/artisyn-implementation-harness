import { CONCEPTS } from '../paths';
import NavMenu, { type NavEntry } from './NavMenu';

const ENTRIES: NavEntry[] = CONCEPTS.map((c) => ({
  href: c.path,
  label: c.label,
  description: c.definition,
}));

/** Concepts entry of the main navigation: the concept pages in order, with no hub page. */
export default function ConceptsMenu() {
  return <NavMenu label="Concepts" groups={[{ entries: ENTRIES }]} />;
}
