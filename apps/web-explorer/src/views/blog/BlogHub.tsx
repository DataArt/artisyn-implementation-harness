import Link from 'next/link';
import Footer from '../../components/Footer';
import { POSTS, formatPostDate } from '../../data/blog';
import { blogPostPath } from '../../paths';
import { asset } from '../../site';
import '../../components/article.css';
import './blog.css';

/** The blog hub: one card per post, newest first, each linking to its summary page. */
export default function BlogHub() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">BLOG</span>
          <h1>Blog</h1>
          <p className="mc-hero-lead">
            Short notes on AI engineering, harness engineering and human ownership. Each post
            summarises an article published elsewhere and links to the full text.
          </p>
        </header>

        <ul className="bl-posts" aria-label="Posts">
          {POSTS.map((post, i) => (
            <li key={post.slug} className="bl-card">
              {/* Decorative here: the linked title names the post. The first cover is in view. */}
              <img
                src={asset(post.cover.path)}
                alt=""
                width={post.cover.width}
                height={post.cover.height}
                loading={i === 0 ? undefined : 'lazy'}
              />
              <div className="bl-card-body">
                <time className="bl-date" dateTime={post.datePublished}>
                  {formatPostDate(post.datePublished)}
                </time>
                <h2>
                  <Link href={blogPostPath(post.slug)}>{post.title}</Link>
                </h2>
                <p>{post.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
