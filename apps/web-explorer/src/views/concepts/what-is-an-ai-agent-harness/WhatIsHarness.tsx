import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Footer from '../../../components/Footer';
import { repoUrl } from '../../../env';
import { ROUTE_PATHS } from '../../../paths';
import '../../../components/article.css';
import '../../../components/concept-shell.css';
// After the page styles, so rings.css keeps the cascade position it had inside them.
import Rings from '../../../components/Rings';

/** The parts of an engineering harness, as the Implementation Harness builds them. */
const PARTS = [
  {
    title: 'Root instruction',
    body: 'CLAUDE.md or AGENTS.md: conventions, architecture and hard stops the agent reads at the start of every session.',
  },
  {
    title: 'Lifecycles',
    body: '/design, /dev and /evolve run the work in stages, in order, with one human sign-off at the end of each phase.',
  },
  {
    title: 'Skills and agents',
    body: 'Reusable instructions and specialist agents: an architect, a docs writer, a reviewer, a tracker assistant.',
  },
  {
    title: 'Context and docs',
    body: 'Architecture docs and a context topology say where knowledge lives. Docs change in the same diff as the code.',
  },
  {
    title: 'Operational graph',
    body: 'Every doc is a node and every link an edge, so an agent can query what a change touches.',
  },
  {
    title: 'Review gates',
    body: 'Commits, pushes, deploys and tracker changes wait for a human. Reviews check code against the architecture.',
  },
  {
    title: 'Learning loop',
    body: 'Friction becomes a reflection, then a better skill or convention, so the next session starts smarter.',
  },
];

const EXAMPLES = [
  {
    href: ROUTE_PATHS.dogfood,
    title: 'Dogfooding',
    body: 'This repository builds the harness with the harness.',
  },
  {
    href: ROUTE_PATHS.migration,
    title: 'A framework migration in one day',
    body: 'Vite to Next.js: 31 steps, 58 findings closed, every decision on record.',
  },
  {
    href: ROUTE_PATHS.adoption,
    title: 'An enterprise team adopts it',
    body: '14 repositories, six weeks of workshops, from denial to advocacy.',
  },
  {
    href: ROUTE_PATHS.teamAdoptionPath,
    title: 'Team adoption path',
    body: 'Ten things that changed for a team working this way.',
  },
];

/**
 * What an AI agent harness is: the definition, harness vs agent vs model, the parts of an
 * engineering harness, examples, and where to start. Written for people who search the term.
 */
export default function WhatIsHarness() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container section mc-page as-page">
        <header className="mc-hero">
          <span className="mc-eyebrow">CONCEPT · DEFINITION</span>
          <h1>What is an AI agent harness?</h1>
          <p className="mc-hero-lead">
            A model on its own only turns text into text. A harness is everything around it that
            turns it into useful work. The word is used at two levels: the agent harness gives a
            model tools, and the engineering harness gives the agent a process.
          </p>
        </header>

        <section className="mc-block" aria-labelledby="wh-vs">
          <span className="mc-kicker">
            <b className="mc-kicker-num">01</b> Harness vs agent vs model
          </span>
          <h2 id="wh-vs">Three layers, one inside the other</h2>
          <p className="mc-lead">
            The model reasons. The agent harness, such as Claude Code or Codex, runs the loop: it
            reads files, runs commands and edits code. The engineering harness decides what the
            agent does, in what order, who approves it and what gets written down. So an AI harness
            is not the same as an agent: it is the layer that holds the agent.
          </p>
          <Rings />
          <p className="as-back">
            <Link href={ROUTE_PATHS.agenticStack}>
              Where each tool sits in the agentic stack <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>

        <section className="mc-block" aria-labelledby="wh-parts">
          <span className="mc-kicker">
            <b className="mc-kicker-num">02</b> Architecture
          </span>
          <h2 id="wh-parts">The parts of an engineering harness</h2>
          <p className="mc-lead">
            This is how the Implementation Harness is built. Other harnesses pick a subset.
          </p>
          <ol className="as-rules">
            {PARTS.map((p, i) => (
              <li key={p.title}>
                <span className="as-rule-num">{String(i + 1).padStart(2, '0')}</span>
                <b>{p.title}</b>
                <span>{p.body}</span>
              </li>
            ))}
          </ol>
          <p className="as-back">
            <Link href={ROUTE_PATHS.harness}>
              AI agent harness features in Implementation Harness{' '}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>

        <section className="mc-block" aria-labelledby="wh-examples">
          <span className="mc-kicker">
            <b className="mc-kicker-num">03</b> Examples
          </span>
          <h2 id="wh-examples">AI harness examples from real work</h2>
          <ol className="as-rules">
            {EXAMPLES.map((e, i) => (
              <li key={e.href}>
                <span className="as-rule-num">{String(i + 1).padStart(2, '0')}</span>
                <b>
                  <Link href={e.href}>{e.title}</Link>
                </b>
                <span>{e.body}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mc-block" aria-labelledby="wh-start">
          <span className="mc-kicker">
            <b className="mc-kicker-num">04</b> Open source
          </span>
          <h2 id="wh-start">An open-source agent harness you can install today</h2>
          <p className="mc-lead">
            The Implementation Harness is open source under the MIT license. It installs into Claude
            Code, Codex and GitHub Copilot with one command, and its source is on{' '}
            <a href={repoUrl} target="_blank" rel="noopener noreferrer">
              GitHub
              {/* Tailwind's base makes svg display:block; keep the icon in the sentence. */}
              <ArrowUpRight size={14} aria-hidden="true" className="inline" />
              <span className="as-sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
          <p className="as-back">
            <Link href={ROUTE_PATHS.getStarted}>
              Get started: install the harness <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
