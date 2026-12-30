import CloudAgents from '../../../views/cookbook/path-to-ai-software-factory/CloudAgents';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.pathToSoftwareFactory));

export default function PathToSoftwareFactoryPage() {
  return <CloudAgents />;
}
