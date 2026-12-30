import AiSoftwareFactory from '../../../views/concepts/ai-software-factory/AiSoftwareFactory';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.softwareFactory));

export default function AiSoftwareFactoryPage() {
  return <AiSoftwareFactory />;
}
