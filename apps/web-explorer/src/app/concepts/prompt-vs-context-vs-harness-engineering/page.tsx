import PromptVsContext from '../../../views/concepts/prompt-vs-context-vs-harness-engineering/PromptVsContext';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.promptVsContext));

export default function PromptVsContextPage() {
  return <PromptVsContext />;
}
