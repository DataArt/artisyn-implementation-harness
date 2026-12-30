/**
 * Route registry: the only place a route's path, title, description, social image and
 * index flag are written. Plain Node imports this file (post-export step, gates), so it
 * keeps to erasable TypeScript and `.ts` import extensions.
 */
import type { Metadata } from 'next';
import {
  ALTERNATIVES,
  ONBOARDING_STEPS,
  ROUTE_PATHS,
  blogPostPath,
  vsPath,
  onboardingPath,
  topicPath,
} from './paths.ts';
import { POSTS } from './data/blog.ts';
import { siteUrl } from './site.ts';

export type RouteEntry = {
  /** Trailing slash, no base path: '/get-started/'. */
  path: string;
  /** The title template adds ' | Implementation Harness'; the landing title is absolute. */
  title: string;
  description: string;
  /** Social image in public/; defaults to DEFAULT_SOCIAL_IMAGE. */
  image?: SocialImage;
  /** false → robots noindex and left out of sitemap.xml. */
  index: boolean;
  /** Added to SITE_KEYWORDS for this page. */
  keywords?: string[];
  /** Source paths relative to apps/web-explorer; sitemap lastmod is their last commit date. */
  sources: string[];
  /** Set on a blog post: its structured data is a BlogPosting based on the full article. */
  post?: { datePublished: string; author: string; authorUrl?: string; isBasedOn: string };
};

export type SocialImage = { path: string; width: number; height: number; alt: string };

export const DEFAULT_SOCIAL_IMAGE: SocialImage = {
  path: '/social-preview.jpg',
  width: 1200,
  height: 630,
  alt: 'Artisyn Implementation Harness: AI engineering, structured by design. A terminal runs /implementation-harness launch through Design, Implement, Validate and Document, above the Solution Design, Development and Knowledge pillars',
};

/** The Vite site's keyword list, shared with Web Docs. */
export const SITE_KEYWORDS = [
  'agent-skills',
  'agent-skills-manager',
  'agent-skills-tools',
  'agentic-development',
  'ai-assisted-development',
  'ai-sdlc',
  'ai-sdlc-framework',
  'architecture-governance',
  'coding-agents',
  'context-engineering',
  'context-engineering-framework',
  'context-engineering-kit',
  'developer-tools',
  'developer-tools-ai-agent',
  'engineering-workflows',
  'implementation-harness',
  'software-architecture',
  'software-architecture-and-design',
  'software-development-lifecycle',
];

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

export type TeamAdoptionPathSlug = (typeof TEAM_ADOPTION_PATH_SLUGS)[number];

export { ALTERNATIVES, ONBOARDING_STEPS, ROUTE_PATHS, vsPath, onboardingPath, topicPath };

const teamAdoptionPathFiles: Record<TeamAdoptionPathSlug, string> = {
  requirements: '01-requirements.tsx',
  context: '02-context.tsx',
  harness: '03-harness.tsx',
  'code-review': '04-code-review.tsx',
  quality: '05-quality.tsx',
  retro: '06-retro.tsx',
  improvement: '07-improvement.tsx',
  onboarding: '08-onboarding.tsx',
  tools: '09-tools.tsx',
  infrastructure: '10-infrastructure.tsx',
};

const teamAdoptionPath: Record<TeamAdoptionPathSlug, { title: string; description: string }> = {
  requirements: {
    title: 'Mental model shift: planning ↔ code',
    description:
      "The center of gravity in an engineer's work moved from implementation to planning — and everyone the ticket passes through feels it.",
  },
  context: {
    title: 'Context in the repository: the main asset, not prompts',
    description:
      'A prompt lives for one session. Context lives with the repository — versioned, reviewed, and inherited by the whole team.',
  },
  harness: {
    title: 'Engineering harness vs AI coding assistant',
    description:
      'Six workflow cycles, a learning loop they all feed into, and a hard boundary on what the agent is not allowed to do.',
  },
  'code-review': {
    title: 'Code review: knowledge transfer now',
    description:
      'Agents review code against requirements and architecture docs; what is left for the human is picking the trade-off.',
  },
  quality: {
    title: 'Code quality: the criterion changed',
    description:
      'AI writes good code fast when the task is well specified, which moved the quality bar onto more formal ground and three rules.',
  },
  retro: {
    title: 'Retro: what surprised us',
    description:
      'A practice to take wholesale: regularly collecting feedback on where the team is headed and what state it is in.',
  },
  improvement: {
    title: 'Improvement: reflect → triage → skill',
    description:
      "Continuous improvement: one developer's stumble becomes part of the next generation of code — for everyone.",
  },
  onboarding: {
    title: 'Onboarding: a new hire every session',
    description:
      'A call with a colleague and a README read start to finish both turn into a call to the agent: one source now, not many.',
  },
  tools: {
    title: 'Tools: grew out of the project itself',
    description:
      'When writing a tool gets much cheaper, you start building the tools that never used to pay off.',
  },
  infrastructure: {
    title: 'Infrastructure: the harness, pointed at IaC',
    description:
      "The project's infrastructure went through the same harness as its product code: the same planning, review and documentation.",
  },
};

export const routes: RouteEntry[] = [
  {
    path: '/',
    title: 'Implementation Harness — open-source AI agent harness for engineering teams',
    description:
      'An open-source (MIT) engineering harness for AI coding agents such as Claude Code, Codex and GitHub Copilot: structured lifecycles, context engineering, architecture-aware execution, reusable skills and continuous learning.',
    index: true,
    sources: ['src/views/landing'],
  },
  {
    path: ROUTE_PATHS.contextTopology,
    title: 'Context topology in practice: shape your repositories before you launch',
    description:
      'Design the context before you launch the harness: monorepo, two-track, many repos with a product on top, or a mani workspace for hundreds of repos.',
    index: true,
    keywords: [
      'context-topology',
      'context-topology-example',
      'monorepo',
      'multi-repo',
      'product-context',
      'mani',
    ],
    sources: ['src/views/cookbook/context-topology', 'src/data/context-topology.ts'],
  },
  {
    path: ROUTE_PATHS.pathToSoftwareFactory,
    title: 'The path to an AI software factory: from one local agent to cloud agents',
    description:
      'Add complexity when the work asks for it: the seven levels of system design, the adoption path from pilot to software factory, and six levels from one local agent to cloud agents that run validated SDLC flows on their own.',
    index: true,
    keywords: [
      'ai-software-factory',
      'cloud-agents',
      'fit-for-purpose',
      'system-design',
      'ai-adoption',
      'change-management',
    ],
    sources: ['src/views/cookbook/path-to-ai-software-factory', 'src/components/concept-shell.css'],
  },
  {
    path: ROUTE_PATHS.teamAdoptionPath,
    title: 'AI adoption roadmap for software engineering teams',
    description:
      'A map of ten real dependencies, not a checklist — each one opened the door to the next on a project built with the implementation harness.',
    index: true,
    keywords: ['team-adoption-path'],
    sources: ['src/views/cookbook/team-adoption-path/TeamAdoptionPathHub.tsx'],
  },
  ...TEAM_ADOPTION_PATH_SLUGS.map((slug): RouteEntry => ({
    path: topicPath(slug),
    ...teamAdoptionPath[slug],
    index: true,
    keywords: ['team-adoption-path', slug],
    sources: [`src/views/cookbook/team-adoption-path/${teamAdoptionPathFiles[slug]}`],
  })),
  // Onboarding pages stay out of search until their guides are written.
  {
    path: ROUTE_PATHS.onboarding,
    title: 'Onboarding',
    description:
      'Six steps that bring a team onto the Artisyn Implementation Harness, from the kick-off to the Well-Architected Review.',
    index: false,
    keywords: ['onboarding'],
    sources: ['src/views/onboarding', 'src/components/AdoptionJourney.tsx'],
  },
  ...ONBOARDING_STEPS.map((step, i): RouteEntry => ({
    path: onboardingPath(step.slug),
    title: `${step.title} · Onboarding`,
    description: `Onboarding step ${i + 1} of ${ONBOARDING_STEPS.length}: ${step.summary.toLowerCase()}.`,
    index: 'readingTime' in step,
    keywords: ['onboarding', step.slug],
    sources: ['src/views/onboarding'],
  })),
  {
    path: ROUTE_PATHS.harness,
    title: 'AI agent harness features: Implementation Harness, feature by feature',
    description:
      'AI agent harness features: what the open-source Artisyn Implementation Harness does, feature by feature, and how it compares with Superpowers, GitHub Spec Kit, BMAD Method, AI-DLC Workflows, OpenSpec and Kiro specs.',
    index: true,
    keywords: [
      'features',
      'alternatives',
      'comparison',
      'spec-driven-development',
      'claude-code-skills',
    ],
    sources: [
      'src/views/harness/HarnessHub.tsx',
      'src/views/harness/HarnessIdeas.tsx',
      'src/views/harness/visuals.tsx',
      'src/views/harness/data.ts',
      'src/views/harness/harness.css',
      'src/data/migration-case.ts',
    ],
  },
  {
    path: ROUTE_PATHS.whatIsHarness,
    title: 'What is an AI agent harness?',
    description:
      'What an AI agent harness is, how a harness differs from an agent and a model, the architecture of an engineering harness, real examples, and an open-source harness to install.',
    index: true,
    keywords: [
      'ai-harness',
      'agent-harness',
      'engineering-harness',
      'open-source-agent-harness',
      'agent-harness-framework',
    ],
    sources: [
      'src/views/concepts/what-is-an-ai-agent-harness',
      'src/components/concept-shell.css',
      'src/components/Rings.tsx',
    ],
  },
  {
    path: ROUTE_PATHS.agenticStack,
    title: 'The agentic stack: AI harness, coding agent, model',
    description:
      'Engineering harnesses, coding agents, model access and models as four shelves, with IDEs and context platforms as side rails. Where Superpowers, Spec Kit, BMAD, AI-DLC, OpenSpec, Kiro, Pi and Glean sit.',
    index: true,
    keywords: ['agentic-stack', 'agent-harness', 'coding-agents', 'llm', 'comparison'],
    sources: [
      'src/views/concepts/agentic-stack',
      'src/components/concept-shell.css',
      'src/components/Rings.tsx',
    ],
  },
  {
    path: ROUTE_PATHS.aiNativeSdlc,
    title: 'AI SDLC: the AI-native software development lifecycle',
    description:
      'How Anthropic, OpenAI, AWS AI-DLC and the Slalom AI-PDLC describe the software lifecycle with agents in it, side by side with the traditional SDLC on six stages, merged into one reading, with the parts the Implementation Harness covers.',
    index: true,
    keywords: [
      'sdlc',
      'ai-dlc',
      'agentic-development',
      'ai-native-sdlc',
      'lifecycle',
      'comparison',
    ],
    sources: ['src/views/concepts/adlc', 'src/components/concept-shell.css'],
  },
  // The written concept articles (DEV-20261229-JM01 Steps 10–13).
  {
    path: ROUTE_PATHS.harnessEngineering,
    title: 'Harness engineering: designing the system around a coding agent',
    description:
      'Harness engineering is the practice of designing everything around the model so a coding agent produces reliable work: instructions, context, tools, workflows and checks.',
    index: true,
    keywords: ['harness-engineering', 'agentic-engineering', 'coding-agents'],
    sources: ['src/views/concepts/harness-engineering', 'src/components/concept-shell.css'],
  },
  {
    path: ROUTE_PATHS.promptVsContext,
    title: 'Prompt engineering vs context engineering vs harness engineering',
    description:
      'Context engineering vs prompt engineering, and where harness engineering fits: what each shapes, what it produces, who owns it and how it fails.',
    index: true,
    keywords: ['prompt-engineering', 'context-engineering', 'harness-engineering', 'comparison'],
    sources: [
      'src/views/concepts/prompt-vs-context-vs-harness-engineering',
      'src/components/concept-shell.css',
    ],
  },
  {
    path: ROUTE_PATHS.contextTopologyConcept,
    title: 'Context topology: how project context is shaped and owned',
    description:
      'Context topology is the shape of the context an AI coding agent works in: which layers exist, who owns each, and which repositories form one project context.',
    index: true,
    keywords: ['context-topology', 'context-engineering', 'coding-agents'],
    sources: [
      'src/views/concepts/context-topology',
      'src/data/context-topology.ts',
      'src/components/concept-shell.css',
    ],
  },
  {
    path: ROUTE_PATHS.humanOwnership,
    title: 'Human ownership in agentic engineering: human-in-the-loop that holds',
    description:
      'Human-in-the-loop software development, made concrete: agents do the work, and a named person owns every decision and every result.',
    index: true,
    keywords: ['human-in-the-loop', 'human-ownership', 'agentic-engineering', 'governance'],
    sources: ['src/views/concepts/human-ownership', 'src/components/concept-shell.css'],
  },
  // Placeholders until their articles are written; noindex so no thin page competes for the query.
  {
    path: ROUTE_PATHS.harnessVsAgent,
    title: 'AI harness vs AI agent vs agent framework',
    description:
      'How an AI harness, an AI agent and an agent framework differ, in one sentence, while the full article is being written.',
    index: false,
    keywords: ['ai-harness', 'ai-agent', 'agent-framework'],
    sources: ['src/views/concepts/ai-harness-vs-agent-vs-framework'],
  },
  {
    path: ROUTE_PATHS.softwareFactory,
    title: 'What is an AI software factory?',
    description:
      'What an AI software factory is, in two sentences, while the full article is being written.',
    index: false,
    keywords: ['ai-software-factory'],
    sources: ['src/views/concepts/ai-software-factory'],
  },
  // Comparison pages are stubs until each one is researched; they stay out of search till then.
  ...ALTERNATIVES.map((alt): RouteEntry => ({
    path: vsPath(alt.slug),
    title: `${alt.name} vs Implementation Harness`,
    description: `How ${alt.name} compares with the Artisyn Implementation Harness, feature by feature.`,
    index: false,
    keywords: ['alternatives', 'comparison', alt.slug],
    sources: [
      'src/views/harness/Comparison.tsx',
      'src/views/harness/data.ts',
      'src/views/harness/harness.css',
    ],
  })),
  {
    path: ROUTE_PATHS.getStarted,
    title: 'How to set up an AI engineering harness',
    description:
      'Install the open-source Artisyn Implementation Harness: pick a channel and an AI provider (Claude Code, Codex or GitHub Copilot), then copy the install, launch and update commands.',
    index: true,
    keywords: ['install', 'claude-code', 'codex', 'github-copilot'],
    sources: ['src/views/get-started'],
  },
  {
    path: ROUTE_PATHS.knowledgeFlow,
    title: 'Knowledge Flow: AI agent knowledge management',
    description:
      'An interactive walkthrough of how documentation is born with the work: working drafts per ticket, graduating to permanent docs.',
    index: true,
    keywords: ['documentation-lifecycle', 'docs-as-code'],
    sources: ['src/views/harness/knowledge-flow'],
  },
  {
    path: ROUTE_PATHS.operationalGraph,
    title: 'Operational Graph: a docs knowledge graph for agents',
    description:
      "How the implementation harness connects its docs into a graph: authored and derived edges, this repo's graph to explore, and a replay of the CLI agents use to query it.",
    index: true,
    keywords: ['operational-graph', 'knowledge-graph', 'docs-as-code', 'cli'],
    sources: ['src/views/harness/operational-graph'],
  },
  {
    path: ROUTE_PATHS.dogfood,
    title: 'Dogfooding: an AI agent harness built with itself',
    description:
      'We run the harness on the harness: this repository is the canonical source of the implementation harness and its first consumer.',
    index: true,
    keywords: ['dogfooding'],
    sources: ['src/views/cookbook/case/dogfood'],
  },
  {
    path: ROUTE_PATHS.agents,
    title: 'For AI agents',
    description:
      'Use the Artisyn Implementation Harness site with AI agents: WebMCP tools to search the docs and get install instructions, plus llms.txt and content indexes.',
    index: true,
    keywords: ['webmcp', 'llms-txt', 'ai-agents', 'agentic-browsing'],
    sources: ['src/views/agents', 'src/agent'],
  },
  {
    path: ROUTE_PATHS.migration,
    title: 'Migration case: Vite to Next.js',
    description:
      'How the harness migrated this site from Vite to Next.js in a working day: 31 steps, 58 findings closed, 151 tests and 25 docs, measured from the run itself.',
    index: true,
    keywords: ['case-study', 'framework-migration', 'vite', 'nextjs', 'static-export'],
    sources: ['src/views/cookbook/case/migration', 'src/data/migration-case.ts'],
  },
  {
    path: ROUTE_PATHS.adoption,
    title: 'Enterprise AI coding adoption: a case study',
    description:
      'How an enterprise delivery team adopted the harness across 14 repositories: six weeks of workshops from denial to advocacy, up to 40% lower running cost and about 30% shorter lead time.',
    index: true,
    keywords: ['case-study', 'ai-adoption', 'team-adoption', 'enterprise', 'claude-code'],
    sources: ['src/views/cookbook/case/adoption', 'src/components/AdoptionJourney.tsx'],
  },
  {
    path: ROUTE_PATHS.privacy,
    title: 'Privacy',
    description:
      'What this site measures, which cookies and storage it uses, and where the DataArt Privacy Policy covers the rest.',
    index: true,
    keywords: ['privacy', 'cookies', 'consent'],
    sources: ['src/views/privacy'],
  },
  {
    path: ROUTE_PATHS.blog,
    title: 'AI engineering blog: notes on harness engineering and human ownership',
    description:
      'AI engineering blog: short posts on harness engineering, agentic delivery and human ownership, each a summary that links to the full article.',
    index: true,
    keywords: ['blog', 'ai-engineering', 'harness-engineering'],
    sources: ['src/data/blog.ts', 'src/views/blog/BlogHub.tsx', 'src/views/blog/blog.css'],
  },
  // One page per post, from src/data/blog.ts; the cover is its social image.
  ...POSTS.map((post): RouteEntry => ({
    path: blogPostPath(post.slug),
    title: post.title,
    description: post.description,
    image: post.cover,
    index: true,
    keywords: ['blog'],
    sources: ['src/data/blog.ts', 'src/views/blog/BlogPost.tsx', 'src/views/blog/blog.css'],
    post: {
      datePublished: post.datePublished,
      author: post.author,
      ...(post.authorUrl ? { authorUrl: post.authorUrl } : {}),
      isBasedOn: post.mediumUrl,
    },
  })),
  {
    path: '/comic/',
    title: 'The factory that remembers',
    description:
      'One engineer. One AI. And a project that had to be explained all over again, every morning.',
    image: {
      path: '/comic/wheel-og.jpg',
      width: 1200,
      height: 630,
      alt: 'Comic: AI robots on every spoke of the delivery wheel, Analysis to Maintain, while a puzzled engineer asks whether it is working. Caption: Fast output. Uneven results.',
    },
    index: false,
    sources: ['src/views/comic'],
  },
];

export function routeFor(path: string): RouteEntry {
  const entry = routes.find((r) => r.path === path);
  if (!entry) throw new Error(`routes: no registry entry for ${path}`);
  return entry;
}

/** Title, description, canonical, Open Graph, Twitter and robots for one route. */
export function toMetadata(entry: RouteEntry): Metadata {
  const url = `${siteUrl}${entry.path}`;
  const social = entry.image ?? DEFAULT_SOCIAL_IMAGE;
  const image = {
    url: `${siteUrl}${social.path}`,
    width: social.width,
    height: social.height,
    alt: social.alt,
  };
  return {
    title: entry.path === '/' ? { absolute: entry.title } : entry.title,
    description: entry.description,
    keywords: [...SITE_KEYWORDS, ...(entry.keywords ?? [])],
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: 'Artisyn',
      locale: 'en_US',
      title: entry.title,
      description: entry.description,
      url,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: entry.title,
      description: entry.description,
      images: [{ url: image.url, alt: image.alt }],
    },
    ...(entry.index ? {} : { robots: { index: false } }),
  };
}
