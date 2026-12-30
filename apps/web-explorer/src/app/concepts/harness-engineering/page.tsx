import HarnessEngineering from '../../../views/concepts/harness-engineering/HarnessEngineering';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.harnessEngineering));

export default function HarnessEngineeringPage() {
  return <HarnessEngineering />;
}
