import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Footer from '../../components/Footer';
import { ONBOARDING_STEPS, onboardingPath } from '../../paths';
import './onboarding.css';

/** The onboarding overview: the six steps in order, each linking to its guide. */
export default function OnboardingHub() {
  return (
    <>
      <main className="container section ob-page">
        <div className="section-heading">
          <span className="ob-eyebrow">ONBOARDING</span>
          <h1>Bring a team onto the harness, one step at a time.</h1>
          <p>
            Six steps take a team from the first conversation to running the harness on its own.
            Each step gets its own guide; the guides are being written now.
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
                  <span className="ob-soon">Guide coming soon</span>
                  <ArrowRight size={16} aria-hidden="true" className="ob-step-arrow" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
      <Footer />
    </>
  );
}
