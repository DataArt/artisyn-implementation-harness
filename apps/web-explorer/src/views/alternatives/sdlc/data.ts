/** The date these readings were checked; the field moves fast, so the page shows it. */
export const AS_OF = { iso: '2026-12-07', label: '7 December 2026' };

/**
 * The AI-native SDLC: how four sources describe the software lifecycle with agents in it, laid
 * over the traditional six stages, then merged into one reading. Each reading cites its source.
 */

/** The traditional six stages every reading is laid over; each has one colour everywhere. */
export const SPINE = ['Plan', 'Design', 'Build', 'Test', 'Deploy', 'Maintain'] as const;

/** First and last spine column a stage covers, zero-based and inclusive. */
export type Span = [number, number];

export type VendorStage = {
  name: string;
  span: Span;
  /** What happens in the stage, in the source's terms. */
  body: string;
  activities?: string[];
  /** The source stages it gathers. */
  from?: string;
};

/** One of the harness's three lifecycles; each runs as one unit, so it spans stages whole. */
export type Lane = {
  command: string;
  name: string;
  span: Span;
  note: string;
};

/** Implementation Harness lifecycles on the spine: Solution Design is Design, Development is the build. */
export const SPINE_LANES: Lane[] = [
  {
    command: '/design',
    name: 'Solution Design',
    span: [1, 1],
    note: 'Frame to Publish, one lifecycle',
  },
  {
    command: '/dev',
    name: 'Development',
    span: [2, 3],
    note: 'Context to merge request, automated tests included',
  },
];

/** Spine columns no harness lifecycle covers, and who covers them instead. */
export const SPINE_GAPS: { span: Span; note: string }[] = [
  { span: [0, 0], note: 'Not in the bundle' },
  { span: [4, 5], note: 'Not in the bundle' },
];

/**
 * The organisational harness: the team's own processes the bundle does not ship. Each one
 * connects to a harness lifecycle; `link` says how.
 */
export type OrgProcess = { span: Span; name: string; body: string; link: string };

export const ORG_SPINE: OrgProcess[] = [
  {
    span: [0, 0],
    name: 'Planning and analysis',
    body: 'Roadmap, backlog, business analysis, estimates.',
    link: 'A ticket starts /design or /dev',
  },
  {
    span: [1, 1],
    name: 'Prototyping and UX',
    body: 'User research, clickable prototypes, the design system.',
    link: 'Mockups feed /design as context',
  },
  {
    span: [3, 3],
    name: 'Manual and acceptance testing',
    body: 'Exploratory QA, UAT, performance and security testing.',
    link: 'Feeds from the /dev test report',
  },
  {
    span: [4, 4],
    name: 'Release and deploy',
    body: 'Release management, change approval, CI/CD, environments.',
    link: 'Starts from the merge request',
  },
  {
    span: [5, 5],
    name: 'Operations and support',
    body: 'Monitoring, incidents, user support.',
    link: 'Incidents come back as tickets, lessons go to /evolve',
  },
];

type Source = {
  org: string;
  title: string;
  url: string;
  /** Byline and date as the source gives them. */
  byline: string;
};

export type Reading = Source & {
  id: string;
  short: string;
  /** Tab label when the title is too long for a tab. */
  tab?: string;
  summary: string;
  stages: VendorStage[];
  /** What runs across the stages: the loop, the gates, the shared artifacts. */
  across: string;
  /** Extra links, such as an open-source implementation. */
  more?: { label: string; url: string }[];
};

export const READINGS: Reading[] = [
  {
    id: 'traditional',
    short: 'Traditional',
    org: 'Traditional',
    title: 'Software development life cycle',
    url: 'https://en.wikipedia.org/wiki/Systems_development_life_cycle',
    byline: 'Industry practice · no single author',
    summary:
      'The cycle the other readings start from and bend. People do every stage: waterfall runs it once, agile runs it every sprint.',
    stages: [
      {
        name: 'Plan',
        span: [0, 0],
        body: 'Requirements, scope, feasibility and estimates, agreed with the business.',
      },
      {
        name: 'Design',
        span: [1, 1],
        body: 'Architecture and detailed design, written up and reviewed before code.',
      },
      {
        name: 'Build',
        span: [2, 2],
        body: 'Developers write the code against the design.',
      },
      {
        name: 'Test',
        span: [3, 3],
        body: 'QA checks the build against the requirements.',
      },
      {
        name: 'Deploy',
        span: [4, 4],
        body: 'The release goes to production, often on a schedule.',
      },
      {
        name: 'Maintain',
        span: [5, 5],
        body: 'Fix defects, handle change requests, keep the system running.',
      },
    ],
    across:
      'Handoffs are documents and meetings between roles. What production teaches reaches the next plan slowly.',
  },
  {
    id: 'anthropic',
    short: 'Anthropic',
    org: 'Anthropic',
    title: 'The AI-native SDLC playbook',
    url: 'https://claude.com/blog/the-ai-native-sdlc-playbook',
    byline: 'Louis Claxton · 21 August 2026',
    summary:
      'Coding agents made implementation fast, so the process around it is the bottleneck. Six stages, each leaving a file in git that the next one reads.',
    stages: [
      {
        name: 'Plan',
        span: [0, 0],
        body: 'Intent is written once, as intent.md. The product owner corrects it before it is committed.',
      },
      {
        name: 'Design',
        span: [1, 1],
        body: 'Requirements and design in one session. The agent writes spec.md; the product owner reviews it.',
      },
      {
        name: 'Build',
        span: [2, 2],
        body: 'Nothing is built without an accepted plan.md. Higher-risk changes get a tech lead.',
      },
      {
        name: 'Test',
        span: [3, 3],
        body: 'Evals run while the code is written. Each session checks its own work first.',
      },
      {
        name: 'Deploy',
        span: [4, 4],
        body: 'The agent does everything up to the production gate and nothing past it.',
      },
      {
        name: 'Maintain',
        span: [5, 5],
        body: 'Agents watch control bands in production. A breach becomes the next intent.md.',
      },
    ],
    across:
      'A loop, not a line. Hooks act as approval gates, the commit history is the audit trail, and people stay accountable for every judgment call.',
  },
  {
    id: 'openai',
    short: 'OpenAI',
    org: 'OpenAI',
    title: 'Building an AI-native engineering team',
    url: 'https://learn.chatgpt.com/guides/build-ai-native-engineering-team',
    byline: 'OpenAI · Codex guide',
    summary:
      'A stage-by-stage guide for engineering leaders: for each stage, what to hand to the agent and what engineers keep.',
    stages: [
      {
        name: 'Plan',
        span: [0, 0],
        body: 'Agents check feasibility and map features to the code. People own priorities.',
      },
      {
        name: 'Design',
        span: [1, 1],
        body: 'Agents scaffold and turn mockups into components. People own the design system.',
      },
      {
        name: 'Build',
        span: [2, 2],
        body: 'Agents draft first passes from a PLAN.md. Engineers own new abstractions.',
      },
      {
        name: 'Document',
        span: [2, 3],
        body: 'Agents keep low-risk docs current. Engineers own the documentation strategy.',
      },
      {
        name: 'Test',
        span: [3, 3],
        body: 'Agents draft tests. Engineers check for stubs and own coverage.',
      },
      {
        name: 'Review',
        span: [3, 3],
        body: 'Agents do the first review. Engineers own what reaches production.',
      },
      {
        name: 'Deploy & Maintain',
        span: [4, 5],
        body: 'Agents read logs, spot anomalies and propose hotfixes. Engineers sign off.',
      },
    ],
    across:
      'AGENTS.md carries the standing rules. Agents run tests and linters in their own loop, and evals against reviewed PRs measure the agent.',
    more: [
      {
        label: 'PDF edition',
        url: 'https://cdn.openai.com/business-guides-and-resources/building-an-ai-native-engineering-team.pdf',
      },
    ],
  },
  {
    id: 'aws',
    short: 'AWS',
    org: 'AWS',
    title: 'AI-DLC Workflows: phases and stages',
    url: 'https://awslabs.github.io/aidlc-workflows/guide/04-phases-and-stages/',
    byline: 'awslabs · AI-DLC Workflows guide',
    summary:
      'Five phases and 33 stages, sized to the work: a proof of concept runs one Ideation stage, an enterprise feature runs them all. Every stage ends with a human approval gate.',
    stages: [
      {
        name: 'Ideation',
        span: [0, 0],
        body: 'Intent, feasibility, scope, team and rough mockups, then approval to proceed.',
      },
      {
        name: 'Inception',
        span: [0, 1],
        body: 'Read the existing code, elicit requirements and stories, design the domain, split the work into units and plan delivery.',
      },
      {
        name: 'Construction',
        span: [2, 3],
        body: 'Per unit of work: functional and NFR design, then code. Build, test and CI close it, in reviewable slices.',
      },
      {
        name: 'Operation',
        span: [4, 5],
        body: 'Deployment pipeline, environments, observability, incident response, then feedback and optimization. All optional.',
      },
    ],
    across:
      'Verification gates between phases, an approval gate after every stage, and a feedback loop from Feedback & Optimization back to Ideation. Phase 0, Initialization, sets up the workspace.',
    more: [
      {
        label: 'Original AI-DLC post (31 July 2025)',
        url: 'https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/',
      },
      { label: 'AI-DLC Workflows on GitHub', url: 'https://github.com/awslabs/aidlc-workflows' },
    ],
  },
  {
    id: 'slalom',
    short: 'Slalom',
    tab: 'AI-PDLC',
    org: 'Slalom',
    title: 'AI transformation across the product development lifecycle (PDLC)',
    url: 'https://www.slalom.com/us/en/blog/data-ai/-ai-transformation-across-pdlc',
    byline: 'Roxy Rabe · 28 July 2026',
    summary:
      'A product lifecycle, not a software one. Most of its weight sits before Plan, where the six-stage grid has no room: Explore and Identify share one column.',
    stages: [
      {
        name: 'Explore',
        span: [0, 0],
        body: 'The right problems: which business problem, and what hypothesis of value.',
      },
      {
        name: 'Identify',
        span: [0, 0],
        body: 'The right opportunities: which are worth funding, and where AI fits.',
      },
      {
        name: 'Test/Design',
        span: [1, 1],
        body: 'The right solution: prototype, test, prove the value, change the workflow.',
      },
      {
        name: 'Deliver',
        span: [2, 4],
        body: 'Prioritize, engineer and deploy, then scale it.',
      },
      {
        name: 'Optimize',
        span: [5, 5],
        body: 'Monitor adoption and outcomes. What is learned feeds the next plan.',
      },
    ],
    across:
      'Not a one-way path to release but an infinity loop: one side optimizes for value, the other for outcomes. Governance and learning run all the way round.',
  },
];

/**
 * The merged reading: four stages instead of six. AI widens ideation enough to reach a spec ready
 * for construction, so Plan and Design become one stage with no handoff. Build and Test stay one
 * loop, since no one writes code without bugs yet. Deploy and Maintain are different operations
 * processes, so they stay apart.
 */
export const MERGED: VendorStage[] = [
  {
    name: 'Ideation',
    span: [0, 1],
    body: 'AI widens the options: research and prototypes, up to a spec ready for construction. No handoff between analyst, designer and architect.',
    activities: ['Problem', 'Prototypes', 'Requirements', 'Architecture', 'Spec'],
    from: 'Anthropic Plan, Design · OpenAI Plan, Design · AWS Ideation, Inception · Slalom Explore to Test/Design',
  },
  {
    name: 'Construction',
    span: [2, 3],
    body: 'Code and tests in one loop: the agent writes, runs and fixes tests before a person reviews. No one writes code without bugs yet.',
    activities: ['Implement', 'Test', 'Review', 'Document'],
    from: 'Anthropic Build, Test · OpenAI Build to Review · AWS Construction · Slalom Deliver',
  },
  {
    name: 'Deploy',
    span: [4, 4],
    body: 'An operations process of its own: pipelines, environments, release approval.',
    activities: ['Pipeline', 'Environments', 'Release'],
    from: 'Anthropic Deploy · OpenAI Deploy & Maintain · AWS Operation',
  },
  {
    name: 'Maintain',
    span: [5, 5],
    body: 'A different operations process: watch production, handle incidents, feed the next ideation.',
    activities: ['Monitor', 'Incidents', 'Feedback'],
    from: 'Anthropic Maintain · OpenAI Deploy & Maintain · AWS Operation · Slalom Optimize',
  },
];

/** Harness lifecycles on the merged stages, at the same columns as every other tab. */
export const MERGED_LANES: Lane[] = [
  {
    command: '/design',
    name: 'Solution Design',
    span: [1, 1],
    note: 'Frame to Publish: the spec construction starts from',
  },
  {
    command: '/dev',
    name: 'Development',
    span: [2, 3],
    note: 'Context to merge request, automated tests included',
  },
];

export const ORG_MERGED: OrgProcess[] = [
  {
    span: [0, 1],
    name: 'Strategy and discovery',
    body: 'Business case, user research, prototypes with your own tools.',
    link: 'Becomes the ticket; findings feed /design',
  },
  {
    span: [3, 3],
    name: 'Manual and acceptance testing',
    body: 'Exploratory QA, UAT, performance and security testing.',
    link: 'Feeds from the /dev test report',
  },
  {
    span: [4, 4],
    name: 'Release and deploy',
    body: 'Release management, change approval, CI/CD, environments.',
    link: 'Starts from the merge request',
  },
  {
    span: [5, 5],
    name: 'Operations and support',
    body: 'Monitoring, incidents, user support.',
    link: 'Incidents come back as tickets, lessons go to /evolve',
  },
];

export const GOVERNANCE = {
  name: 'Continuous governance and verification',
  harness: ['/x-ray', '/war', '/where-we-are', 'approval gates'],
};

export const FEEDBACK = {
  name: 'Feedback, learning and evolution',
  harness: { command: '/evolve', name: 'Evolution' },
};

/**
 * Delegate, review, own: OpenAI's split of the work, and the line every reading draws in its own
 * words. The step text is our paraphrase; `quote` is OpenAI's own sentence.
 */
export const DRO = {
  intro:
    'Agents surface the context that used to take meetings: dependencies, edge cases and open questions show up front, so teams decide faster and spend more time on the feature itself.',
  steps: [
    {
      id: 'delegate',
      name: 'Delegate',
      who: 'Agent',
      body: 'Takes the first pass: reads the spec, maps it to the code, finds dependencies, drafts code, tests and docs, and flags what is unclear.',
      harness: 'Every stage of /design and /dev runs as agent work',
    },
    {
      id: 'review',
      name: 'Review',
      who: 'Team',
      body: 'Checks the agent’s work for accuracy and completeness. Sizing the effort and spotting risks that are not obvious still take human judgment.',
      harness: 'A developer sign-off closes each stage',
    },
    {
      id: 'own',
      name: 'Own',
      who: 'People',
      body: 'Keep the strategic calls: priorities, direction, sequencing and tradeoffs. The agent can suggest options, the decision is not its.',
      harness: 'The review-gate approval and the merge request stay with people',
    },
  ],
  quote: 'Final responsibility for planning and product direction stays with the organization.',
  source: {
    label: 'OpenAI, Building an AI-native engineering team',
    url: 'https://learn.chatgpt.com/guides/build-ai-native-engineering-team',
  },
};

/**
 * Adoption path: Randy Shoup's minimum viable architecture says architecture should match the
 * stage of evolution. Anton Merkulov applies the same principle to an organisation's AI
 * capabilities, in four stages along an S-curve. `here` marks where many teams are today,
 * `looksLike` what the stage looks like from inside a team, `actions` what moves a team to the
 * next stage, `color` the stage's hue on the curve and `at`
 * its dot.
 */
export const ADOPTION = {
  steps: [
    {
      name: 'Ideation',
      mode: 'Experiment',
      title: 'Ideation',
      body: 'Explore the opportunities and validate the assumptions.',
      color: '#fde047',
      looksLike: [
        'People try AI tools on their own, in chats and IDE plugins',
        'Demos and proofs of concept, not production code',
        'No shared practice: every engineer prompts differently',
        'Results are anecdotes, not measurements',
        'Plans talk about a future Software Factory',
      ],
      actions: [
        'Pick one real team and one real problem',
        'Agree what success looks like before the pilot starts',
        'Give the team the tools, the licences and the time to learn',
        'Name a technical lead who owns the pilot',
        'Bring delivery managers and tech leads in from day one',
        'Set a time box and a review date for the pilot',
        'Write down the starting numbers: lead time, defects, effort',
      ],
      at: [138, 247],
    },
    {
      name: 'Assisted',
      mode: 'Pilot',
      title: 'AI-assisted engineering',
      body: 'Establish practices that work inside a real engineering team, on real problems.',
      color: '#fb923c',
      looksLike: [
        'One team uses coding agents on real work, every day',
        'Practices form inside the team: prompts, context files, conventions',
        'Engineers review every line the agent writes',
        'The gains are real but depend on who is at the keyboard',
        'Knowledge lives in people’s heads and chat history',
      ],
      actions: [
        'Write down what works: the stages, the roles, who reviews what',
        'Put a person-review gate at the end of each stage',
        'Move the context into the repo: conventions, architecture, decisions',
        'Add quality checks: tests, code review, docs that stay current',
        'Split the work: what the agent drafts, what people review, what people own',
        'Keep a record of every run: what the agent did, what the reviews caught',
        'Run the same workflow on a second kind of task',
      ],
      here: true,
      at: [321, 209],
    },
    {
      name: 'Governed',
      mode: 'Scale',
      title: 'Governed AI workflows',
      body: 'Repeatable processes, explicit responsibilities and quality controls, with a person reviewing at each gate.',
      color: '#a99ff7',
      looksLike: [
        'Every task follows the same lifecycle, from ticket to merge request',
        'Each stage ends with a named person’s sign-off',
        'Context lives in versioned docs the agent reads, not in chat',
        'Quality checks run on every change',
        'Every run leaves a record: what was done, by whom, what was approved',
      ],
      actions: [
        'Measure the runs: lead time, rework, what the reviews catch',
        'Keep the gates that catch problems, drop the ones that never do',
        'Let routine steps auto-approve against conditions set in advance',
        'Package the workflow so a second team can adopt it',
        'Train tech leads to run the workflow without the pilot team',
        'Bring deploy and maintain into the same governed flow',
        'Connect the organisational processes: planning, UAT, release',
      ],
      at: [551, 126],
    },
    {
      name: 'Factory',
      mode: 'Optimize',
      title: 'Software Factory',
      body: 'Industrialize what has been shown to work, across more teams and more of the SDLC.',
      color: '#5eead4',
      looksLike: [
        'Many teams run one governed workflow across most of the SDLC',
        'People spend their time on the decisions and reviews that matter',
        'Gates sit where the record shows they catch problems',
        'What production teaches flows back into the workflow',
        'The workflow itself is measured and improved like a product',
      ],
      actions: [
        'Roll the workflow out to more teams and more of the SDLC',
        'Feed what production teaches back into the workflow',
        'Review the gates on a schedule, not once',
        'Track cost and quality per stage, and tune the slowest',
        'Keep a pilot lane for new tools and models before every team gets them',
      ],
      at: [837, 62],
    },
  ],
  shoup: {
    label: 'Randy Shoup’s Minimum Viable Architecture',
    url: 'https://www2.slideshare.net/RandyShoup/minimum-viable-architecture-good-enough-is-good-enough',
  },
};

/** What the readings share, under different names. */
export const AGREEMENTS = [
  {
    title: 'People own the decisions',
    body: 'Every source keeps priorities, architecture and the production gate with a person.',
  },
  {
    title: 'Artifacts carry the context',
    body: 'intent.md, spec.md, PLAN.md, Units of Work: each stage hands the next a file, not a chat.',
  },
  {
    title: 'Gates, not trust',
    body: 'Hooks, approvals and evals decide when work moves on, and the agent checks itself first.',
  },
  {
    title: 'A loop, not a line',
    body: 'What production teaches flows back as the next intent, story or rule.',
  },
];

/** The names in circulation, none of them settled. */
export const TERMS = [
  {
    term: 'SDLC',
    body: 'The traditional cycle from plan to maintain, written for teams of people.',
  },
  {
    term: 'AI-native SDLC',
    body: 'The same stages with agents inside each one. Anthropic’s and OpenAI’s framing.',
  },
  {
    term: 'AI-DLC',
    body: 'AWS’s name for a lifecycle where AI drives and people decide.',
  },
  {
    term: 'Agentic development',
    body: 'Coding agents running whole tasks in a loop. A way of working, not a lifecycle.',
  },
  {
    term: 'ADLC',
    body: 'Agentic development lifecycle. A community term with no single owner.',
  },
  {
    term: 'Product development',
    body: 'The wider loop: why and what come before how. Slalom calls the AI version AI-PDLC. Most SDLCs start after it.',
    url: 'https://www.slalom.com/us/en/blog/data-ai/-ai-transformation-across-pdlc',
  },
];
