import Link from 'next/link';
import { Bot, Check, Minus, ShieldCheck, User } from 'lucide-react';
import { ROUTE_PATHS } from '../../paths';
import { FINDINGS_BY_STAGE, TIME } from '../cookbook/case/migration/data';
import { minutes, pct, sum } from '../cookbook/case/migration/parts';
import {
  BOUNDARIES,
  DEVIATION_KINDS,
  DOC_LEVELS,
  ENFORCED,
  LAYERS,
  MEMBERS,
  OWNERSHIP,
  PROTOCOLS,
  SOLUTION_UNIT,
  TEAM_HARNESS,
} from './data';

const mostFindings = Math.max(...FINDINGS_BY_STAGE.map((f) => f.value));

/** The migration run's tracked time by lane, from its stat.json files. */
const LANE_TOTALS = [
  { name: 'agent work', role: 'ai', minutes: sum(Object.values(TIME).map((t) => t.agent)) },
  {
    name: 'developer deciding',
    role: 'engineer',
    minutes: sum(Object.values(TIME).map((t) => t.developer)),
  },
  { name: 'CI and tooling', role: 'ci', minutes: sum(Object.values(TIME).map((t) => t.other)) },
];

/** The ideas the harness is built on, each as a small picture. */
export default function Concepts() {
  return (
    <ul className="al-concepts">
      <li className="al-concept is-wide is-ownership">
        <h3>Engineering ownership, balanced and enforced</h3>
        <p className="al-concept-lead">
          The engineer owns the problem and every decision; the AI owns the execution. The harness
          does not just suggest that split, it makes it hold.
        </p>
        <div className="al-ownership">
          <div>
            <dl className="al-owners">
              {OWNERSHIP.map((o) => (
                <div key={o.concern} className={`is-${o.owner}`}>
                  <dt>{o.concern}</dt>
                  <dd>
                    <span className="al-owner-bar" aria-hidden="true">
                      <span />
                      <span />
                    </span>
                    {o.label}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="al-owner-legend" aria-hidden="true">
              <span className="is-engineer">Engineer</span>
              <span className="is-ai">AI</span>
            </p>
          </div>
          <div className="al-enforced">
            <p className="al-enforced-title">
              <ShieldCheck size={16} aria-hidden="true" /> How the harness enforces it
            </p>
            <ul>
              {ENFORCED.map((e) => (
                <li key={e}>
                  <Check size={14} aria-hidden="true" />
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </li>

      <li className="al-concept is-wide is-protocol">
        <h3>One protocol for the whole team, humans and AI</h3>
        <p className="al-concept-lead">
          The harness sets a shared protocol for everyone who runs it. People and agents are all
          members, and all work to the same stages, gates and records.
        </p>
        <div className="al-protocol">
          <ul className="al-members is-humans" aria-label="Human members">
            {MEMBERS.humans.map((m) => (
              <li key={m}>
                <User size={15} aria-hidden="true" />
                {m}
              </li>
            ))}
          </ul>
          <ol className="al-protocols" aria-label="Shared protocols">
            {PROTOCOLS.map((p) => (
              <li key={p.name}>
                <code className="mono">{p.command}</code>
                <strong>{p.name}</strong>
              </li>
            ))}
          </ol>
          <ul className="al-members is-ai" aria-label="AI members">
            {MEMBERS.ai.map((m) => (
              <li key={m}>
                <Bot size={15} aria-hidden="true" />
                {m}
              </li>
            ))}
          </ul>
        </div>
      </li>

      <li className="al-concept">
        <h3>Strict boundaries</h3>
        <p className="al-concept-lead">
          Not everything in the world: the harness focuses on the engineering experience.
        </p>
        <div className="al-bounds">
          <div className="is-in">
            <p>In focus</p>
            <ul>
              {BOUNDARIES.in.map((b) => (
                <li key={b}>
                  <Check size={14} aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div className="is-out">
            <p>Other tools</p>
            <ul>
              {BOUNDARIES.out.map((b) => (
                <li key={b}>
                  <Minus size={14} aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </li>

      <li className="al-concept">
        <h3>Shift left, encoded</h3>
        <p className="al-concept-lead">
          Reviews sit early in the lifecycle, so problems surface before code, not after.
        </p>
        <ul className="al-shiftleft">
          {FINDINGS_BY_STAGE.map((f) => (
            <li key={f.label}>
              <span>{f.label}</span>
              <span className="al-shiftleft-bar" aria-hidden="true">
                <span style={{ width: pct(f.value, mostFindings) }} />
              </span>
              <strong>{f.value}</strong>
            </li>
          ))}
        </ul>
        <p className="al-concept-note">
          Findings by the stage that caught them, in the{' '}
          <Link href={ROUTE_PATHS.migration}>migration case</Link>: half before a line of code
          changed.
        </p>
      </li>

      <li className="al-concept">
        <h3>One solution, not separate ADRs</h3>
        <p className="al-concept-lead">
          A change rarely needs one decision. The solution keeps all of them together, grounded in
          the context and reviewed as one unit.
        </p>
        <div className="al-unit">
          <div className="al-unit-adr" aria-hidden="true">
            <span>ADR-012</span>
            <span>ADR-013</span>
            <span>ADR-014</span>
          </div>
          <span className="al-unit-vs">vs</span>
          <ol className="al-unit-solution" aria-label="One solution holds">
            {SOLUTION_UNIT.map((u) => (
              <li key={u}>
                <Check size={13} aria-hidden="true" />
                {u}
              </li>
            ))}
          </ol>
        </div>
      </li>

      <li className="al-concept">
        <h3>The design governs the build</h3>
        <p className="al-concept-lead">
          Delivery follows the approved solution. When it has to differ, the deviation is flagged
          and decided, never silent.
        </p>
        <ol className="al-governs">
          <li>Solution</li>
          <li>Plan</li>
          <li>Implement</li>
          <li>Document</li>
        </ol>
        <div className="al-deviation">
          <span className="al-deviation-title">Deviation loop</span>
          <span className="al-chips">
            {DEVIATION_KINDS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
          <span className="al-deviation-steps">
            flagged → decided by the engineer → design or docs updated
          </span>
        </div>
      </li>

      <li className="al-concept">
        <h3>Docs consistent on every level</h3>
        <p className="al-concept-lead">The same lifecycle keeps every level in step.</p>
        <ol className="al-doc-levels">
          {DOC_LEVELS.map((d) => (
            <li key={d.name}>
              <strong>{d.name}</strong>
              <span>{d.note}</span>
              <Check size={14} aria-hidden="true" />
            </li>
          ))}
        </ol>
      </li>

      <li className="al-concept">
        <h3>The team owns its harness</h3>
        <p className="al-concept-lead">
          The installed harness belongs to the team. <code className="mono">/evolve</code>{' '}
          {TEAM_HARNESS.evolve}; updates never undo that.
        </p>
        <ol className="al-flow">
          {TEAM_HARNESS.flow.map((f) => (
            <li key={f.name}>
              <strong>{f.name}</strong>
              <span>{f.note}</span>
            </li>
          ))}
        </ol>
        <p className="al-chips">
          {TEAM_HARNESS.kept.map((k) => (
            <span key={k}>{k}</span>
          ))}
        </p>
      </li>

      <li className="al-concept is-wide is-measured">
        <h3>Every run is measured</h3>
        <p className="al-concept-lead">
          Each lifecycle writes <code className="mono">stat.json</code> beside its docs, so the team
          improves on evidence, not impressions.
        </p>
        <ul className="al-measured">
          {LANE_TOTALS.map((l) => (
            <li key={l.name} className={`is-${l.role}`}>
              <strong>{minutes(l.minutes)}</strong>
              <span>{l.name}</span>
            </li>
          ))}
          <li className="is-source">
            <Link href={ROUTE_PATHS.migration}>One real run: the migration case</Link>
          </li>
        </ul>
      </li>

      <li className="al-concept is-wide is-layers">
        <h3>Layered context</h3>
        <p className="al-concept-lead">
          Every phase reads them. The harness owns one, and can run a second.
        </p>
        <ol className="al-layers">
          {LAYERS.map((l) => (
            <li
              key={l.name}
              className={l.owned ? 'is-owned' : l.product ? 'is-product' : undefined}
            >
              <strong>{l.name}</strong>
              <span>{l.note}</span>
              {l.owned && (
                <span className="al-layer-tag">
                  <Check size={12} aria-hidden="true" /> the harness owns it
                </span>
              )}
              {l.product && (
                <Link href={ROUTE_PATHS.dogfood} className="al-layer-tag is-product">
                  the harness can sit here too · Dogfood example
                </Link>
              )}
            </li>
          ))}
        </ol>
      </li>
    </ul>
  );
}
