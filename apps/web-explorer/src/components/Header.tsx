import Link from 'next/link';
import BlogMenu from './BlogMenu';
import ConceptsMenu from './ConceptsMenu';
import CookbookMenu from './CookbookMenu';
import HarnessMenu from './HarnessMenu';
import OnboardingMenu from './OnboardingMenu';
import { ArrowUpRight } from 'lucide-react';
import { siGithub } from 'simple-icons';
import { repoUrl, docsUrl } from '../env';
import { ROUTE_PATHS } from '../paths';
import { asset, basePath } from '../site';

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/">
          <img src={asset('/brand/artisyn-mark.svg')} alt="" width="34" height="34" />
          <span className="brand-name">
            artisyn<span className="brand-muted"> / implementation harness</span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className="main-nav">
          {/* Shortcuts into the landing page; they give way first when the header narrows. */}
          <a className="nav-landing" href={`${basePath}/#how-it-works`}>
            How It Works
          </a>
          <a className="nav-landing" href={`${basePath}/#capabilities`}>
            Capabilities
          </a>
          <ConceptsMenu />
          <HarnessMenu />
          <CookbookMenu />
          <OnboardingMenu />
          <BlogMenu />
          {/* The actions, grouped at the right end of the nav: the one filled button, then Docs. */}
          <span className="header-actions">
            <Link href={ROUTE_PATHS.getStarted} className="header-cta">
              Get Started
            </Link>
            <a className="header-docs" href={docsUrl} target="_blank" rel="noopener noreferrer">
              Docs <ArrowUpRight size={13} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </span>
        </nav>
        {/* An icon link; its name stays in the text for screen readers and the header tests. */}
        <a className="header-github" href={repoUrl} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d={siGithub.path} fill="currentColor" />
          </svg>
          <span className="header-github-label">GitHub (opens in a new tab)</span>
        </a>
      </div>
    </header>
  );
}
