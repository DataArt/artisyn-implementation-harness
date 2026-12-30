import Link from 'next/link';
import { ArrowRight, FileDiff, GitBranch, Network, PackageCheck } from 'lucide-react';
import Footer from '../../../../components/Footer';
import { ROUTE_PATHS } from '../../../../paths';
import './dogfood.css';

/**
 * "Eating our own dog food": this repo is the canonical source of the harness
 * and also its first consumer. The figures in `example` are the real numbers
 * from the 4.2.0 release (OKF-compatible knowledge base) applied to this repo.
 */

const loop = [
  {
    icon: <GitBranch size={20} />,
    title: 'Canonical',
    command: 'skills/implementation-harness/canonical/',
    text: 'Changes land in the canonical package first, the same files every project installs from.',
  },
  {
    icon: <PackageCheck size={20} />,
    title: 'Patch prepare',
    command: '/implementation-harness patch prepare',
    text: 'Direct canonical edits become a portable bundle: unified diffs against recorded bases, each one verified by hash.',
  },
  {
    icon: <FileDiff size={20} />,
    title: 'Patch apply',
    command: '/implementation-harness patch apply',
    text: "The bundle is rendered with this repo's own values and merged three ways. Local customizations are kept and recorded, never overwritten.",
  },
  {
    icon: <Network size={20} />,
    title: 'Reindex graph',
    command: '/implementation-harness reindex-graph',
    text: 'The operational graph is rebuilt. When the docs format changed, migrate runs after a dry run the developer confirms.',
  },
];

const example = [
  { value: '50', label: 'canonical files in the 4.2.0 bundle, every diff verified' },
  { value: '26', label: 'outputs applied here; 4 docs kept local wording' },
  { value: '220', label: 'docs migrated to the OKF 0.2 frontmatter' },
  { value: '205 → 205', label: 'docs in the graph before and after' },
  { value: '217 → 217', label: 'authored edges kept; none merged or orphaned' },
  { value: '0', label: 'files changed when migrate ran a second time' },
];

/** The 4.x releases, from skills/implementation-harness/CHANGELOG.md. */
const releases = [
  {
    version: '4.5.0',
    date: '2026-12-03',
    text: 'Authored graph edges move to docs/.og/edges.tsv, which Git merges as text.',
    here: 'This repo migrated its edges first',
  },
  {
    version: '4.4.0',
    date: '2026-12-02',
    text: 'The phase sign-off becomes the single stop, and worker briefs carry a search scope.',
  },
  {
    version: '4.3.0',
    date: '2026-12-01',
    text: 'Plain English guidance and a lint for generated docs.',
    here: 'Runs on every docs commit here',
  },
  {
    version: '4.2.0',
    date: '2026-11-18',
    text: 'The OKF-compatible knowledge base, with migrate and check commands.',
    here: 'The worked example above',
  },
  { version: '4.1.0', date: '2026-11-17', text: 'Releases are tagged v<version>.' },
  {
    version: '4.0.2',
    date: '2026-11-17',
    text: 'The marketplace plugin ships only the skill.',
  },
  { version: '4.0.1', date: '2026-11-16', text: 'A test publish through the release pipeline.' },
  {
    version: '4.0.0',
    date: '2026-11-16',
    text: 'Renamed to implementation-harness, with an install CLI and five release channels.',
  },
];

const numbers = [
  { value: '25', label: 'harness releases since 1.0.0' },
  { value: '21', label: 'story folders kept in docs/Stories' },
  { value: '250', label: 'docs in the operational graph' },
  { value: '7', label: 'lifecycle and review skills' },
  { value: '7', label: 'project agents' },
  { value: '200+', label: 'commits since August 2026' },
];

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

export default function Dogfood() {
  return (
    <>
      <main id="main" tabIndex={-1} className="container df-page">
        <section className="df-intro">
          <p className="eyebrow">DOGFOOD</p>
          <h1>We run the harness on the harness.</h1>
          <p className="df-lead">
            "Eating your own dog food" means using your own product the way your users do. This repo
            is the canonical source of the Implementation Harness and also its first consumer. Every
            release reaches this repo through the same patch flow that updates any other project, so
            problems show up here before they show up anywhere else.
          </p>
        </section>

        <section className="df-loop" aria-labelledby="df-loop-title">
          <h2 id="df-loop-title" className="df-sr-only">
            The delivery loop
          </h2>
          {loop.map((step, i) => (
            <div className="df-loop-item" key={step.title}>
              <article className="df-step">
                <div className="df-step-icon">{step.icon}</div>
                <span className="df-step-num">{i + 1}</span>
                <h3>{step.title}</h3>
                <code>{step.command}</code>
                <p>{step.text}</p>
              </article>
              {i < loop.length - 1 && <ArrowRight className="df-arrow" size={20} aria-hidden />}
            </div>
          ))}
        </section>

        <section className="df-example" aria-label="Worked example">
          <div className="df-example-head">
            <p className="eyebrow">WORKED EXAMPLE</p>
            <h2>4.2.0: the OKF-compatible knowledge base</h2>
            <p>
              The release changed the docs format itself, so this repo's own docs were the first to
              migrate. The graph had to come through unchanged.
            </p>
          </div>
          <div className="df-stats">
            {example.map((s) => (
              <div className="df-stat" key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
          <p className="df-note">
            Running it here first also caught bugs in the new migrate command, such as code-block
            comments turning into empty headings, before any other project met them. They are fixed
            in 4.2.0 itself.
          </p>
        </section>

        <Link className="df-graph-link" href={ROUTE_PATHS.operationalGraph}>
          <Network size={20} aria-hidden="true" />
          <span>
            <strong>See the graph that came through</strong>
            <span>
              Explore this repo&apos;s operational graph and replay the CLI agents use to read it.
            </span>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>

        <section className="df-releases" aria-labelledby="df-releases-title">
          <p className="eyebrow">RELEASE LOG</p>
          <h2 id="df-releases-title">Every 4.x release ran here first</h2>
          <p className="df-section-lead">
            Since 4.0.0 each release is built from this repo&apos;s own commits and lands back in it
            through the patch flow above. From the package changelog:
          </p>
          <ol className="df-timeline">
            {releases.map((r) => (
              <li key={r.version} className={r.here ? 'is-here' : undefined}>
                <span className="df-release-version">{r.version}</span>
                <time dateTime={r.date}>{formatDate(r.date)}</time>
                <p>{r.text}</p>
                {r.here && <span className="df-release-tag">{r.here}</span>}
              </li>
            ))}
          </ol>
        </section>

        <section className="df-numbers" aria-labelledby="df-numbers-title">
          <p className="eyebrow">BY THE NUMBERS</p>
          <h2 id="df-numbers-title">What the harness keeps in this repo</h2>
          <div className="df-stats">
            {numbers.map((s) => (
              <div className="df-stat" key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
          <p className="df-note">Counted on 4 December 2026.</p>
        </section>
      </main>
      <Footer />
    </>
  );
}
