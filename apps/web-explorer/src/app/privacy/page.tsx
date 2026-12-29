import Footer from '../../components/Footer';
import Privacy from '../../views/privacy/Privacy';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.privacy));

export default function PrivacyPage() {
  return (
    <>
      <Privacy />
      <Footer />
    </>
  );
}
