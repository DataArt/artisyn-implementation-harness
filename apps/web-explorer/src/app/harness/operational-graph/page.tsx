import OperationalGraph from '../../../views/harness/operational-graph/OperationalGraph';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.operationalGraph));

export default function OperationalGraphPage() {
  return <OperationalGraph />;
}
