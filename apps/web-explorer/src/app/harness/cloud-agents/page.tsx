import CloudAgents from '../../../views/alternatives/cloud-agents/CloudAgents';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.cloudAgents));

export default function CloudAgentsPage() {
  return <CloudAgents />;
}
