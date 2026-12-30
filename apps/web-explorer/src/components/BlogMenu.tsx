import { POSTS } from '../data/blog';
import { ROUTE_PATHS, blogPostPath } from '../paths';
import NavMenu, { type NavEntry } from './NavMenu';

const ENTRIES: NavEntry[] = [
  {
    href: ROUTE_PATHS.blog,
    label: 'All posts',
    description: 'Every post, newest first',
    exact: true,
  },
  ...POSTS.map((post) => ({
    href: blogPostPath(post.slug),
    label: post.title,
    description: post.description,
  })),
];

/** Blog entry of the main navigation: the hub, then each post from src/data/blog.ts. */
export default function BlogMenu() {
  return <NavMenu label="Blog" groups={[{ entries: ENTRIES }]} />;
}
