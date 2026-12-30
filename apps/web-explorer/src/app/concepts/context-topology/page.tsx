import ContextTopologyConcept from '../../../views/concepts/context-topology/ContextTopologyConcept';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.contextTopologyConcept));

export default function ContextTopologyConceptPage() {
  return <ContextTopologyConcept />;
}
