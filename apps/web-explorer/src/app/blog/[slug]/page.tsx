import BlogPost from '../../../views/blog/BlogPost';
import { POSTS } from '../../../data/blog';
import { blogPostPath } from '../../../paths';
import { routeFor, toMetadata } from '../../../routes';

export const dynamicParams = false;

const postFor = (slug: string) => {
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) throw new Error(`blog: no post ${slug}`);
  return post;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return toMetadata(routeFor(blogPostPath(slug)));
}

/** One page per entry in src/data/blog.ts. */
export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BlogPost post={postFor(slug)} />;
}
