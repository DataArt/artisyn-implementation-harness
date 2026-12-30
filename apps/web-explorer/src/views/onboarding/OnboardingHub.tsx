import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Footer from '../../components/Footer';
import { ONBOARDING_STEPS, ROUTE_PATHS, onboardingPath } from '../../paths';
import AdoptionJourney from '../../components/AdoptionJourney';
import { LOOP, STAGES } from './journey';
import './onboarding.css';

/** The onboarding overview: the six steps in order, each linking to its guide, then what to expect. */
export default function OnboardingHub() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section ob-page">
        <div className="section-heading">
          <span className="ob-eyebrow">ONBOARDING</span>
          <h1>Bring a team onto the harness, one step at a time.</h1>
          <p>
            Six steps take a team from the first conversation to running the harness on its own.
            Each step gets its own guide; the rest are being written now.
          </p>
        </div>
        <ol className="ob-steps">
          {ONBOARDING_STEPS.map((step, i) => (
            <li key={step.slug}>
              <Link href={onboardingPath(step.slug)} className="ob-step">
                <span className="ob-step-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="ob-step-title">{step.title}</span>
                <span className="ob-step-summary">{step.summary}</span>
                <span className="ob-step-foot">
                  {'command' in step && <code className="mono">{step.command}</code>}
                  <span className="ob-soon">
                    {'readingTime' in step ? step.readingTime : 'Guide coming soon'}
                  </span>
                  <ArrowRight size={16} aria-hidden="true" className="ob-step-arrow" />
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <section className="ob-journey" aria-labelledby="ob-journey-title">
          <span className="ob-eyebrow">WHAT TO EXPECT</span>
          <h2 id="ob-journey-title">Nobody starts as a fan</h2>
          <p className="ob-journey-lead">
            Most teams go through four stages, and none can be skipped. Evidence moves a team
            forward, not persuasion.
          </p>
          <AdoptionJourney
            stages={STAGES}
            note="Timing from one enterprise team. Yours will differ."
            loopTitle="Keep the workshops going"
            loopText="Advocacy is not the end. Weekly workshops keep teams in touch and turn feedback into fixes."
            loop={LOOP}
            movedLabel="What helps"
          />
          <Link href={ROUTE_PATHS.adoption} className="ob-journey-link">
            Read the full story in the Adoption (Brownfield) case{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
