import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Footer from '../../components/Footer';
import { formatPostDate, type Post } from '../../data/blog';
import { ROUTE_PATHS } from '../../paths';
import { asset } from '../../site';
import '../../components/article.css';
import './blog.css';

/**
 * One blog post: a summary written for this site, the cover, one key quote, and the links to
 * the full article and the discussion. The full text stays where it was published.
 */
export default function BlogPost({ post }: { post: Post }) {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page">
        <article className="bl-post">
          <header className="mc-hero">
            <span className="mc-eyebrow">BLOG</span>
            <h1>{post.title}</h1>
            <p className="mc-hero-lead">
              <time dateTime={post.datePublished}>{formatPostDate(post.datePublished)}</time> ·{' '}
              {post.author}
            </p>
          </header>

          <img
            className="bl-cover"
            src={asset(post.cover.path)}
            alt={post.cover.alt}
            width={post.cover.width}
            height={post.cover.height}
          />

          <div className="bl-summary">
            {post.summary.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>

          <blockquote className="bl-quote">
            <p>{post.quote}</p>
          </blockquote>

          <p className="bl-links">
            <a
              className="button button-primary"
              href={post.mediumUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Read the full article on Medium <ArrowUpRight size={16} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {post.linkedinUrl && (
              <a
                className="button button-outline"
                href={post.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Discuss on LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </p>

          <p className="bl-related">
            Related: <Link href={ROUTE_PATHS.harnessEngineering}>What is harness engineering?</Link>{' '}
            and{' '}
            <Link href={ROUTE_PATHS.harness}>
              AI agent harness features in Implementation Harness
            </Link>
            .
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
