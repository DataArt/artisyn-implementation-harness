import AiNativeSdlc from '../../../views/concepts/adlc/AiNativeSdlc';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.aiNativeSdlc));

export default function AiNativeSdlcPage() {
  return <AiNativeSdlc />;
}
