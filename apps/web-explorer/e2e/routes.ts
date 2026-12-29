/** The 40 routes the export must contain, written independently of src/routes.ts. */
export const TEAM_ADOPTION_PATH_SLUGS = [
  'requirements',
  'context',
  'harness',
  'code-review',
  'quality',
  'retro',
  'improvement',
  'onboarding',
  'tools',
  'infrastructure',
] as const;

/** Onboarding steps; noindex until their guides are written. */
export const ONBOARDING_SLUGS = [
  'kick-off',
  'engineering-protocol',
  'evolution-protocol',
  'solution-design-protocol',
  'documentation-flow',
  'well-architected-review',
] as const;

/** Onboarding steps whose guide is written, so they are indexed. */
export const WRITTEN_ONBOARDING_SLUGS: readonly string[] = ['solution-design-protocol'];

/** Comparison pages; stubs, so noindex until each is researched. */
export const ALTERNATIVE_SLUGS = [
  'superpowers',
  'spec-kit',
  'bmad-method',
  'aidlc-workflows',
  'openspec',
  'kiro',
] as const;

/** Comparisons dropped because the tool is not an engineering harness; they redirect. */
export const RETIRED_ALTERNATIVE_SLUGS = ['pi', 'glean'] as const;

export const ROUTES: string[] = [
  '/',
  '/cookbook/context-topology/',
  '/cookbook/team-adoption-path/',
  ...TEAM_ADOPTION_PATH_SLUGS.map((slug) => `/cookbook/team-adoption-path/${slug}/`),
  '/get-started/',
  '/harness/',
  '/harness/what-is-an-ai-agent-harness/',
  '/harness/stack/',
  '/harness/sdlc/',
  '/harness/cloud-agents/',
  ...ALTERNATIVE_SLUGS.map((slug) => `/harness/vs/${slug}/`),
  '/onboarding/',
  ...ONBOARDING_SLUGS.map((slug) => `/onboarding/${slug}/`),
  '/cookbook/knowledge-flow/',
  '/cookbook/operational-graph/',
  '/cookbook/case/dogfood/',
  '/cookbook/agents/',
  '/cookbook/case/migration/',
  '/cookbook/case/adoption/',
  '/comic/',
  '/privacy/',
];

export const NOINDEX_ROUTES = [
  ...ALTERNATIVE_SLUGS.map((slug) => `/harness/vs/${slug}/`),
  '/onboarding/',
  ...ONBOARDING_SLUGS.filter((slug) => !WRITTEN_ONBOARDING_SLUGS.includes(slug)).map(
    (slug) => `/onboarding/${slug}/`
  ),
  '/comic/',
];

/** Paths published before the Cookbook restructure, each a redirect page to its new path. */
export const MOVED_ROUTES: [string, string][] = [
  ['/inside-the-loop/', '/cookbook/team-adoption-path/'],
  ...TEAM_ADOPTION_PATH_SLUGS.map((slug): [string, string] => [
    `/inside-the-loop/${slug}/`,
    `/cookbook/team-adoption-path/${slug}/`,
  ]),
  ['/docs-flow/', '/cookbook/knowledge-flow/'],
  ['/agents/', '/cookbook/agents/'],
  ['/dogfood/', '/cookbook/case/dogfood/'],
  ['/migration-case/', '/cookbook/case/migration/'],
  ...RETIRED_ALTERNATIVE_SLUGS.map((slug): [string, string] => [
    `/harness/vs/${slug}/`,
    '/harness/stack/',
  ]),
];
