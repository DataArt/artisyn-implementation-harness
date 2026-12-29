import WhatIsHarness from '../../../views/alternatives/what-is/WhatIsHarness';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.whatIsHarness));

export default function WhatIsHarnessPage() {
  return <WhatIsHarness />;
}
