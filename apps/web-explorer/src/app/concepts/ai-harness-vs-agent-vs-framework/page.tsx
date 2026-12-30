import HarnessVsAgent from '../../../views/concepts/ai-harness-vs-agent-vs-framework/HarnessVsAgent';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.harnessVsAgent));

export default function HarnessVsAgentPage() {
  return <HarnessVsAgent />;
}
