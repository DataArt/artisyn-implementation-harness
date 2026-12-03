/**
 * Route paths that mirror the main navigation: Cookbook recipes, and case studies within it.
 * Dependency-free so client components can import it without pulling in the route registry.
 */
export const ROUTE_PATHS = {
  contextTopology: '/cookbook/context-topology/',
  teamAdoptionPath: '/cookbook/team-adoption-path/',
  knowledgeFlow: '/cookbook/knowledge-flow/',
  agents: '/cookbook/agents/',
  dogfood: '/cookbook/case/dogfood/',
  migration: '/cookbook/case/migration/',
  adoption: '/cookbook/case/adoption/',
  onboarding: '/onboarding/',
  harness: '/harness/',
} as const;

export type OnboardingStep = {
  slug: string;
  title: string;
  /** One line for the menu and the hub. */
  summary: string;
  /** The harness command the step teaches, when there is one. */
  command?: string;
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

/** Tools the Harness section compares the harness with under "vs", closest first. */
export const ALTERNATIVES = [
  {
    slug: 'superpowers',
    name: 'Superpowers',
    summary: 'A popular skills framework for Claude Code',
  },
  {
    slug: 'spec-kit',
    name: 'GitHub Spec Kit',
    summary: "GitHub's toolkit for spec-driven development: specify, plan, tasks, implement",
  },
  {
    slug: 'bmad-method',
    name: 'BMAD Method',
    summary: 'A multi-agent method that runs an AI team from brief and PRD to stories',
  },
  {
    slug: 'aidlc-workflows',
    name: 'AI-DLC Workflows',
    summary: 'A gated, phase-based method for AI-driven development, from the awslabs repository',
  },
  {
    slug: 'openspec',
    name: 'OpenSpec',
    summary: 'A lightweight, change-centric spec workflow that works across AI tools',
  },
  {
    slug: 'kiro',
    name: 'Kiro',
    summary: 'An AWS IDE with spec-driven development built in',
  },
  {
    slug: 'pi',
    name: 'Pi',
    summary: 'A minimal, extensible agent harness for coding work',
  },
  {
    slug: 'glean',
    name: 'Glean',
    summary: 'An enterprise AI platform for search, assistant and agents over company data',
  },
] as const;

export type AlternativeSlug = (typeof ALTERNATIVES)[number]['slug'];

/** A comparison page, e.g. `/harness/vs/superpowers/`. */
export const vsPath = (slug: string) => `${ROUTE_PATHS.harness}vs/${slug}/`;

/** An onboarding step page, e.g. `/onboarding/kick-off/`. */
export const onboardingPath = (slug: string) => `${ROUTE_PATHS.onboarding}${slug}/`;

/** A Team Adoption Path topic page, e.g. `/cookbook/team-adoption-path/context/`. */
export const topicPath = (slug: string) => `${ROUTE_PATHS.teamAdoptionPath}${slug}/`;
