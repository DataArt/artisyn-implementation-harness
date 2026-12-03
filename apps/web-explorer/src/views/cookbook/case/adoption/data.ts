/**
 * Facts of an enterprise team's harness adoption. Numbers are the client's published results
 * and the team's own telemetry; the client stays unnamed on this site. The adoption curve and
 * its timing come from the people who ran the workshops.
 */

/** DataArt's published case study, the source of the numbers. */
export const SOURCE = {
  label: 'Read the original case study',
  publisher: 'DataArt',
  url: 'https://www.dataart.com/clients/case-studies/iwg-ai-first-delivery',
};

export type Score = { label: string; value: string; detail: string };

export const SCORES: Score[] = [
  {
    label: 'Running cost',
    value: 'Up to 40%',
    detail: 'lower than before the program',
  },
  {
    label: 'Lead time, idea to code-complete',
    value: '~30%',
    detail: 'shorter on average; single tickets 20–40% faster',
  },
  {
    label: 'AI-assisted commits',
    value: '49% → 83%',
    detail: 'first quarter, then the current peak',
  },
  {
    label: 'Sessions reviewed',
    value: '900+',
    detail: '58 high-impact recommendations so far',
  },
];

export type Fact = { value: string; label: string; detail: string };

export const FACTS: Fact[] = [
  { value: '~6', label: 'weeks of workshops', detail: 'from denial to advocacy' },
  { value: '14', label: 'repositories', detail: 'each with its own harness' },
  { value: '400+', label: 'documentation files', detail: 'kept up to date automatically' },
  { value: '12+', label: 'brand websites', detail: 'served by one estate' },
  { value: '783', label: 'automated tests', detail: 'passed on the framework upgrade' },
];

export type Stage = {
  id: 'denial' | 'resistance' | 'acceptance' | 'advocacy';
  name: string;
  when: string;
  /** The room's mood, summarised by the people who ran the workshops. */
  mood: string;
  happened: string;
  moved: string;
};

/** The adoption curve the team went through, in order. */
export const STAGES: Stage[] = [
  {
    id: 'denial',
    name: 'Denial',
    when: 'Weeks 1–2',
    mood: 'The estate is too old and too tangled for AI to help.',
    happened: 'Early sessions often took longer than writing the code by hand.',
    moved:
      'Repositories made AI-ready: project docs, reusable skills, tool integrations and an AI-collated estate map.',
  },
  {
    id: 'resistance',
    name: 'Resistance',
    when: 'Weeks 2–3',
    mood: 'This slows us down. Why write the docs first?',
    happened:
      'The hardest workshops. Habits from separate front-end, back-end, QE and analysis teams pushed back.',
    moved:
      'Anonymised session reviews, each marked clean, partial or blocked. Trends shared in workshops, never individual call-outs.',
  },
  {
    id: 'acceptance',
    name: 'Acceptance',
    when: 'Weeks 4–5',
    mood: 'It works when the context is right.',
    happened: 'Workshops went weekly. Pods started sharing results with each other.',
    moved: 'Telemetry showed the AI-assisted share of commits rising week by week.',
  },
  {
    id: 'advocacy',
    name: 'Advocacy',
    when: 'Week 6 on',
    mood: 'This is how we build now.',
    happened: 'Every pod delivers through the documentation-first harness.',
    moved: 'Live results: a new checkout and a framework upgrade shipped this way.',
  },
];

/** What the weekly workshops still do after the curve. */
export const LOOP = [
  {
    title: 'Stay in touch',
    body: 'Every pod meets weekly and shares what worked and what did not.',
  },
  {
    title: 'Capture feedback',
    body: 'Session reviews and pod feedback show where the harness gets in the way.',
  },
  {
    title: 'Improve',
    body: 'Skills, agents and doc templates change to fix it, in every repository.',
  },
  { title: 'Measure', body: 'Telemetry checks the change helped, week by week.' },
];

export type Phase = { name: string; summary: string; points: string[] };

/** The program's three phases. */
export const PHASES: Phase[] = [
  {
    name: 'AI-assisted engineering',
    summary: 'Make the estate ready for AI and make the work visible.',
    points: [
      'Docs, skills and tool integrations in every repository',
      'Telemetry and session-review tools',
      'An AI-collated estate map: systems, components, data flows, dependencies',
      'Workshops every two weeks, then weekly',
    ],
  },
  {
    name: 'Team model redesign',
    summary: 'Replace handoffs with pods that own a feature end to end.',
    points: [
      'Cross-functional pods: technical, coordination and business roles',
      'Business stakeholders in every pod',
      'The same core team, with minimal new hires',
      'Most of the running-cost savings come from here',
    ],
  },
  {
    name: 'The full lifecycle',
    summary: 'Approved documentation is the source of truth; Claude Code implements it.',
    points: [
      'Every pod delivers through the documentation-first harness',
      'Weekly workshops where pods share results',
      'Review in the release pipeline before production',
    ],
  },
];

/** Roles a feature passed through before the pods, one handoff each. */
export const HANDOFFS = ['Business analysis', 'Front end', 'Back end', 'QE'];

export type Pillar = { name: string; metric: string; body: string };

/** How the harness runs the work. */
export const PILLARS: Pillar[] = [
  {
    name: 'Build',
    metric: 'docs → code',
    body: 'Pods implement features, fixes and upgrades with Claude Code from approved documentation.',
  },
  {
    name: 'Shared harness',
    metric: '14 repositories',
    body: 'Skills, agents and doc templates sit in every repository, so every pod works the same way on any site.',
  },
  {
    name: 'Context',
    metric: '400+ docs',
    body: 'Documentation kept up to date automatically, plus the curated estate map, give Claude Code current knowledge.',
  },
  {
    name: 'Review',
    metric: 'every change',
    body: 'Claude Code reviews each change in the release pipeline, alongside automated tests and human review.',
  },
  {
    name: 'Measurement',
    metric: '900+ sessions',
    body: "Telemetry and session review run on every pod's work, week by week.",
  },
  {
    name: 'Release',
    metric: 'in production',
    body: "Work produced this way ships to the client's customers today.",
  },
];

export type Delivery = {
  name: string;
  summary: string;
  plan: { label: string; value: number; text: string };
  actual: { label: string; value: number; text: string };
  points: string[];
};

/** Two deliveries shipped through the harness, both live. Values share one unit per card. */
export const DELIVERIES: Delivery[] = [
  {
    name: 'A new pluggable checkout',
    summary: 'One white-label checkout, built with Claude, replaced two legacy ones.',
    plan: { label: 'Planned', value: 4, text: '4 months' },
    actual: { label: 'Delivered', value: 1.9, text: 'under 2 months' },
    points: [
      'Each site keeps its own domain, look and feel',
      'Also runs on a partner site the client does not manage',
      'One checkout to maintain instead of two',
    ],
  },
  {
    name: 'A framework security upgrade',
    summary: 'A new major version after critical security advisories, with breaking changes.',
    plan: { label: 'Estimated', value: 10, text: '2 weeks' },
    actual: { label: 'Released', value: 1, text: 'within a day' },
    points: [
      'Released to every affected brand site',
      'All 783 automated tests passed',
      'Review caught broken image resizing before release',
    ],
  },
];
