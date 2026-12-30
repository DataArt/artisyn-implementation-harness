/** The 48 routes the export must contain, written independently of src/routes.ts. */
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

/**
 * The nine concept pages under /concepts/, in the Concepts menu's order: industry terms, not
 * about Implementation Harness. There is no /concepts/ hub page.
 */
export const CONCEPT_SLUGS = [
  'harness-engineering',
  'what-is-an-ai-agent-harness',
  'ai-harness-vs-agent-vs-framework',
  'agentic-stack',
  'prompt-vs-context-vs-harness-engineering',
  'context-topology',
  'ai-software-factory',
  'adlc',
  'human-ownership',
] as const;

/** Concept pages that are noindex "coming soon" placeholders until their articles are written. */
export const PLACEHOLDER_CONCEPT_SLUGS: readonly string[] = [
  'ai-harness-vs-agent-vs-framework',
  'ai-software-factory',
];

/** Blog posts under /blog/, newest first. */
export const BLOG_POST_SLUGS = ['rethinking-the-unit-of-work-in-the-age-of-ai'] as const;

export const ROUTES: string[] = [
  '/',
  '/cookbook/context-topology/',
  '/cookbook/path-to-ai-software-factory/',
  '/cookbook/team-adoption-path/',
  ...TEAM_ADOPTION_PATH_SLUGS.map((slug) => `/cookbook/team-adoption-path/${slug}/`),
  '/get-started/',
  '/harness/',
  ...CONCEPT_SLUGS.map((slug) => `/concepts/${slug}/`),
  ...ALTERNATIVE_SLUGS.map((slug) => `/harness/vs/${slug}/`),
  '/onboarding/',
  ...ONBOARDING_SLUGS.map((slug) => `/onboarding/${slug}/`),
  '/harness/knowledge-flow/',
  '/harness/operational-graph/',
  '/cookbook/case/dogfood/',
  '/agents/',
  '/cookbook/case/migration/',
  '/cookbook/case/adoption/',
  '/comic/',
  '/privacy/',
  '/blog/',
  ...BLOG_POST_SLUGS.map((slug) => `/blog/${slug}/`),
];

export const NOINDEX_ROUTES = [
  ...ALTERNATIVE_SLUGS.map((slug) => `/harness/vs/${slug}/`),
  '/onboarding/',
  ...ONBOARDING_SLUGS.filter((slug) => !WRITTEN_ONBOARDING_SLUGS.includes(slug)).map(
    (slug) => `/onboarding/${slug}/`
  ),
  '/comic/',
  ...PLACEHOLDER_CONCEPT_SLUGS.map((slug) => `/concepts/${slug}/`),
];

/**
 * Paths published before, or created and removed during this story; no exported page exists for
 * them, so GitHub Pages serves 404.html.
 */
export const RETIRED_PATHS: string[] = [
  '/harness/stack/',
  '/harness/sdlc/',
  '/harness/cloud-agents/',
  '/cookbook/knowledge-flow/',
  '/cookbook/operational-graph/',
  '/cookbook/agents/',
  '/dogfood/',
  '/docs-flow/',
  '/migration-case/',
  '/inside-the-loop/',
  ...TEAM_ADOPTION_PATH_SLUGS.map((slug) => `/inside-the-loop/${slug}/`),
  '/harness/vs/pi/',
  '/harness/vs/glean/',
  // The Concepts hub, and the two pages that sat under Harness before moving back to Concepts.
  '/concepts/',
  '/harness/what-is-an-ai-agent-harness/',
  '/harness/agentic-stack/',
];
