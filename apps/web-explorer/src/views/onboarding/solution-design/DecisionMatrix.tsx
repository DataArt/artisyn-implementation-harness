'use client';

import { useState } from 'react';
import { Check, Minus, Star, X } from 'lucide-react';
import { CRITERIA, OPTIONS, RESIDENCY, type Criterion, type Mark } from './data';

const SCORE: Record<Mark, number> = { good: 2, warn: 1, bad: 0 };
const LABEL: Record<Mark, string> = { good: 'meets', warn: 'partly', bad: 'fails' };

function Cell({ mark }: { mark: Mark }) {
  const Icon = mark === 'good' ? Check : mark === 'warn' ? Minus : X;
  return (
    <span className={`sd-mark is-${mark}`}>
      <Icon size={14} strokeWidth={3} aria-hidden="true" />
      <span className="sd-sr-only">{LABEL[mark]}</span>
    </span>
  );
}

/**
 * The Evaluate matrix for the illustrative authentication design. One switch flips the
 * data-residency assumption, which rules the leading option out and moves the recommendation.
 */
export default function DecisionMatrix() {
  const [residency, setResidency] = useState(false);
  const criteria: Criterion[] = [
    ...CRITERIA,
    {
      name: RESIDENCY.name,
      must: residency,
      marks: residency ? RESIDENCY.required : RESIDENCY.optional,
    },
  ];
  const ruledOut = OPTIONS.map((_, o) => criteria.some((c) => c.must && c.marks[o] === 'bad'));
  const scores = OPTIONS.map((_, o) => criteria.reduce((sum, c) => sum + SCORE[c.marks[o]], 0));
  const best = scores.reduce(
    (top, score, o) => (!ruledOut[o] && (top < 0 || score > scores[top]) ? o : top),
    -1
  );

  return (
    <figure className="sd-matrix">
      <figcaption>
        <span>Illustrative: authentication for enterprise customers</span>
        <label className="sd-switch">
          <input
            type="checkbox"
            checked={residency}
            onChange={(e) => setResidency(e.target.checked)}
          />
          <span className="sd-switch-track" aria-hidden="true" />
          Data residency is a hard requirement
        </label>
      </figcaption>
      <div className="sd-matrix-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              {OPTIONS.map((o, i) => (
                <th
                  scope="col"
                  key={o.name}
                  className={i === best ? 'is-best' : ruledOut[i] ? 'is-out' : undefined}
                >
                  {o.name}
                  {o.tag && <span className="sd-tag">{o.tag}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => (
              <tr key={c.name}>
                <th scope="row">
                  {c.name}
                  {c.must && <span className="sd-must">must-have</span>}
                </th>
                {c.marks.map((m, o) => (
                  <td
                    key={OPTIONS[o].name}
                    className={o === best ? 'is-best' : ruledOut[o] ? 'is-out' : undefined}
                  >
                    <Cell mark={m} />
                  </td>
                ))}
              </tr>
            ))}
            <tr className="sd-verdict">
              <th scope="row">Verdict</th>
              {OPTIONS.map((o, i) => (
                <td
                  key={o.name}
                  className={i === best ? 'is-best' : ruledOut[i] ? 'is-out' : undefined}
                >
                  {i === best ? (
                    <span className="sd-pick">
                      <Star size={13} aria-hidden="true" /> Recommended
                    </span>
                  ) : ruledOut[i] ? (
                    'Ruled out'
                  ) : (
                    'Viable'
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="sd-matrix-note" aria-live="polite">
        {residency
          ? `The managed service fails a must-have, so ${OPTIONS[best].name.toLowerCase()} takes the lead. The research was not wasted: this is the reason to do it.`
          : `${OPTIONS[best].name} leads, as long as data may leave the customer’s region. Flip the switch to break that assumption.`}
      </p>
    </figure>
  );
}
