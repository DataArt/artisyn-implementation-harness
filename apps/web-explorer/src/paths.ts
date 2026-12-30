/**
 * Route paths, grouped by the section that holds them: Concepts, Harness, Cookbook (recipes and
 * case studies), Onboarding, Blog, and the pages outside the menus. The only place a path is
 * written. Dependency-free so client components can import it without pulling in the route
 * registry.
 */
export const ROUTE_PATHS = {
  // Concepts: industry terms, not about Implementation Harness. No hub page; the menu lists them.
  harnessEngineering: '/concepts/harness-engineering/',
  whatIsHarness: '/concepts/what-is-an-ai-agent-harness/',
  agenticStack: '/concepts/agentic-stack/',
  /** A placeholder until its article is written. */
  harnessVsAgent: '/concepts/ai-harness-vs-agent-vs-framework/',
  promptVsContext: '/concepts/prompt-vs-context-vs-harness-engineering/',
  contextTopologyConcept: '/concepts/context-topology/',
  /** The concept placeholder; the journey itself is `pathToSoftwareFactory` in Cookbook. */
  softwareFactory: '/concepts/ai-software-factory/',
  aiNativeSdlc: '/concepts/adlc/',
  humanOwnership: '/concepts/human-ownership/',
  // Harness: the product's features and the comparisons under vs.
  harness: '/harness/',
  knowledgeFlow: '/harness/knowledge-flow/',
  operationalGraph: '/harness/operational-graph/',
  // Cookbook: recipes, then case studies.
  contextTopology: '/cookbook/context-topology/',
  pathToSoftwareFactory: '/cookbook/path-to-ai-software-factory/',
  teamAdoptionPath: '/cookbook/team-adoption-path/',
  dogfood: '/cookbook/case/dogfood/',
  migration: '/cookbook/case/migration/',
  adoption: '/cookbook/case/adoption/',
  onboarding: '/onboarding/',
  blog: '/blog/',
  getStarted: '/get-started/',
  // Linked from the footer only.
  agents: '/agents/',
  privacy: '/privacy/',
} as const;

/** The Concepts section's path prefix. It has no hub page: there is no route at this path. */
export const CONCEPTS_SECTION = '/concepts/';

export type Concept = {
  path: string;
  label: string;
  /** A few words, shown as the entry's description in the Concepts menu. */
  summary: string;
  /** One neutral sentence; the placeholder pages open with it. */
  definition: string;
};

/**
 * The concept pages, in menu order: Harness Engineering, What is an AI agent harness, AI Harness
 * vs AI Agent vs Agent Framework, AI agentic stack, Prompt vs Context vs Harness Engineering,
 * Context Topology, AI Software Factory, ADLC, Human Ownership. Adding an entry adds it to the
 * Concepts menu.
 */
export const CONCEPTS: readonly Concept[] = [
  {
    path: ROUTE_PATHS.harnessEngineering,
    summary: 'Designing the system around a coding agent',
    label: 'What is Harness Engineering?',
    definition:
      'Harness engineering is the practice of designing everything around a model so that a coding agent produces reliable work.',
  },
  {
    path: ROUTE_PATHS.whatIsHarness,
    summary: 'Everything around the model',
    label: 'What is an AI agent harness?',
    definition:
      'An AI agent harness is everything around a model that turns its text into useful work, from tools to process.',
  },
  {
    path: ROUTE_PATHS.harnessVsAgent,
    summary: 'Three layers, three different jobs',
    label: 'AI Harness vs AI Agent vs Agent Framework',
    definition:
      'An AI harness, an AI agent and an agent framework are different layers: the framework builds agents, the agent acts, and the harness shapes how it works.',
  },
  {
    path: ROUTE_PATHS.agenticStack,
    summary: 'Which tool sits on which shelf',
    label: 'AI agentic stack',
    definition:
      'The AI agentic stack is the set of layers an AI coding setup is built from: models, model access, coding agents and engineering harnesses.',
  },
  {
    path: ROUTE_PATHS.promptVsContext,
    summary: 'One request, one task, one system',
    label: 'Prompt Engineering vs Context Engineering vs Harness Engineering',
    definition:
      'Prompt engineering shapes one request, context engineering shapes what the model sees across a task, and harness engineering shapes the system the agent works in.',
  },
  {
    path: ROUTE_PATHS.contextTopologyConcept,
    summary: 'How project context is shaped and owned',
    label: 'What is Context Topology?',
    definition:
      'Context topology is the shape of the context an agent works in: its layers, who owns each, and where the boundaries fall.',
  },
  {
    path: ROUTE_PATHS.softwareFactory,
    summary: 'Agents run the flows, people own results',
    label: 'What is an AI Software Factory?',
    definition:
      'An AI software factory is a delivery setup where agents run validated software lifecycle flows on their own, with people setting intent, approving decisions and owning results.',
  },
  {
    path: ROUTE_PATHS.aiNativeSdlc,
    summary: 'The lifecycle with agents inside it',
    label: 'What is ADLC?',
    definition:
      'The ADLC, or AI-driven development lifecycle, is the software lifecycle with AI agents working inside its stages, still described differently by every vendor.',
  },
  {
    path: ROUTE_PATHS.humanOwnership,
    summary: 'A named person owns every result',
    label: 'Human Ownership in Agentic Engineering',
    definition:
      'Agents do the work; a named person owns every decision and every result, and the process makes that ownership visible.',
  },
];

export type OnboardingStep = {
  slug: string;
  title: string;
  /** One line for the menu and the hub. */
  summary: string;
  /** The harness command the step teaches, when there is one. */
  command?: string;
  /** Set once the step's guide is written: the hub shows it and the page is indexed. */
  readingTime?: string;
};

/** The onboarding steps, in the order a team takes them. */
export const ONBOARDING_STEPS = [
  {
    slug: 'kick-off',
    title: 'Kick-off: the mental model shift',
    summary: 'Why the work moves from writing code to planning it',
  },
  {
    slug: 'engineering-protocol',
    title: 'The Engineering Protocol',
    summary: 'From ticket to merged pull request, stage by stage',
    command: '/dev',
  },
  {
    slug: 'evolution-protocol',
    title: 'The Evolution Protocol',
    summary: 'Turning friction into better skills, agents and conventions',
    command: '/evolve',
  },
  {
    slug: 'solution-design-protocol',
    title: 'The Solution Design Protocol',
    summary: 'Framing, researching and publishing a large change',
    command: '/design',
    readingTime: '5 min read',
  },
  {
    slug: 'documentation-flow',
    title: 'Documentation flow',
    summary: 'How docs are born with the work and become permanent',
  },
  {
    slug: 'well-architected-review',
    title: 'Well-Architected Review',
    summary: 'Checking designs and code against the six pillars',
    command: '/war',
  },
] as const satisfies readonly OnboardingStep[];

export type OnboardingSlug = (typeof ONBOARDING_STEPS)[number]['slug'];

/** Engineering harnesses the Harness section compares the harness with under "vs", closest first. */
export const ALTERNATIVES = [
  {
    slug: 'superpowers',
    name: 'Superpowers',
    summary: 'A popular skills framework for Claude Code',
    menu: 'Skills framework for Claude Code',
  },
  {
    slug: 'spec-kit',
    name: 'GitHub Spec Kit',
    summary: "GitHub's toolkit for spec-driven development: specify, plan, tasks, implement",
    menu: "GitHub's spec-driven toolkit",
  },
  {
    slug: 'bmad-method',
    name: 'BMAD Method',
    summary: 'A multi-agent method that runs an AI team from brief and PRD to stories',
    menu: 'A multi-agent AI team',
  },
  {
    slug: 'aidlc-workflows',
    name: 'AI-DLC Workflows',
    summary: 'A gated, phase-based method for AI-driven development, from the awslabs repository',
    menu: 'Gated, phase-based AI-DLC',
  },
  {
    slug: 'openspec',
    name: 'OpenSpec',
    summary: 'A lightweight, change-centric spec workflow that works across AI tools',
    menu: 'Lightweight change-based specs',
  },
  {
    slug: 'kiro',
    name: 'Kiro specs',
    summary: "The spec-driven workflow built into AWS's Kiro IDE",
    menu: "Kiro IDE's spec workflow",
  },
] as const;

export type AlternativeSlug = (typeof ALTERNATIVES)[number]['slug'];

/** A comparison page, e.g. `/harness/vs/superpowers/`. */
export const vsPath = (slug: string) => `${ROUTE_PATHS.harness}vs/${slug}/`;

/** An onboarding step page, e.g. `/onboarding/kick-off/`. */
export const onboardingPath = (slug: string) => `${ROUTE_PATHS.onboarding}${slug}/`;

/** A blog post page, e.g. `/blog/rethinking-the-unit-of-work-in-the-age-of-ai/`. */
export const blogPostPath = (slug: string) => `${ROUTE_PATHS.blog}${slug}/`;

/** A Team Adoption Path topic page, e.g. `/cookbook/team-adoption-path/context/`. */
export const topicPath = (slug: string) => `${ROUTE_PATHS.teamAdoptionPath}${slug}/`;
