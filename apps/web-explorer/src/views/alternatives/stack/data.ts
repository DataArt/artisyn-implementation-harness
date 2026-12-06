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
  /** The tool's own site; the chip opens it in a new tab. */
  url?: string;
};

/** A labelled cluster of chips inside a shelf; an unlabelled group renders as a plain row. */
export type ShelfGroup = {
  label?: string;
  note?: string;
  brands: Brand[];
};

export type Shelf = {
  id: 'harness' | 'agent' | 'access' | 'model';
  name: string;
  /** The one question this shelf answers. */
  question: string;
  what: string;
  groups: ShelfGroup[];
};

export const SHELVES: Shelf[] = [
  {
    id: 'harness',
    name: 'Engineering harness',
    question: 'How does the team work?',
    what: 'Lifecycle, skills, review gates, conventions and docs, installed into an agent.',
    groups: [
      {
        brands: [
          { name: 'Implementation Harness', self: true },
          { name: 'Superpowers', vs: 'superpowers' },
          { name: 'GitHub Spec Kit', vs: 'spec-kit' },
          { name: 'BMAD Method', vs: 'bmad-method' },
          { name: 'AI-DLC Workflows', vs: 'aidlc-workflows' },
          { name: 'OpenSpec', vs: 'openspec' },
          { name: 'Kiro specs', vs: 'kiro', note: 'built into Kiro' },
        ],
      },
    ],
  },
  {
    id: 'agent',
    name: 'Coding agent',
    question: 'Who runs the loop?',
    what: 'The runtime around a model: reads files, runs commands, edits code, calls tools.',
    groups: [
      {
        label: 'From model and platform vendors',
        brands: [
          { name: 'Claude Code', url: 'https://claude.com/product/claude-code', supported: true },
          { name: 'Codex', url: 'https://openai.com/codex/', supported: true },
          { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', supported: true },
          { name: 'Gemini CLI', url: 'https://github.com/google-gemini/gemini-cli' },
          { name: 'Cursor Agent', url: 'https://cursor.com/cli' },
          { name: 'Antigravity', url: 'https://antigravity.google/', note: 'Google' },
          { name: 'Kiro CLI', url: 'https://kiro.dev/cli/', note: 'AWS' },
          { name: 'Junie', url: 'https://junie.jetbrains.com/', note: 'JetBrains' },
        ],
      },
      {
        label: 'Independent and open source',
        brands: [
          { name: 'Amp', url: 'https://ampcode.com/' },
          { name: 'Cline', url: 'https://cline.bot/' },
          { name: 'Roo Code', url: 'https://github.com/RooCodeInc/Roo-Code' },
          { name: 'Kilo Code', url: 'https://github.com/Kilo-Org/kilocode' },
          { name: 'OpenCode', url: 'https://opencode.ai/' },
          { name: 'Goose', url: 'https://block.github.io/goose/' },
          { name: 'Aider', url: 'https://aider.chat/' },
          { name: 'Pi', url: 'https://github.com/earendil-works/pi', note: 'minimal, extensible' },
        ],
      },
      {
        label: 'Runs in the cloud',
        note: 'You assign a task and get back a pull request. Claude Code, Codex, Copilot and Cursor run here too.',
        brands: [
          { name: 'Devin', url: 'https://devin.ai/' },
          { name: 'Jules', url: 'https://jules.google/', note: 'Google' },
          { name: 'Factory', url: 'https://factory.com/' },
          { name: 'OpenHands', url: 'https://www.openhands.dev/', note: 'open source' },
          { name: 'Ona', url: 'https://ona.com/' },
        ],
      },
    ],
  },
  {
    id: 'access',
    name: 'Model access',
    question: 'Where does the model run?',
    what: 'Hosting, billing, data residency and quotas.',
    groups: [
      {
        label: 'Direct from the lab',
        note: "New models first, on the lab's own terms.",
        brands: [
          { name: 'Anthropic API', url: 'https://platform.claude.com/docs/en/api/overview' },
          { name: 'OpenAI API', url: 'https://platform.openai.com/docs/overview' },
          { name: 'Google AI Studio', url: 'https://aistudio.google.com/' },
        ],
      },
      {
        label: 'Cloud platform',
        note: 'Your existing cloud contract, data residency and enterprise controls.',
        brands: [
          { name: 'Amazon Bedrock', url: 'https://aws.amazon.com/bedrock/' },
          {
            name: 'Google Vertex AI',
            url: 'https://docs.cloud.google.com/gemini-enterprise-agent-platform/models',
          },
          {
            name: 'Azure OpenAI',
            url: 'https://azure.microsoft.com/en-us/products/ai-foundry/models/openai/',
          },
        ],
      },
      {
        label: 'Router or gateway',
        note: 'Sits in front of the hosts: one key, many models, fallback and spend limits.',
        brands: [
          { name: 'OpenRouter', url: 'https://openrouter.ai/docs/quickstart' },
          { name: 'LiteLLM', url: 'https://docs.litellm.ai/docs/simple_proxy' },
          { name: 'Portkey', url: 'https://portkey.ai/' },
          { name: 'Cloudflare AI Gateway', url: 'https://developers.cloudflare.com/ai-gateway/' },
        ],
      },
      {
        label: 'Local',
        note: 'Nothing leaves the machine.',
        brands: [
          { name: 'Ollama', url: 'https://ollama.com/' },
          { name: 'LM Studio', url: 'https://lmstudio.ai/' },
          { name: 'vLLM', url: 'https://docs.vllm.ai/' },
        ],
      },
    ],
  },
  {
    id: 'model',
    name: 'Model',
    question: 'Who does the reasoning?',
    what: 'The LLM itself. Swappable underneath everything above it.',
    groups: [
      {
        brands: [
          {
            name: 'Claude',
            url: 'https://platform.claude.com/docs/en/models/overview',
            note: 'Anthropic',
          },
          { name: 'GPT', url: 'https://openai.com/gpt-5/', note: 'OpenAI' },
          { name: 'Gemini', url: 'https://deepmind.google/models/gemini/', note: 'Google' },
          { name: 'Grok', url: 'https://x.ai/grok', note: 'xAI' },
          { name: 'Open-weight', note: 'Qwen · DeepSeek · Kimi · GLM · Llama · Mistral' },
        ],
      },
    ],
  },
];

/** Every brand on a shelf, across its groups. */
export const shelfBrands = (s: Shelf): Brand[] => s.groups.flatMap((g) => g.brands);

/** Left rail: where the developer sits. The IDE hosts the agent; it is not a layer of it. */
export const WORKSPACES = {
  title: 'Where you work',
  groups: [
    {
      label: 'Desktop editors',
      note: 'Run the agent as an extension or in the built-in terminal.',
      brands: [
        { name: 'VS Code', url: 'https://code.visualstudio.com/' },
        { name: 'JetBrains', url: 'https://www.jetbrains.com/ides/' },
        { name: 'Visual Studio', url: 'https://visualstudio.microsoft.com/' },
        { name: 'Xcode', url: 'https://developer.apple.com/xcode/' },
        { name: 'Zed', url: 'https://zed.dev/' },
      ],
    },
    {
      label: 'AI-native IDEs',
      note: 'Bundle their own agent.',
      brands: [
        { name: 'Cursor', url: 'https://cursor.com/' },
        { name: 'Windsurf', url: 'https://devin.ai/desktop' },
        { name: 'Kiro', url: 'https://kiro.dev/' },
        { name: 'Antigravity', url: 'https://antigravity.google/' },
        { name: 'Trae', note: 'ByteDance', url: 'https://www.trae.ai/ide' },
        { name: 'Qoder', note: 'Alibaba', url: 'https://qoder.com/' },
        { name: 'Warp', note: 'terminal', url: 'https://www.warp.dev/' },
      ],
    },
    {
      label: 'In the browser',
      note: 'A full workspace on a cloud machine.',
      brands: [
        { name: 'GitHub Codespaces', url: 'https://github.com/features/codespaces' },
        { name: 'Firebase Studio', note: 'Google', url: 'https://firebase.studio/' },
      ],
    },
    {
      label: 'Terminal',
      note: 'Where CLI agents run: Claude Code, Codex, Gemini CLI, Kiro CLI.',
      brands: [
        { name: 'Ghostty', url: 'https://ghostty.org/' },
        { name: 'iTerm2', note: 'macOS', url: 'https://iterm2.com/' },
        { name: 'Windows Terminal', url: 'https://github.com/microsoft/terminal' },
        {
          name: 'tmux',
          note: 'keeps agent sessions alive',
          url: 'https://github.com/tmux/tmux/wiki',
        },
      ],
    },
    {
      label: 'Terminal editors',
      note: 'Edit in the same window as the agent.',
      brands: [
        { name: 'Neovim', url: 'https://neovim.io/' },
        { name: 'Vim', url: 'https://www.vim.org/' },
        { name: 'Emacs', url: 'https://www.gnu.org/software/emacs/' },
        { name: 'Helix', url: 'https://helix-editor.com/' },
      ],
    },
  ] as ShelfGroup[],
};

/** Right rail: context that agents read through MCP. Not a coding layer. */
export const CONTEXT = {
  title: 'Context and tools',
  via: 'read as files or through MCP',
  groups: [
    {
      label: 'Code',
      brands: [
        { name: 'Repositories', note: 'GitHub · GitLab · Bitbucket' },
        { name: 'Library docs', note: 'Context7 · DeepWiki' },
      ],
    },
    {
      label: 'Knowledge',
      brands: [
        { name: 'In the repo', note: 'Markdown docs · LLM wiki · OKF · Obsidian vault' },
        {
          name: 'Glean',
          url: 'https://docs.glean.com/administration/platform/mcp/about',
          note: 'enterprise knowledge · code search',
        },
        { name: 'Confluence', url: 'https://www.atlassian.com/platform/mcp' },
        { name: 'Notion', url: 'https://developers.notion.com/guides/mcp/overview' },
      ],
    },
    {
      label: 'Work',
      brands: [
        { name: 'Jira', url: 'https://www.atlassian.com/platform/mcp' },
        { name: 'Linear', url: 'https://linear.app/docs/mcp' },
        { name: 'GitHub Issues', url: 'https://docs.github.com/en/issues' },
        { name: 'Automations', note: 'n8n · Zapier · Make' },
      ],
    },
    {
      label: 'Design and product',
      brands: [
        {
          name: 'Figma',
          url: 'https://help.figma.com/hc/en-us/articles/32132100833559-Get-started-with-the-Figma-MCP-server',
        },
        { name: 'Slack', url: 'https://docs.slack.dev/ai/slack-mcp-server/' },
      ],
    },
  ] as ShelfGroup[],
  foot: 'Read and called by the agent. Writes no code.',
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
  {
    brand: 'Google',
    cells: [null, 'Gemini CLI · Antigravity · Jules', 'Vertex AI · AI Studio', 'Gemini', null],
  },
  { brand: 'GitHub', cells: ['Spec Kit', 'Copilot', null, null, 'GitHub'] },
  {
    brand: 'AWS',
    cells: ['AI-DLC Workflows · Kiro specs', 'Kiro · Kiro CLI', 'Bedrock', null, null],
  },
  { brand: 'Microsoft', cells: [null, 'VS Code', 'Azure OpenAI', null, null] },
  { brand: 'JetBrains', cells: [null, 'Junie · IntelliJ IDEA', null, 'Mellum', null] },
  { brand: 'xAI', cells: [null, null, 'xAI API', 'Grok', null] },
];

/** The agents the harness installs into today, read off the coding-agent shelf. */
export const INSTALLS_INTO = SHELVES.flatMap(shelfBrands)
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
    body: 'A portable harness outlives a change of agent. A router like OpenRouter makes a model change one line of config. Neither should rewrite your process.',
  },
];
