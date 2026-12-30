import type { ComponentType } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Footer from '../../components/Footer';
import { ONBOARDING_STEPS, ROUTE_PATHS, onboardingPath, type OnboardingSlug } from '../../paths';
import SolutionDesignGuide from './solution-design/SolutionDesignGuide';
import './onboarding.css';

/** The steps whose guide is written; the rest show a stub. */
const GUIDES: Partial<Record<OnboardingSlug, ComponentType>> = {
  'solution-design-protocol': SolutionDesignGuide,
};

/**
 * One onboarding step: the step's title, summary and command, then its guide (or a note that the
 * guide is coming), and links to the steps around it.
 */
export default function OnboardingStep({ slug }: { slug: OnboardingSlug }) {
  const index = ONBOARDING_STEPS.findIndex((s) => s.slug === slug);
  const step = ONBOARDING_STEPS[index];
  const prev = ONBOARDING_STEPS[index - 1];
  const next = ONBOARDING_STEPS[index + 1];
  const Guide = GUIDES[slug];
  return (
    <>
      <main id="main" tabIndex={-1} className="container section ob-page">
        <nav aria-label="Breadcrumb" className="ob-crumbs">
          <Link href={ROUTE_PATHS.onboarding}>Onboarding</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Step {index + 1}</span>
        </nav>
        <div className="section-heading">
          <span className="ob-eyebrow">
            STEP {index + 1} OF {ONBOARDING_STEPS.length}
            {'readingTime' in step && ` · ${step.readingTime.toUpperCase()}`}
          </span>
          <h1>{step.title}</h1>
          <p>{step.summary}.</p>
          {'command' in step && (
            <p className="ob-command">
              Runs with <code className="mono">{step.command}</code>
            </p>
          )}
        </div>
        {Guide ? (
          <Guide />
        ) : (
          <div className="ob-stub" role="note">
            <strong>Guide coming soon.</strong> This step is being written. Until then, the{' '}
            <Link href={ROUTE_PATHS.teamAdoptionPath}>Team Adoption Path</Link> covers the ground
            around it.
          </div>
        )}
        <nav aria-label="Onboarding steps" className="ob-pager">
          {prev ? (
            <Link href={onboardingPath(prev.slug)} className="ob-pager-link">
              <span className="ob-pager-dir">
                <ArrowLeft size={14} aria-hidden="true" /> Previous
              </span>
              <span className="ob-pager-title">{prev.title}</span>
            </Link>
          ) : (
            <Link href={ROUTE_PATHS.onboarding} className="ob-pager-link">
              <span className="ob-pager-dir">
                <ArrowLeft size={14} aria-hidden="true" /> Overview
              </span>
              <span className="ob-pager-title">All onboarding steps</span>
            </Link>
          )}
          {next && (
            <Link href={onboardingPath(next.slug)} className="ob-pager-link is-next">
              <span className="ob-pager-dir">
                Next <ArrowRight size={14} aria-hidden="true" />
              </span>
              <span className="ob-pager-title">{next.title}</span>
            </Link>
          )}
        </nav>
      </main>
      <Footer />
    </>
  );
}
