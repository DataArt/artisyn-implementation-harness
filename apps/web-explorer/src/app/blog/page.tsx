import BlogHub from '../../views/blog/BlogHub';
import { ROUTE_PATHS, routeFor, toMetadata } from '../../routes';

export const metadata = toMetadata(routeFor(ROUTE_PATHS.blog));

export default function BlogPage() {
  return <BlogHub />;
}
