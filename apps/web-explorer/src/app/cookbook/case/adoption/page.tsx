import AdoptionCase from '../../../../views/cookbook/case/adoption/AdoptionCase';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.adoption));

export default function AdoptionCasePage() {
  return <AdoptionCase />;
}
