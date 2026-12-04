import type { AlternativeSlug } from '../../../paths';

/** The date this map was checked; products move between shelves, so the page shows it. */
export const AS_OF = { iso: '2026-12-04', label: '4 December 2026' };

/**
 * The agentic stack: which shelf each tool sits on. Every tool from the Harness section's
 * comparisons is placed, plus well-known reference brands so the lower shelves read clearly.
 */

export type Brand = {
  name: string;
  /** Set for tools the Harness section compares with; the chip links to that comparison. */
  vs?: AlternativeSlug;
  /** This project's own harness. */
  self?: boolean;
  /** A coding agent the Implementation Harness installs into (see /get-started/). */
  supported?: boolean;
  note?: string;
};

export type Shelf = {
  id: 'harness' | 'agent' | 'access' | 'model';
  name: string;
  /** The one question this shelf answers. */
  question: string;
  what: string;
  brands: Brand[];
};

export const SHELVES: Shelf[] = [
  {
    id: 'harness',
    name: 'Engineering harness',
    question: 'How does the team work?',
    what: 'Lifecycle, skills, review gates, conventions and docs, installed into an agent.',
    brands: [
      { name: 'Implementation Harness', self: true },
      { name: 'Superpowers', vs: 'superpowers' },
      { name: 'GitHub Spec Kit', vs: 'spec-kit' },
      { name: 'BMAD Method', vs: 'bmad-method' },
      { name: 'AI-DLC Workflows', vs: 'aidlc-workflows' },
      { name: 'OpenSpec', vs: 'openspec' },
    ],
  },
  {
    id: 'agent',
    name: 'Coding agent',
    question: 'Who runs the loop?',
    what: 'The runtime around a model: reads files, runs commands, edits code, calls tools.',
    brands: [
      { name: 'Claude Code', supported: true },
      { name: 'Codex', supported: true },
      { name: 'GitHub Copilot', supported: true },
      { name: 'Gemini CLI' },
      { name: 'Pi', note: 'minimal, extensible' },
    ],
  },
  {
    id: 'access',
    name: 'Model access',
    question: 'Where does the model run?',
    what: 'Hosting, billing, data residency and quotas.',
    brands: [
      { name: 'Anthropic API' },
      { name: 'OpenAI API' },
      { name: 'Amazon Bedrock' },
      { name: 'Google Vertex AI' },
      { name: 'Azure OpenAI' },
      { name: 'Local (Ollama)' },
    ],
  },
  {
    id: 'model',
    name: 'Model',
    question: 'Who does the reasoning?',
    what: 'The LLM itself. Swappable underneath everything above it.',
    brands: [
      { name: 'Claude', note: 'Anthropic' },
      { name: 'GPT', note: 'OpenAI' },
      { name: 'Gemini', note: 'Google' },
      { name: 'Open-weight', note: 'Llama · Qwen · DeepSeek · Mistral' },
    ],
  },
];

/** A tool that is two shelves at once. */
export const SPANNING = {
  name: 'Kiro',
  vs: 'kiro' as AlternativeSlug,
  note: 'An IDE whose agent comes with a spec workflow built in: agent and method in one box.',
};

/** Left rail: where the developer sits. The IDE hosts the agent; it is not a layer of it. */
export const WORKSPACES = {
  title: 'Where you work',
  plain: ['Terminal', 'VS Code', 'JetBrains', 'Zed'],
  native: ['Cursor', 'Windsurf', 'Kiro'],
  nativeNote: 'AI-native IDEs bundle their own agent',
};

/** Right rail: context that agents read through MCP. Not a coding layer. */
export const CONTEXT = {
  title: 'Context and tools',
  via: 'connected through MCP',
  brands: [
    { name: 'Glean', note: 'enterprise knowledge' },
    { name: 'GitHub' },
    { name: 'Jira' },
    { name: 'Confluence' },
    { name: 'Docs' },
  ] as Brand[],
};

/** The two meanings of "harness", from the inside out. */
export const RINGS = [
  {
    id: 'model',
    name: 'Model',
    body: 'Reasons over text and returns text. It cannot read a file by itself.',
    examples: 'Claude · GPT · Gemini',
  },
  {
    id: 'agent',
    name: 'Agent harness',
    body: 'The loop that turns a model into a worker: tools, files, shell, permissions.',
    examples: 'Claude Code · Codex · Pi',
  },
  {
    id: 'engineering',
    name: 'Engineering harness',
    body: 'The process around the worker: what to do, in what order, who approves, what gets written down.',
    examples: 'Implementation Harness · Superpowers · Spec Kit',
  },
];

export type FamilyCell = string | null;

/** One vendor, several shelves. Columns follow FAMILY_COLUMNS. */
export const FAMILY_COLUMNS = ['Harness', 'Agent / IDE', 'Model access', 'Model', 'Context'];

export const FAMILIES: { brand: string; cells: FamilyCell[] }[] = [
  { brand: 'Anthropic', cells: [null, 'Claude Code', 'Anthropic API', 'Claude', null] },
  { brand: 'OpenAI', cells: [null, 'Codex', 'OpenAI API', 'GPT', null] },
  { brand: 'Google', cells: [null, 'Gemini CLI', 'Vertex AI', 'Gemini', null] },
  { brand: 'GitHub', cells: ['Spec Kit', 'Copilot', null, null, 'GitHub'] },
  { brand: 'AWS', cells: ['AI-DLC Workflows', 'Kiro', 'Bedrock', null, null] },
];

/** The agents the harness installs into today, read off the coding-agent shelf. */
export const INSTALLS_INTO = SHELVES.flatMap((s) => s.brands)
  .filter((b) => b.supported)
  .map((b) => b.name);

export const RULES = [
  {
    title: 'Compare within a shelf',
    body: 'Superpowers vs Spec Kit is a fair question. Glean vs Claude Code is not: they solve different problems.',
  },
  {
    title: 'Pick from the bottom up',
    body: 'Your model and hosting rules narrow the agents you can use, and your agents narrow the harnesses that install.',
  },
  {
    title: 'Swap a shelf, keep the rest',
    body: 'A portable harness outlives a change of agent. A model change should not rewrite your process.',
  },
];
