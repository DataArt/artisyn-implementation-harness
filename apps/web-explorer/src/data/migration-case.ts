/**
 * Measured facts of the Vite → Next.js migration (DESIGN-20261121-UU4L), taken from the run's
 * own records, not estimated:
 * - design lifecycle: docs/Stories/design/approved/[DESIGN-20261121-UU4L] …/design/stat.json
 * - dev lifecycle: docs/Stories/design/approved/[DESIGN-20261121-UU4L] …/impl/stat.json and 2-report.md
 * - the merge commit a78baf3 (squash of PR #24)
 * Minutes are rounded to the nearest minute.
 */

/** The whole story in one folder: design/, solution/ and impl/. */
export const STORY_FOLDER =
  'docs/Stories/design/approved/[DESIGN-20261121-UU4L] Web Explorer Next.js Static Export';

/**
 * Tracked time, in rounded minutes, from the `metrics` block of each stat.json:
 * agent = observed work, developer = approval wait (reading, deciding, signing off),
 * other = the rest of the observed wait (CI runs, tooling, blocked steps).
 * The overnight pause during design Research was not tracked and is not counted.
 */
export const TIME = {
  design: { agent: 51, developer: 130, other: 13 },
  development: { agent: 211, developer: 57, other: 46 },
} as const;

/** AI usage cost in US dollars for each lifecycle's sessions, as reported by the developer. */
export const COST = {
  design: [45, 41],
  development: [221],
} as const;

/** First tracked minute to last, on the calendar, in minutes from the design start. */
export const CALENDAR = {
  /** 2026-11-21T22:24Z → 2026-11-22T16:39Z */
  span: 1094,
  /** Design: tracking start → completion; Research ran across the night. */
  design: { start: 0, end: 766, pause: { start: 30, end: 624 } },
  /** Development: tracking start → completion. */
  development: { start: 769, end: 1094 },
} as const;

export type Fact = { value: string; label: string; detail: string };

/** The smaller facts under the headline numbers. */
export const FACTS: Fact[] = [
  {
    value: '31',
    label: 'delivery steps',
    detail: '27 planned, 4 added mid-flight',
  },
  {
    value: '188',
    label: 'files changed',
    detail: '+22,068 / −1,989 lines',
  },
  {
    value: '48',
    label: 'decisions on record',
    detail: '23 architecture, 25 developer',
  },
  {
    value: '151',
    label: 'tests written',
    detail: '211 checks recorded, 5 failed and fixed',
  },
  {
    value: '4',
    label: 'containers touched',
    detail: 'plus 2 CI workflows',
  },
];

/** Where each of the 58 findings was first caught. */
export const FINDINGS_BY_STAGE = [
  { label: 'Plan audit', value: 29 },
  { label: 'Implementation review', value: 8 },
  { label: 'Test-stage review', value: 18 },
  { label: 'Documentation audit', value: 3 },
];

/** How the 58 findings were closed. */
export const FINDINGS_BY_RESOLUTION = [
  { label: 'Fixed', value: 43 },
  { label: 'Docs updated', value: 10 },
  { label: 'Accepted by the developer', value: 4 },
  { label: 'Tracked as debt', value: 1 },
];

/** Deviations from the approved design, each with a recorded decision. */
export const DEVIATIONS = [
  {
    label: 'Extensions',
    value: 6,
    note: 'scope the developer added: agent tools, the agents page, llms.txt',
  },
  {
    label: 'Contradictions',
    value: 5,
    note: 'built differently from a settled decision, each accepted',
  },
  { label: 'Omissions', value: 2, note: 'requirements not met, fixed or ruled out' },
];

export type Comparison = {
  metric: string;
  before: string;
  after: string;
  /** The change, as shown on the card. */
  delta: string;
  /** `better` when the change helps users, `cost` when it is a price paid. */
  tone: 'better' | 'same' | 'cost';
  /** Numbers for the paired bars; omitted when the values are not on one scale. */
  bars?: [number, number];
  note?: string;
};

/** Lighthouse 13.4.1, mobile, simulated throttling, same local setup before and after. */
export const BEFORE_AFTER: Comparison[] = [
  {
    metric: 'Performance score',
    before: '58',
    after: '97',
    delta: '+39 pts',
    tone: 'better',
    bars: [58, 97],
  },
  {
    metric: 'Total blocking time',
    before: '4,290 ms',
    after: '50 ms',
    delta: '−99%',
    tone: 'better',
    bars: [4290, 50],
  },
  {
    metric: 'First contentful paint',
    before: '2.6 s',
    after: '0.9 s',
    delta: '−65%',
    tone: 'better',
    bars: [2.6, 0.9],
  },
  {
    metric: 'Largest contentful paint',
    before: '2.8 s',
    after: '2.7 s',
    delta: '−4%',
    tone: 'same',
    bars: [2.8, 2.7],
  },
  {
    metric: 'Pages a crawler can index',
    before: '1',
    after: '16',
    delta: '16×',
    tone: 'better',
    bars: [1, 16],
    note: 'hash routes before, real URLs after',
  },
  {
    metric: 'SEO score',
    before: '100 on 1 page',
    after: '100 on all 16',
    delta: '16 pages',
    tone: 'better',
  },
  {
    metric: 'Tools for browser agents',
    before: 'none',
    after: '5 WebMCP tools',
    delta: '+5',
    tone: 'better',
    bars: [0, 5],
  },
  {
    metric: 'JS and CSS on the landing page',
    before: '147 KB',
    after: '244 KB',
    delta: '+66%',
    tone: 'cost',
    bars: [147, 244],
    note: 'gzip; accepted, with no measured cost to users',
  },
];

export const CONSISTENT = [
  {
    title: 'Code',
    body: '17 routes at merge, pre-rendered at real URLs, each with its own metadata and a hashed Content Security Policy that the build checks page by page.',
  },
  {
    title: 'Tests',
    body: '43 unit cases, 105 browser cases and a Lighthouse gate on every route, wired into CI so a regression fails the pull request.',
  },
  {
    title: 'Docs',
    body: 'Architecture, component and runbook docs rewritten in the same change, checked by an architecture audit and three consistency rounds.',
  },
  {
    title: 'Decisions',
    body: 'Every deviation, accepted risk and piece of debt is written down with who decided it and why, so the next change starts from facts.',
  },
];

export type Gain = {
  area: string;
  metric: string;
  before: string;
  after: string;
  value: string;
};

/** What the migration made the site capable of, at merge. "Before" is main at a1f1997. */
export const GAINS: Gain[] = [
  {
    area: 'Static pages',
    metric: '17 pages',
    before: 'one HTML shell, hash routes',
    after: 'every route pre-rendered at a real URL',
    value:
      'Content is in the HTML on arrival: first paint 2.6 → 0.9 s, nothing for a crawler to run.',
  },
  {
    area: 'Search engines',
    metric: 'SEO 100 × 16',
    before: 'one description, four Open Graph tags',
    after: 'per-page title, canonical, Open Graph, keywords, JSON-LD and a sitemap',
    value: 'Each page can be found, previewed and understood on its own.',
  },
  {
    area: 'AI agents',
    metric: '5 tools',
    before: 'nothing an agent could call',
    after: 'WebMCP tools over 2 indexes, plus llms.txt',
    value: 'A browser agent can search 119 pages, read them and open a workflow without scraping.',
  },
  {
    area: 'Security',
    metric: '1 policy per page',
    before: 'one shared policy allowing Google Fonts and data: images',
    after: 'a hashed policy per page, no third-party hosts, fonts self-hosted',
    value: 'The build rebuilds every policy and fails on any drift or unhashed script.',
  },
  {
    area: 'Tests',
    metric: '148 cases',
    before: 'no test or e2e target',
    after: '105 browser cases and 43 unit cases',
    value:
      'CSP, hydration, old links, navigation, agent tools and accessibility are checked in a real browser.',
  },
  {
    area: 'CI/CD',
    metric: 'every PR',
    before: 'lint, typecheck, test and build',
    after: 'plus browser tests and Lighthouse on every affected pull request',
    value: 'A broken page, policy or agent tool fails the pull request before it can merge.',
  },
  {
    area: 'Lighthouse',
    metric: 'every route',
    before: 'not measured; the baseline run scored the landing page 58',
    after: 'an Nx target that gates SEO and agent readiness; landing page 97',
    value: 'Search and agent readiness cannot quietly regress.',
  },
  {
    area: 'Accessibility',
    metric: 'WCAG 2.2 AA',
    before: 'no automated check',
    after: 'an axe check on every page that fails on any serious or critical violation',
    value:
      'Every page passes the automated axe check; any new serious or critical violation fails the build.',
  },
];

export type LifecycleStage = {
  name: string;
  /** Tracked minutes, rounded; 0 means under half a minute. */
  work: number;
  wait: number;
  produced: string[];
  decidedBy: string;
};

export type Lifecycle = {
  id: keyof typeof TIME;
  name: string;
  command: string;
  summary: string;
  stages: LifecycleStage[];
};

/** Per-stage facts from the design and impl stat.json, design/Report.md and impl/2-report.md. */
export const LIFECYCLES: Lifecycle[] = [
  {
    id: 'design',
    name: 'Solution Design',
    command: '/design',
    summary: '2 decisions researched, 23 architecture decisions, HLD updated before any code',
    stages: [
      {
        name: 'Context & ceremony',
        work: 0,
        wait: 13,
        produced: ['The developer intent captured', 'A design branch and story folder'],
        decidedBy: 'Developer sign-off',
      },
      {
        name: 'Frame',
        work: 3,
        wait: 14,
        produced: [
          '11 evaluation criteria',
          '6 known and 4 proposed requirements',
          '2 decisions to make: rendering and routing, and security headers',
        ],
        decidedBy: 'Developer sign-off on the decisions and the frame',
      },
      {
        name: 'Research',
        work: 0,
        wait: 24,
        produced: [
          '4 options per decision from @architect',
          'Routing: catch-all with React Router, App Router shell, App Router Server Components, Pages Router',
          'Security: four ways to deliver a Content Security Policy on GitHub Pages',
        ],
        decidedBy: 'Developer sign-off',
      },
      {
        name: 'Evaluate',
        work: 6,
        wait: 17,
        produced: [
          'Every option scored against the 11 criteria',
          'Chosen: App Router with Server Components, and a hashed policy per page',
          'A spike on Next.js 16.4.6 to measure the inline scripts',
        ],
        decidedBy: 'Developer sign-off, which revised the routing pick',
      },
      {
        name: 'Solution',
        work: 27,
        wait: 7,
        produced: [
          'Architecture with 23 decisions, 2 design specs, the stack and the effort plan',
          'Architect review in 2 rounds: 8 material and 22 mechanical points, all resolved',
          'Well-Architected review across 6 pillars: 1 priority item, resolved',
        ],
        decidedBy: 'Developer sign-off and approval',
      },
      {
        name: 'Review gate',
        work: 0,
        wait: 0,
        produced: ['Self-approved; the merge-request review was waived by the developer'],
        decidedBy: 'Developer',
      },
      {
        name: 'Publish',
        work: 13,
        wait: 68,
        produced: [
          'HLD updated: Web Explorer, Web Portal, Web Docs, System Overview, System Sizing',
          'NFR-16 to NFR-19 added, NFR-7 extended, accessibility requirements updated',
          'Architect review of the published docs',
        ],
        decidedBy: 'Developer sign-off',
      },
      {
        name: 'Completion',
        work: 2,
        wait: 1,
        produced: ['The design archived as approved, ready for delivery'],
        decidedBy: 'Developer sign-off',
      },
    ],
  },
  {
    id: 'development',
    name: 'Development',
    command: '/dev',
    summary: '31 steps, 27 acceptance criteria met, docs and tests in the same pull request',
    stages: [
      {
        name: 'Context & ceremony',
        work: 1,
        wait: 14,
        produced: ['Intent: all 8 design units, on the design branch', 'Metrics tracking started'],
        decidedBy: 'Developer sign-off',
      },
      {
        name: 'Plan',
        work: 32,
        wait: 11,
        produced: [
          '27 steps, tests first, each with its own checks',
          '27 acceptance criteria',
          'Plan audit: 29 findings fixed before any code changed',
        ],
        decidedBy: 'Developer plan sign-off',
      },
      {
        name: 'Implement',
        work: 103,
        wait: 39,
        produced: [
          '31 steps: 27 planned and 4 added by the developer mid-flight',
          'Routing, metadata, hashed policies, agent tools and gates',
          'Implementation review: 8 findings; WebMCP tools checked live in Chrome',
        ],
        decidedBy: 'Developer decisions on the CSP sources, bundle size, panel heights and CI',
      },
      {
        name: 'Test',
        work: 35,
        wait: 35,
        produced: [
          '27 of 27 acceptance criteria proven',
          'Component review and architecture audit: 18 findings',
          'CI on the pull request: Linux sandbox, origin trial and harness version fixed',
        ],
        decidedBy: 'Developer decisions on the version gate and the WCAG ratchet',
      },
      {
        name: 'Document',
        work: 37,
        wait: 5,
        produced: [
          '25 docs updated across HLD, LLD, guides and READMEs',
          'HLD deviation audit: every deviation decided',
          '3 consistency rounds, the last one clean',
        ],
        decidedBy: 'Developer sign-off; one accepted deviation',
      },
      {
        name: 'Completion',
        work: 1,
        wait: 0,
        produced: ['Story closed, metrics finalised, PR text written'],
        decidedBy: 'Developer sign-off',
      },
    ],
  },
];

export type FunnelStep = {
  value: number;
  label: string;
  note: string;
  /** How the value divides, when it does: settled by evidence vs by the developer. */
  split?: { evidence: number; developer: number };
};

/** What the design session weighed before it settled, from design/Report.md and solution/Architecture.md. */
export const DESIGN_FUNNEL: FunnelStep[] = [
  { value: 2, label: 'decisions framed', note: 'rendering and routing; security headers' },
  { value: 8, label: 'options researched', note: '4 per decision, by @architect' },
  { value: 11, label: 'criteria', note: 'every option scored against each' },
  {
    value: 18,
    label: 'open questions triaged',
    note: '14 settled by evidence, 4 by the developer',
    split: { evidence: 14, developer: 4 },
  },
  { value: 23, label: 'architecture decisions', note: 'recorded in the decision register' },
];

/** Reviews that checked the design before any code was written. */
export const DESIGN_REVIEWS = [
  {
    value: '1',
    label: 'developer pick revised',
    note: 'routing moved to Server Components at Evaluate',
  },
  {
    value: '30',
    label: 'architect review points',
    note: '8 material and 22 mechanical, in 2 rounds',
  },
  { value: '6', label: 'Well-Architected pillars', note: '1 priority item, resolved' },
];

export const ARTICLE = {
  title: 'Effective harnesses for long-running agents',
  source: 'Anthropic Engineering',
  date: 'Nov 26, 2025',
  url: 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents',
};

export type Practice = { practice: string; harness: string; evidence: string };

/** The article's practices, how the harness applies each, and what this run shows. */
export const PRACTICES: Practice[] = [
  {
    practice: 'Set up before the first change',
    harness: 'Context and ceremony open a branch, a story folder and metrics tracking.',
    evidence: 'Both lifecycles started this way; tracking ran from the first minute.',
  },
  {
    practice: 'A full feature list the agent cannot shrink',
    harness:
      'The plan fixes every step and acceptance criterion; only the developer can add to it.',
    evidence: '27 criteria, 27 proven; 4 steps added by the developer, none dropped.',
  },
  {
    practice: 'One feature at a time',
    harness: 'Implement runs the plan step by step, each step with its own checks.',
    evidence: '31 steps; the 5 checks that failed were fixed and rerun.',
  },
  {
    practice: 'Progress notes and git',
    harness:
      'The report, stat.json and branch hold the state, so a session resumes from the record.',
    evidence: 'Design paused overnight and resumed the next morning where it stopped.',
  },
  {
    practice: 'Test like a user',
    harness: 'Browser tests and live checks in Chrome, not only unit tests.',
    evidence: '105 browser cases; the WebMCP tools checked live in Chrome.',
  },
  {
    practice: 'Leave a state fit to merge',
    harness: 'Document and Completion align docs and close every finding before the pull request.',
    evidence: '25 docs updated, 0 findings open, one pull request.',
  },
];

/** Public standards the run was measured against. */
export const STANDARDS = [
  { name: 'AWS Well-Architected', use: 'design review, 6 pillars' },
  { name: 'WCAG 2.2 AA', use: 'axe check on every page' },
  { name: 'Content Security Policy', use: 'hashed policy per page' },
  { name: 'Lighthouse', use: 'SEO and agent-readiness gate' },
  { name: 'Conventional Commits', use: 'commit and branch names' },
  { name: 'Decision records', use: '23 decisions, each with its reason' },
];
