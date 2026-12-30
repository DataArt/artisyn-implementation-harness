import HarnessHub from '../../views/harness/HarnessHub';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.harness));

export default function HarnessPage() {
  return <HarnessHub />;
}
