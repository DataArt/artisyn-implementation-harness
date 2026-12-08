import { ArrowRight, Check } from 'lucide-react';
import { docsUrl } from '../../env';
import { FLOWS } from './data';

/** The Web Docs lifecycle overview, encoded the way workflowUrl encodes the lifecycle pages. */
const LIFECYCLES_URL = `${docsUrl.replace(/\/?$/, '/')}${'Harness/03 Lifecycles/00 Overview'
  .split('/')
  .map(encodeURIComponent)
  .join('/')}.html`;

/** The first decision before using the harness: which flow fits the task, lightest first. */
export default function Applicability() {
  return (
    <>
      <ol className="al-picks" aria-label="Flows">
        {FLOWS.map((f) => (
          <li key={f.id} className={`al-pick is-${f.id}`}>
            <code className="al-pick-command mono">{f.command}</code>
            <h3>{f.name}</h3>
            <p className="al-pick-when">{f.when}</p>
            <ul className="al-pick-signals" aria-label={`When to use ${f.name}`}>
              {f.signals.map((s) => (
                <li key={s}>
                  <Check size={14} aria-hidden="true" />
                  {s}
                </li>
              ))}
            </ul>
            <p className="al-pick-label">For example</p>
            <ul className="al-pick-examples" aria-label={`${f.name} examples`}>
              {f.examples.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p className="al-pick-rule">
        Does it change the architecture? <strong>Design.</strong> Does it need a plan, tests, docs
        or review? <strong>Dev.</strong> Neither? <strong>Just ask.</strong> The project&apos;s
        conventions still apply, and the docs are brought in line after the change.{' '}
        <a href={LIFECYCLES_URL} target="_blank" rel="noopener noreferrer">
          The lifecycles in the docs
          <ArrowRight size={14} aria-hidden="true" />
        </a>
      </p>
    </>
  );
}
