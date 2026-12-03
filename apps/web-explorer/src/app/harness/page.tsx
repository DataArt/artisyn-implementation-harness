import AlternativesHub from '../../views/alternatives/AlternativesHub';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.harness));

export default function AlternativesPage() {
  return <AlternativesHub />;
}
