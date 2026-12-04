import Link from 'next/link';
import { ArrowRight, Check, Download, Layers, Monitor, Plug } from 'lucide-react';
import Footer from '../../../components/Footer';
import { ROUTE_PATHS, vsPath } from '../../../paths';
import {
  AS_OF,
  CONTEXT,
  FAMILIES,
  FAMILY_COLUMNS,
  INSTALLS_INTO,
  RINGS,
  RULES,
  SHELVES,
  SPANNING,
  WORKSPACES,
  type Brand,
} from './data';
import '../../cookbook/case/migration/migration-case.css';
import './stack.css';

function Chip({ brand }: { brand: Brand }) {
  const cls = brand.self
    ? 'as-chip is-self'
    : brand.vs
      ? 'as-chip is-vs'
      : brand.supported
        ? 'as-chip is-supported'
        : 'as-chip';
  const body = (
    <>
      <span className="as-chip-name">{brand.name}</span>
      {brand.note && <span className="as-chip-note">{brand.note}</span>}
      {brand.supported && (
        <span className="as-chip-ok">
          <Check size={11} strokeWidth={3} aria-hidden="true" /> harness
        </span>
      )}
    </>
  );
  return (
    <li>
      {brand.vs ? (
        <Link href={vsPath(brand.vs)} className={cls}>
          {body}
          <span className="as-chip-vs">vs</span>
        </Link>
      ) : (
        <span className={cls}>{body}</span>
      )}
    </li>
  );
}

/** Four shelves between two rails, with Kiro straddling the top two. */
function StackDiagram() {
  return (
    <figure className="as-stack">
      <aside className="as-rail is-work" aria-label={WORKSPACES.title}>
        <span className="as-rail-title">
          <Monitor size={15} aria-hidden="true" /> {WORKSPACES.title}
        </span>
        <ul className="as-chips">
          {WORKSPACES.plain.map((w) => (
            <Chip key={w} brand={{ name: w }} />
          ))}
        </ul>
        <span className="as-rail-sub">{WORKSPACES.nativeNote}</span>
        <ul className="as-chips">
          {WORKSPACES.native.map((w) => (
            <Chip key={w} brand={{ name: w }} />
          ))}
        </ul>
        <span className="as-rail-foot">Hosts the agent. Not a layer of it.</span>
      </aside>

      <div className="as-shelves">
        {SHELVES.map((s, i) => (
          <section
            className={`as-shelf is-${s.id}`}
            key={s.id}
            aria-labelledby={`as-shelf-${s.id}`}
          >
            <div className="as-shelf-head">
              <span className="as-shelf-num">{i + 1}</span>
              <h3 id={`as-shelf-${s.id}`}>{s.name}</h3>
              <span className="as-shelf-q">{s.question}</span>
            </div>
            <p className="as-shelf-what">{s.what}</p>
            <ul className="as-chips">
              {s.brands.map((b) => (
                <Chip key={b.name} brand={b} />
              ))}
            </ul>
          </section>
        ))}
        <Link href={vsPath(SPANNING.vs)} className="as-span">
          <span className="as-chip-name">{SPANNING.name}</span>
          <span className="as-span-note">{SPANNING.note}</span>
          <span className="as-chip-vs">vs</span>
        </Link>
      </div>

      <aside className="as-rail is-context" aria-label={CONTEXT.title}>
        <span className="as-rail-title">
          <Plug size={15} aria-hidden="true" /> {CONTEXT.title}
        </span>
        <span className="as-rail-sub">{CONTEXT.via}</span>
        <ul className="as-chips">
          {CONTEXT.brands.map((b) => (
            <Chip key={b.name} brand={b} />
          ))}
        </ul>
        <span className="as-rail-foot">Feeds the agent context. Writes no code.</span>
      </aside>

      <figcaption>
        <span className="as-key is-self" /> this project
        <span className="as-key is-vs" /> compared in the Harness section (opens the comparison)
        <span className="as-key is-supported" /> the Implementation Harness installs into it
      </figcaption>
    </figure>
  );
}

/** Model inside the agent harness inside the engineering harness. */
function Rings() {
  return (
    <div className="as-rings-wrap">
      <figure className="as-rings" aria-hidden="true">
        <div className="as-ring is-engineering">
          <span className="as-ring-label">Engineering harness</span>
          <div className="as-ring is-agent">
            <span className="as-ring-label">Agent harness</span>
            <div className="as-ring is-model">
              <span className="as-ring-label">Model</span>
            </div>
          </div>
        </div>
      </figure>
      <ol className="as-ring-list">
        {[...RINGS].reverse().map((r) => (
          <li key={r.id} className={`is-${r.id}`}>
            <b>{r.name}</b>
            <span>{r.body}</span>
            <small>{r.examples}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Families() {
  return (
    <div className="as-families-scroll">
      <table className="as-families">
        <caption className="as-sr-only">Vendors and the shelves their products sit on</caption>
        <thead>
          <tr>
            <th scope="col">Vendor</th>
            {FAMILY_COLUMNS.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FAMILIES.map((f) => (
            <tr key={f.brand}>
              <th scope="row">{f.brand}</th>
              {f.cells.map((c, i) => (
                <td key={FAMILY_COLUMNS[i]}>
                  {c ? (
                    <span className={`as-cell is-${i}`}>{c}</span>
                  ) : (
                    <span className="as-none">—</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The agentic stack: engineering harnesses, coding agents, model access and models as shelves,
 * with workspaces and context sources as side rails. Places every compared tool on its shelf.
 */
export default function AgenticStack() {
  return (
    <>
      <main className="container section mc-page as-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">HARNESS · AGENTIC STACK</span>
          <h1>Four shelves, not one product category.</h1>
          <p className="mc-hero-lead">
            Skills frameworks, coding agents, IDEs, model APIs and enterprise AI platforms get
            compared as if they were the same kind of thing. They aren&apos;t. Each shelf answers a
            different question, and most teams need one tool from every shelf.
          </p>
          <p className="as-asof">
            State as of <time dateTime={AS_OF.iso}>{AS_OF.label}</time>. Products move between
            shelves, so check the date.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="as-stack">
          <span className="mc-kicker">
            <b className="mc-kicker-num">01</b> The stack
          </span>
          <h2 id="as-stack">Every tool on its shelf</h2>
          <p className="mc-lead">
            Read it top down: the harness tells the agent how to work, the agent runs the loop, the
            model does the reasoning. The rails on the sides are where you sit and what the agent
            can read.
          </p>
          <StackDiagram />
        </section>

        <section className="mc-block" aria-labelledby="as-word">
          <span className="mc-kicker">
            <b className="mc-kicker-num">02</b> One word, two meanings
          </span>
          <h2 id="as-word">Agent harness vs engineering harness</h2>
          <blockquote className="as-statement">
            <Layers size={20} aria-hidden="true" />
            <p>
              The industry calls an agent&apos;s runtime loop its <em>agent harness</em>. Claude
              Code is Anthropic&apos;s harness for Claude, and Pi is a minimal one. The
              Implementation Harness is an <em>engineering harness</em> that sits on top of an
              agent. This shared word is the main source of confusion.
            </p>
          </blockquote>
          <Rings />
        </section>

        <section className="mc-block" aria-labelledby="as-families">
          <span className="mc-kicker">
            <b className="mc-kicker-num">03</b> Same brand, different shelf
          </span>
          <h2 id="as-families">One vendor, several shelves</h2>
          <p className="mc-lead">
            Gemini is a model, Gemini CLI is an agent. Claude is a model, Claude Code is an agent.
            When a name comes up, ask which shelf it means.
          </p>
          <Families />
        </section>

        <section className="mc-block" aria-labelledby="as-rules">
          <span className="mc-kicker">
            <b className="mc-kicker-num">04</b> Using the map
          </span>
          <h2 id="as-rules">Three rules of thumb</h2>
          <ol className="as-rules">
            {RULES.map((r, i) => (
              <li key={r.title}>
                <span className="as-rule-num">{String(i + 1).padStart(2, '0')}</span>
                <b>{r.title}</b>
                <span>{r.body}</span>
              </li>
            ))}
          </ol>
          <div className="as-installs">
            <Download size={18} aria-hidden="true" />
            <span>
              The Implementation Harness installs into{' '}
              {INSTALLS_INTO.map((a, i) => (
                <span key={a}>
                  <b>{a}</b>
                  {i < INSTALLS_INTO.length - 2
                    ? ', '
                    : i === INSTALLS_INTO.length - 2
                      ? ' and '
                      : ''}
                </span>
              ))}
              , on whatever model those agents run.
            </span>
            <Link href="/get-started/" className="as-installs-link">
              Get started <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <p className="as-back">
            <Link href={ROUTE_PATHS.harness}>
              Back to the feature overview and comparisons{' '}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
