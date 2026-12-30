import HumanOwnership from '../../../views/concepts/human-ownership/HumanOwnership';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.humanOwnership));

export default function HumanOwnershipPage() {
  return <HumanOwnership />;
}
