import WhatIsHarness from '../../../views/concepts/what-is-an-ai-agent-harness/WhatIsHarness';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.whatIsHarness));

export default function WhatIsHarnessPage() {
  return <WhatIsHarness />;
}
