import AgenticStack from '../../../views/harness/agentic-stack/AgenticStack';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.agenticStack));

export default function AgenticStackPage() {
  return <AgenticStack />;
}
