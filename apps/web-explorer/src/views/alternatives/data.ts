/**
 * What the Implementation Harness ships, checked against skills/implementation-harness/canonical:
 * its skills, agents, provider adaptors and scripts. Every comparison page uses these groups as
 * its rows, so keep a group here before comparing on it.
 */

export type Stat = { value: string; label: string };

export const STATS: Stat[] = [
  { value: '6', label: 'lifecycle skills' },
  { value: '7', label: 'agent templates' },
  { value: '3', label: 'AI providers' },
  { value: '4', label: 'install channels' },
];

export type FeatureGroup = { id: string; title: string; summary: string };

/** The groups, most important first; each has its own visual on the hub. */
export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'architecture',
    title: 'Architecture as the source of truth',
    summary: 'The whole project, or a product across projects — not one feature or spec at a time.',
  },
  {
    id: 'docs',
    title: 'Docs that stay consistent',
    summary: 'Docs are born with the work and graduate into the permanent architecture docs.',
  },
  {
    id: 'learning',
    title: 'Evolve: a learning loop',
    summary: 'The harness gets better from the work it runs.',
  },
  {
    id: 'graph',
    title: 'Operational graph',
    summary: 'An index of the docs and their links that agents query.',
  },
  {
    id: 'evals',
    title: 'Skills under evaluation',
    summary: 'Skills are tested like code: real agent runs, graded.',
  },
  {
    id: 'metrics',
    title: 'Run metrics in stat.json',
    summary: 'Every stage records its work, wait, checks and rework, beside its docs.',
  },
  {
    id: 'context',
    title: 'Context on demand',
    summary: 'Agents load only what the current step needs.',
  },
  {
    id: 'install',
    title: 'Launch and adopt in any setup',
    summary: 'Any repository layout, any provider, any tracker.',
  },
  {
    id: 'agents',
    title: 'Specialist agents',
    summary: 'One job each, limited to the tools it needs.',
  },
  {
    id: 'lifecycles',
    title: 'Lifecycles, not prompts',
    summary: 'Skills carry the work from design to review, stage by stage.',
  },
];

export type Flow = {
  id: 'none' | 'dev' | 'design';
  name: string;
  command: string;
  when: string;
  signals: string[];
  examples: string[];
};

/**
 * The first decision, lightest flow first: no lifecycle, /dev, or /design then /dev. From
 * docs/Harness/03 Lifecycles (the overview table and the Design lifecycle's "When to use it")
 * and the shipped root instruction for work outside a ticket.
 */
export const FLOWS: Flow[] = [
  {
    id: 'none',
    name: 'No lifecycle',
    command: 'just ask',
    when: 'A small change you can check at a glance.',
    signals: [
      'Minutes of work, in one place',
      'Easy to check and easy to undo',
      'No decision anyone needs to review',
    ],
    examples: ['Typo or copy fix', 'Rename or config value', 'A quick spike or question'],
  },
  {
    id: 'dev',
    name: 'Dev',
    command: '/dev',
    when: 'A ticket-sized change with a known approach.',
    signals: [
      'Stays inside one container',
      'Needs a plan, tests, docs or review',
      'No new integration or architecture decision',
    ],
    examples: ['Feature or bug fix', 'Refactor across files', 'Upgrade that changes code'],
  },
  {
    id: 'design',
    name: 'Design, then Dev',
    command: '/design → /dev',
    when: 'A change that shapes the architecture.',
    signals: [
      'New container or integration, or crosses containers',
      'Changes security, reliability or cost',
      'The approach is unclear, or it spans sprints',
    ],
    examples: ['New service', 'Change to the auth model', 'Data migration'],
  },
];

/** The level the architecture is kept at, from narrowest to widest. */
export const SCOPES = [
  {
    level: 'Feature or spec',
    who: 'Most spec-driven tools',
    blocks: ['spec', 'spec', 'spec', 'spec'],
    kind: 'spec',
  },
  {
    level: 'Project',
    who: 'The harness',
    blocks: ['HLD · LLD of the whole project'],
    kind: 'project',
  },
  {
    level: 'Product',
    who: 'The harness, product setup',
    blocks: ['Architecture shared across projects'],
    under: ['Project A', 'Project B', 'Project C'],
    kind: 'product',
  },
] as const;

/** How docs flow from a ticket into the permanent docs. */
export const DOC_FLOW = [
  { name: 'Story folder', note: 'design, plan, report per ticket' },
  { name: 'Publish · Document', note: 'the stage that updates the docs' },
  { name: 'Permanent docs', note: 'HLD, LLD, guides, READMEs' },
];
export const DOC_CHECKS = [
  'Same pull request as the code',
  'Architecture audit',
  'Consistency rounds',
];

/** How skills are evaluated, from apps/implementation-harness-e2e and /evolve validate. */
export const EVAL_FLOW = [
  { name: 'Live agent run', note: 'Claude Code or Codex, in a fresh project' },
  { name: 'Graders', note: 'behaviour, docs adoption, state, config, MCP, cleanup' },
  { name: 'Pass or fail', note: 'before a skill ships' },
];

/** One /dev run at the Plan stage: only that stage's reference is loaded. */
export const ON_DEMAND = {
  stages: ['Context', 'Ceremony', 'Plan', 'Implement', 'Test', 'Document'],
  loaded: 'Plan',
  briefs: [
    'Each agent gets a brief scoped to its task',
    'Layer agents search only their own files',
  ],
};

/** Repository setups launch adapts to; see the Context Topology recipe. */
export const TOPOLOGIES = [
  'Monorepo',
  'Two-track',
  'Many repos + a product',
  'Workspace of hundreds',
];

/** What stops a lifecycle after a stage: the developer, a real approval, or a recorded verdict. */
export type Gate = 'sign-off' | 'approval' | 'verdict';

export type Pipeline = {
  command: string;
  name: string;
  /** Each stage, and the gate after it when there is one. */
  stages: { name: string; gate?: Gate }[];
  /** How the lifecycle decides, from the skill's own rules. */
  rules: string[];
};

/** The three staged lifecycles, checked against each skill's router and approval rules. */
export const PIPELINES: Pipeline[] = [
  {
    command: '/design',
    name: 'Solution Design',
    stages: [
      { name: 'Frame', gate: 'sign-off' },
      { name: 'Research', gate: 'sign-off' },
      { name: 'Evaluate', gate: 'sign-off' },
      { name: 'Solution', gate: 'sign-off' },
      { name: 'Review gate', gate: 'approval' },
      { name: 'Publish', gate: 'sign-off' },
    ],
    rules: [
      'One stop per stage, at its end',
      'Review gate waits for MR approval',
      'Commits only after a yes',
    ],
  },
  {
    command: '/dev',
    name: 'Development',
    stages: [
      { name: 'Context', gate: 'sign-off' },
      { name: 'Ceremony', gate: 'sign-off' },
      { name: 'Plan', gate: 'sign-off' },
      { name: 'Implement', gate: 'sign-off' },
      { name: 'Test', gate: 'sign-off' },
      { name: 'Document', gate: 'sign-off' },
      { name: 'Completion' },
    ],
    rules: ['Plan audited before code', 'A step escalates when in doubt', 'You deploy, you push'],
  },
  {
    command: '/evolve',
    name: 'Evolution',
    stages: [
      { name: 'Reflect' },
      { name: 'Triage' },
      { name: 'Draft' },
      { name: 'Validate', gate: 'verdict' },
      { name: 'Adopt' },
    ],
    rules: ['Drafts stay inactive', 'Adopt needs a passing verdict', 'Adopt runs only on request'],
  },
];

export const GATE_LABELS: Record<Gate, string> = {
  'sign-off': 'developer sign-off',
  approval: 'merge-request approval',
  verdict: 'recorded verdict',
};

/** Single-pass skills beside the lifecycles. */
export const CHECKS = [
  { command: '/war', name: 'Well-Architected Review' },
  { command: '/where-we-are', name: 'Delivery gap report' },
  { command: '/x-ray', name: 'Code review' },
];

/** An agent template; `instances` marks one that launch creates once per project layer. */
export type Agent = { name: string; note?: string; instances?: string[] };

/** The seven agent templates, around the project they serve; the layer agent adapts to it. */
export const AGENTS: Agent[] = [
  { name: 'Architect' },
  { name: 'Docs writer' },
  { name: 'Product architect' },
  { name: 'Tracker agent' },
  { name: 'Infra agent' },
  { name: 'Onboarding guide' },
  {
    name: 'Layer agents',
    note: 'One per project layer, as many as the project has',
    instances: ['domain', 'service', 'cluster', 'web', '…'],
  },
];

/** The learning loop, clockwise. */
export const LOOP = [
  'Run the work',
  'Reflect with /evolve',
  'Improve a skill',
  'Harvest to every project',
];

export const PROVIDERS = ['Claude Code', 'Codex', 'GitHub Copilot'];
export const CHANNELS = ['Marketplace', 'GitHub CLI', 'GitHub Packages', 'Release ZIP'];
/** Trackers it ships for, then the rule: any tracker the agent can reach works. */
export const TRACKERS = ['Jira', 'GitHub Issues', 'Any with a CLI, MCP server or API'];

/*
 * Concepts, from docs/Harness/05 Principles and docs/Harness/00 The Story (04 The Mental Model
 * Shift, 05 Target Agentic SDLC Setup). Keep the wording close to those docs.
 */

/** How the harness makes the engineer's ownership hold, not just suggests it. */
export const ENFORCED = [
  'Sign-off at every stage gate',
  'The AI never deploys or pushes',
  'The plan is audited before code',
  'Every decision is on record, with who made it',
];

/** What the harness covers, and what it leaves to other tools. */
export const BOUNDARIES = {
  in: ['Solution design', 'Development', 'Consistent documentation'],
  out: [
    'Product discovery and roadmaps',
    'Deploying and operating systems',
    'General-purpose automation',
  ],
};

export type Owner = 'engineer' | 'both' | 'ai';

/** Who owns each concern; "both" lists the lead first in its label. */
export const OWNERSHIP: { concern: string; owner: Owner; label: string }[] = [
  { concern: 'What to build', owner: 'engineer', label: 'Engineer' },
  { concern: 'How to structure it', owner: 'both', label: 'Engineer + AI' },
  { concern: 'Writing the code', owner: 'ai', label: 'AI' },
  { concern: 'Testing', owner: 'both', label: 'AI + Engineer' },
  { concern: 'Documentation', owner: 'ai', label: 'AI, engineer approves' },
];

export type Layer = {
  name: string;
  note: string;
  /** The harness owns this layer in every project. */
  owned?: boolean;
  /** The harness can run this layer too, as a product setup shared across projects. */
  product?: boolean;
};

/**
 * The context layers every phase reads from. The harness owns Project context, and can also run
 * Product Technical context as a product setup, as this repository does (see the Dogfood case).
 */
export const LAYERS: Layer[] = [
  { name: 'Business', note: 'set by the organisation' },
  {
    name: 'Product Technical',
    note: 'Architect Board: architecture shared across projects',
    product: true,
  },
  { name: 'Operational', note: 'tracker and wiki, the live sprint' },
  { name: 'Project', note: 'HLD, LLD, agent instructions, guides', owned: true },
  { name: 'Integration', note: 'contracts between projects' },
];

/** Target architecture versions, as in the HLD version router: the team builds on one, the next is designed beside it. */
export const VERSIONS = [
  { name: 'v1', status: 'Active', note: 'the team builds against it; its docs stay consistent' },
  { name: 'v2', status: 'Next', note: 'the solution architect designs the next version' },
];

/** Every level of docs the harness keeps in step, widest first. */
export const DOC_LEVELS = [
  { name: 'Product architecture', note: 'shared across projects' },
  { name: 'Target architecture', note: 'HLD, versioned' },
  { name: 'System architecture', note: 'LLD per container' },
  { name: 'Guides and READMEs', note: 'how the team works' },
  { name: 'Story folder', note: 'design, plan and report per ticket' },
];

/** A solution keeps everything one change needs together, instead of one record per decision. */
export const SOLUTION_UNIT = [
  'Frame and context evidence',
  'Research: options per decision',
  'Evaluate: every option scored',
  'Architecture: all its decisions',
  'Design specs, stack and efforts',
  'Architect and Well-Architected review',
];

/** The kinds of deviation the delivery flags against the design, each decided. */
export const DEVIATION_KINDS = ['Extension', 'Contradiction', 'Omission'];

/** What the team keeps when an update arrives, and how the harness changes with them. */
export const TEAM_HARNESS = {
  flow: [
    { name: 'Canonical harness', note: 'the shared package' },
    { name: 'patch apply', note: 'three-way merge' },
    { name: "Your team's harness", note: 'in your repository' },
  ],
  kept: ['Local customizations kept', 'Every merge recorded'],
  evolve: 'adapts it to your traditions and ceremonies',
};

/** The fields each stat.json records, per stage and for the whole run. */
export const STAT_FIELDS = [
  'Work',
  'Wait',
  'Approval wait',
  'Rework',
  'Blocked',
  'Failed checks',
  'First-pass rate',
];

/** The shared protocols a team runs the harness by, named as in the Onboarding section. */
export const PROTOCOLS = [
  { name: 'Solution Design Protocol', command: '/design' },
  { name: 'Engineering Protocol', command: '/dev' },
  { name: 'Evolution Protocol', command: '/evolve' },
];

/** Team members on both sides of the protocol. */
export const MEMBERS = {
  humans: ['Engineer', 'Solution architect', 'Reviewer'],
  ai: ['Architect agent', 'Docs writer', 'Layer agents'],
};
