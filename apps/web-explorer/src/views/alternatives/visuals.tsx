import type { ComponentType } from 'react';
import Link from 'next/link';
import { ROUTE_PATHS } from '../../paths';
import { asset } from '../../site';
import { LIFECYCLES } from '../cookbook/case/migration/data';
import { minutes, pct } from '../cookbook/case/migration/parts';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Boxes,
  Check,
  Compass,
  FileText,
  GitPullRequest,
  GraduationCap,
  Layers,
  ListChecks,
  RefreshCw,
  Server,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  AGENTS,
  CHANNELS,
  CHECKS,
  DOC_CHECKS,
  DOC_FLOW,
  EVAL_FLOW,
  GATE_LABELS,
  LOOP,
  ON_DEMAND,
  PIPELINES,
  SCOPES,
  STAT_FIELDS,
  TOPOLOGIES,
  VERSIONS,
  type Gate,
  type Pipeline,
  PROVIDERS,
  TRACKERS,
} from './data';

const GATE_ICONS: Record<Gate, LucideIcon> = {
  'sign-off': Check,
  approval: GitPullRequest,
  verdict: ShieldCheck,
};

/** One lifecycle: its stage chain as the accordion row, its gates and rules when opened. */
function PipelineRow({ p }: { p: Pipeline }) {
  const kinds = [...new Set(p.stages.flatMap((s) => (s.gate ? [s.gate] : [])))];
  return (
    <details className="al-pipe">
      <summary>
        <span className="al-pipe-head">
          <code className="mono">{p.command}</code>
          <span>{p.name}</span>
        </span>
        <span className="al-pipe-stages">
          {p.stages.map((s) => (
            <span key={s.name}>{s.name}</span>
          ))}
        </span>
        <ChevronDown size={16} aria-hidden="true" className="al-pipe-toggle" />
      </summary>
      <div className="al-pipe-gates">
        <ol className="al-gates" aria-label={`${p.name} gates`}>
          {p.stages.map((s, i) => {
            const Icon = s.gate ? GATE_ICONS[s.gate] : null;
            const last = i === p.stages.length - 1;
            return (
              <li key={s.name}>
                <span className="al-gate-stage">{s.name}</span>
                {Icon && s.gate && (
                  <span className={`al-gate is-${s.gate}`} title={GATE_LABELS[s.gate]}>
                    <Icon size={13} aria-hidden="true" />
                    <span className="mc-sr-only">then {GATE_LABELS[s.gate]}</span>
                  </span>
                )}
                {/* A stage with no gate still hands on to the next one. */}
                {!s.gate && !last && <span className="al-gate is-none" aria-hidden="true" />}
              </li>
            );
          })}
        </ol>
        <div className="al-pipe-foot">
          <p className="al-gate-legend">
            {kinds.map((k) => {
              const Icon = GATE_ICONS[k];
              return (
                <span key={k}>
                  <span className={`al-gate is-legend is-${k}`} aria-hidden="true">
                    <Icon size={13} />
                  </span>
                  {GATE_LABELS[k]}
                </span>
              );
            })}
          </p>
          <p className="al-chips">
            {p.rules.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </p>
        </div>
      </div>
    </details>
  );
}

/**
 * The three lifecycles as stage chains that open to show their gates, then the single-pass
 * checks beside them.
 */
export function LifecyclesVisual() {
  return (
    <div className="al-v-life">
      {PIPELINES.map((p) => (
        <PipelineRow key={p.command} p={p} />
      ))}
      <ul className="al-checks">
        {CHECKS.map((c) => (
          <li key={c.command}>
            <code className="mono">{c.command}</code>
            <span>{c.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The level the architecture is kept at: most spec-driven tools work feature by feature; the
 * harness holds the whole project, or a product across projects, and versions it.
 */
export function ArchitectureVisual() {
  return (
    <div className="al-v-scope">
      <ul className="al-scopes">
        {SCOPES.map((sc) => (
          <li key={sc.level} className={`is-${sc.kind}`}>
            <span className="al-scope-head">
              <strong>{sc.level}</strong>
              <span>{sc.who}</span>
            </span>
            <span className="al-scope-bar">
              <span className="al-scope-blocks">
                {sc.blocks.map((b, i) => (
                  <span key={i}>{b}</span>
                ))}
              </span>
              {'under' in sc && (
                <span className="al-scope-under">
                  {sc.under.map((u) => (
                    <span key={u}>{u}</span>
                  ))}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <ol className="al-versions" aria-label="Target architecture versions">
        {VERSIONS.map((v) => (
          <li key={v.name} className={`is-${v.status.toLowerCase()}`}>
            <strong>{v.name}</strong>
            <span className="al-version-status">{v.status}</span>
            <span>{v.note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Docs move from the ticket's story folder into the permanent docs, checked on the way. */
export function DocsVisual() {
  return (
    <div className="al-v-flow">
      <ol className="al-flow">
        {DOC_FLOW.map((d) => (
          <li key={d.name}>
            <strong>{d.name}</strong>
            <span>{d.note}</span>
          </li>
        ))}
      </ol>
      <p className="al-chips">
        {DOC_CHECKS.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </p>
      <Link href={ROUTE_PATHS.knowledgeFlow} className="al-more-link">
        See the Knowledge Flow <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

/** A skill change runs through a real agent and graders before it ships. */
export function EvalsVisual() {
  return (
    <div className="al-v-flow">
      <ol className="al-flow">
        {EVAL_FLOW.map((d) => (
          <li key={d.name}>
            <strong>{d.name}</strong>
            <span>{d.note}</span>
          </li>
        ))}
      </ol>
      <p className="al-chips">
        <span>
          <code className="mono">/evolve</code> validate tries a change on real tasks first
        </span>
      </p>
    </div>
  );
}

const devStages = LIFECYCLES.find((l) => l.id === 'development')!.stages;
const longestStage = Math.max(...devStages.map((st) => st.work + st.wait));

/** The migration run's /dev stages from its stat.json: agent work in blue, waiting in orange. */
export function MetricsVisual() {
  return (
    <div className="al-v-metrics">
      <p className="al-ondemand-label">
        <code className="mono">impl/stat.json</code> of a real run, per stage
      </p>
      <ul className="al-run-rows">
        {devStages.map((st) => (
          <li key={st.name}>
            <span className="al-run-name">{st.name}</span>
            <span className="al-run-bar" aria-hidden="true">
              <span className="is-ai" style={{ width: pct(st.work, longestStage) }} />
              <span className="is-engineer" style={{ width: pct(st.wait, longestStage) }} />
            </span>
            <span className="al-run-value">
              {minutes(st.work)} · {minutes(st.wait)}
              <span className="mc-sr-only"> agent work, waiting</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="al-owner-legend" aria-hidden="true">
        <span className="is-ai">Agent work</span>
        <span className="is-engineer">Waiting on a person or CI</span>
      </p>
      <p className="al-chips">
        {STAT_FIELDS.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </p>
      <Link href={ROUTE_PATHS.migration} className="al-more-link">
        See the whole run <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

/** One /dev run at the Plan stage: only that stage's reference is in context. */
export function OnDemandVisual() {
  return (
    <div className="al-v-ondemand">
      <p className="al-ondemand-label">
        <code className="mono">/dev</code> at the Plan stage loads
      </p>
      <ul className="al-ondemand">
        {ON_DEMAND.stages.map((st) => (
          <li key={st} className={st === ON_DEMAND.loaded ? 'is-loaded' : undefined}>
            {st}
            <span className="mc-sr-only">
              {st === ON_DEMAND.loaded ? ': loaded' : ': not loaded'}
            </span>
          </li>
        ))}
      </ul>
      <p className="al-chips">
        {ON_DEMAND.briefs.map((b) => (
          <span key={b}>{b}</span>
        ))}
      </p>
    </div>
  );
}

const AGENT_ICONS: Record<string, LucideIcon> = {
  Architect: Compass,
  'Docs writer': FileText,
  'Product architect': Layers,
  'Tracker agent': ListChecks,
  'Infra agent': Server,
  'Onboarding guide': GraduationCap,
  'Layer agents': Boxes,
};

/** The agents around the project they serve. */
export function AgentsVisual() {
  return (
    <div className="al-v-agents">
      <ul className="al-agents">
        {AGENTS.map((a) => {
          const Icon = AGENT_ICONS[a.name] ?? Boxes;
          return (
            <li key={a.name} className={a.note ? 'is-adaptive' : undefined}>
              <Icon size={18} aria-hidden="true" />
              <span>{a.name}</span>
              {a.note && <span className="al-agent-note">{a.note}</span>}
              {a.instances && (
                <span className="al-agent-instances">
                  {a.instances.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <span className="al-agents-core">Your project</span>
    </div>
  );
}

/** The learning loop as four steps around a cycle. */
export function LearningVisual() {
  return (
    <div className="al-v-loop">
      <ol className="al-loop">
        {LOOP.map((step, i) => (
          <li key={step} className={`is-${i + 1}`}>
            <span className="al-loop-num">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <span className="al-loop-core" aria-hidden="true">
        <RefreshCw size={26} />
      </span>
    </div>
  );
}

/** A small doc graph: the agent's query lights one path through the index. */
export function GraphVisual() {
  const nodes = [
    [40, 70],
    [120, 30],
    [130, 110],
    [210, 64],
    [290, 28],
    [300, 112],
    [370, 70],
  ];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [3, 4],
    [3, 5],
    [4, 6],
    [5, 6],
    [1, 4],
  ];
  const lit = new Set(['0-2', '2-3', '3-5']);
  return (
    <figure className="al-v-context">
      <svg viewBox="0 0 410 140" aria-hidden="true" focusable="false">
        {edges.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={nodes[a][0]}
            y1={nodes[a][1]}
            x2={nodes[b][0]}
            y2={nodes[b][1]}
            className={lit.has(`${a}-${b}`) ? 'is-lit' : undefined}
          />
        ))}
        {nodes.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === 0 ? 11 : 8}
            className={i === 0 ? 'is-agent' : [2, 3, 5].includes(i) ? 'is-lit' : undefined}
          />
        ))}
      </svg>
      <figcaption>
        <BookOpen size={14} aria-hidden="true" /> The agent queries the operational graph, an index
        of docs and their links, and reads only what the task needs.
      </figcaption>
    </figure>
  );
}

/** Each provider's own mark, from Simple Icons (CC0), in public/images/providers/. */
const PROVIDER_LOGOS: Record<string, string> = {
  'Claude Code': '/images/providers/claude.svg',
  Codex: '/images/providers/openai.svg',
  'GitHub Copilot': '/images/providers/githubcopilot.svg',
};

/** Providers, then launch and update, then where it installs from and which tracker it uses. */
export function InstallVisual() {
  return (
    <div className="al-v-install">
      <p className="al-chips al-topologies">
        {TOPOLOGIES.map((t) => (
          <span key={t}>{t}</span>
        ))}
        <Link href={ROUTE_PATHS.contextTopology} className="al-more-link">
          Context Topology <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </p>
      <ul className="al-providers">
        {PROVIDERS.map((p) => (
          <li key={p}>
            <img src={asset(PROVIDER_LOGOS[p])} alt="" width="26" height="26" />
            {p}
          </li>
        ))}
      </ul>
      <ol className="al-install-flow">
        <li>
          <code className="mono">launch</code>
          <span>adapts to the project</span>
        </li>
        <li>
          <code className="mono">patch apply</code>
          <span>updates, keeps your changes</span>
        </li>
      </ol>
      <dl className="al-install-meta">
        <div>
          <dt>Install from</dt>
          <dd className="al-chips">
            {CHANNELS.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </dd>
        </div>
        <div>
          <dt>Tracker</dt>
          <dd className="al-chips">
            {TRACKERS.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export const VISUALS: Record<string, ComponentType> = {
  architecture: ArchitectureVisual,
  docs: DocsVisual,
  learning: LearningVisual,
  graph: GraphVisual,
  evals: EvalsVisual,
  metrics: MetricsVisual,
  context: OnDemandVisual,
  install: InstallVisual,
  lifecycles: LifecyclesVisual,
  agents: AgentsVisual,
};
