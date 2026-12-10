/**
 * Fit for purpose: the seven levels of system design, each added only when the one before it
 * runs out. Node and edge geometry is in the 960 × 400 viewBox of SystemDesignLevels.
 */

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Level = {
  id: LevelId;
  name: string;
  /** Illustrative figure shown over the diagram. */
  metric: { value: string; label: string };
  adds: string;
  costs: string;
  /** The signal that this level is needed. */
  when: string;
};

export const LEVELS: Level[] = [
  {
    id: 1,
    name: 'One server',
    metric: { value: '1', label: 'machine' },
    adds: 'Code, database and files on one machine. One thing to deploy, one thing to watch.',
    costs: 'Everything shares one CPU. When one part is busy, every part slows down.',
    when: 'Day one. You have an idea and the first few users.',
  },
  {
    id: 2,
    name: 'Database',
    metric: { value: '2', label: 'machines' },
    adds: 'The database moves to its own machine, sized for storage, not for requests.',
    costs: 'A network hop on every query, and a second machine to run and back up.',
    when: 'The app and the database slow each other down on one machine.',
  },
  {
    id: 3,
    name: 'Load balancer',
    metric: { value: '×5', label: 'app copies' },
    adds: 'Several copies of the app behind a load balancer that sends each request to the least busy one.',
    costs:
      'The app must keep no state of its own. Sessions move out and deploys roll across copies.',
    when: 'One server is at capacity, or its failure takes the whole site down.',
  },
  {
    id: 4,
    name: 'Cache',
    metric: { value: '< 1 ms', label: 'typical read' },
    adds: 'An in-memory cache in front of the database. Repeat reads never reach it.',
    costs: 'Stale data, and rules for when each entry expires. Invalidation is now your job.',
    when: 'Every copy reads the same popular data from the database again and again.',
  },
  {
    id: 5,
    name: 'Queue',
    metric: { value: '0 s', label: 'user waits for jobs' },
    adds: 'A queue and background workers. The app answers at once and the job runs later.',
    costs: 'Retries, ordering and failed jobs, all running where nobody is watching.',
    when: 'Slow jobs, such as sending email or resizing a photo, keep the user waiting.',
  },
  {
    id: 6,
    name: 'CDN',
    metric: { value: '100s', label: 'edge cities' },
    adds: 'Copies of static content in cities close to the users.',
    costs: 'Purging old copies, versioned asset names and one more vendor.',
    when: 'Users far away wait while every image and script crosses the world.',
  },
  {
    id: 7,
    name: 'Replicas + shards',
    metric: { value: '½', label: 'the data per shard' },
    adds: 'Read replicas take the reads; shards split the data by key, A to M and N to Z.',
    costs: 'Replication lag, queries across shards, rebalancing. The hardest level to undo.',
    when: 'One database can no longer hold the data or serve the reads, even with a cache.',
  },
];

export type NodeId =
  | 'user'
  | 'cdn'
  | 'lb'
  | 'tier'
  | 'app0'
  | 'app1'
  | 'app2'
  | 'app3'
  | 'app4'
  | 'cache'
  | 'db'
  | 'queue'
  | 'worker'
  | 'replica1'
  | 'replica2';

export type DiagramNode = {
  id: NodeId;
  /** First level the node is part of the system. */
  from: LevelId;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Label per level, from the first level it applies to. */
  label: [LevelId, string][];
  sub?: [LevelId, string][];
  /** A grouping frame, drawn behind the nodes, never as a ghost. */
  group?: boolean;
};

export const NODES: DiagramNode[] = [
  { id: 'user', from: 1, x: 24, y: 180, w: 96, h: 60, label: [[1, 'Your user']] },
  {
    id: 'cdn',
    from: 6,
    x: 156,
    y: 180,
    w: 100,
    h: 60,
    label: [[1, 'CDN']],
    sub: [[1, 'edge copies']],
  },
  {
    id: 'lb',
    from: 3,
    x: 292,
    y: 180,
    w: 120,
    h: 60,
    label: [[1, 'Load balancer']],
    sub: [[1, 'least busy']],
  },
  { id: 'tier', from: 3, x: 444, y: 56, w: 152, h: 308, label: [[1, 'App ×5']], group: true },
  {
    id: 'app0',
    from: 1,
    x: 460,
    y: 186,
    w: 120,
    h: 48,
    label: [
      [1, 'Server'],
      [2, 'App server'],
      [3, 'App'],
    ],
    sub: [
      [1, 'code · db · files'],
      [2, 'code · files'],
      [3, 'copy 1'],
    ],
  },
  { id: 'app1', from: 3, x: 460, y: 74, w: 120, h: 48, label: [[1, 'App']], sub: [[1, 'copy 2']] },
  { id: 'app2', from: 3, x: 460, y: 130, w: 120, h: 48, label: [[1, 'App']], sub: [[1, 'copy 3']] },
  { id: 'app3', from: 3, x: 460, y: 242, w: 120, h: 48, label: [[1, 'App']], sub: [[1, 'copy 4']] },
  { id: 'app4', from: 3, x: 460, y: 298, w: 120, h: 48, label: [[1, 'App']], sub: [[1, 'copy 5']] },
  {
    id: 'cache',
    from: 4,
    x: 652,
    y: 56,
    w: 128,
    h: 56,
    label: [[1, 'Cache']],
    sub: [[1, 'in memory']],
  },
  {
    id: 'db',
    from: 2,
    x: 652,
    y: 182,
    w: 128,
    h: 56,
    label: [
      [1, 'Database'],
      [7, 'Primary'],
    ],
    sub: [
      [1, 'own machine'],
      [7, 'writes · A–M | N–Z'],
    ],
  },
  {
    id: 'queue',
    from: 5,
    x: 652,
    y: 308,
    w: 128,
    h: 56,
    label: [[1, 'Queue']],
    sub: [[1, 'email · resize']],
  },
  {
    id: 'worker',
    from: 5,
    x: 816,
    y: 308,
    w: 120,
    h: 56,
    label: [[1, 'Worker']],
    sub: [[1, 'in the background']],
  },
  {
    id: 'replica1',
    from: 7,
    x: 816,
    y: 138,
    w: 120,
    h: 48,
    label: [[1, 'Replica']],
    sub: [[1, 'reads']],
  },
  {
    id: 'replica2',
    from: 7,
    x: 816,
    y: 234,
    w: 120,
    h: 48,
    label: [[1, 'Replica']],
    sub: [[1, 'reads']],
  },
];

export type DiagramEdge = {
  from: NodeId;
  to: NodeId;
  /** Levels the edge is drawn on, inclusive. */
  levels: [LevelId, LevelId];
};

export const EDGES: DiagramEdge[] = [
  { from: 'user', to: 'app0', levels: [1, 2] },
  { from: 'user', to: 'lb', levels: [3, 5] },
  { from: 'user', to: 'cdn', levels: [6, 7] },
  { from: 'cdn', to: 'lb', levels: [6, 7] },
  { from: 'lb', to: 'app0', levels: [3, 7] },
  { from: 'lb', to: 'app1', levels: [3, 7] },
  { from: 'lb', to: 'app2', levels: [3, 7] },
  { from: 'lb', to: 'app3', levels: [3, 7] },
  { from: 'lb', to: 'app4', levels: [3, 7] },
  { from: 'app0', to: 'db', levels: [2, 2] },
  { from: 'tier', to: 'db', levels: [3, 7] },
  { from: 'tier', to: 'cache', levels: [4, 7] },
  { from: 'tier', to: 'queue', levels: [5, 7] },
  { from: 'queue', to: 'worker', levels: [5, 7] },
  { from: 'db', to: 'replica1', levels: [7, 7] },
  { from: 'db', to: 'replica2', levels: [7, 7] },
];

/** The value of a per-level label at a level: the last entry at or below it. */
export function atLevel(
  entries: [LevelId, string][] | undefined,
  level: LevelId
): string | undefined {
  return entries?.filter(([l]) => l <= level).at(-1)?.[1];
}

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

export type CloudLevel = {
  id: number;
  name: string;
  /** Where the work runs at this level. */
  where: 'ground' | 'cloud';
  adds: string;
  costs: string;
  /** The shift this level asks of people, before it asks anything of the tools. */
  people: string;
  when: string;
};

/**
 * From the ground to cloud agents: the same rule as the system design levels, applied to AI
 * delivery. Five levels on the ground, one in the cloud, each added when the one before runs out.
 */
export const CLOUD_LEVELS: CloudLevel[] = [
  {
    id: 1,
    name: 'One engineer, one agent',
    where: 'ground',
    adds: 'A coding agent in the terminal or IDE, on the engineer’s own machine.',
    costs: 'Results live in one head and one chat history. Nobody else can repeat them.',
    people: 'Curiosity. The engineer still writes most of the code and checks every line.',
    when: 'Day one. An engineer wants to try a coding agent on real work.',
  },
  {
    id: 2,
    name: 'Context in the repo',
    where: 'ground',
    adds: 'Conventions, architecture and decisions in versioned files the agent reads first.',
    costs: 'Docs to keep current. A stale context file misleads the agent with confidence.',
    people: 'Context becomes a team asset. Writing it down is now part of the job.',
    when: 'A second engineer joins, and every session explains the project again.',
  },
  {
    id: 3,
    name: 'Governed lifecycle',
    where: 'ground',
    adds: 'One lifecycle from ticket to merge request, with a named person signing off each stage.',
    costs: 'Ceremony. The first tasks feel slower than just asking the agent.',
    people: 'The work moves from writing code to planning it and reviewing it.',
    when: 'The results depend on who is at the keyboard, and nobody can say what was reviewed.',
  },
  {
    id: 4,
    name: 'Measured runs',
    where: 'ground',
    adds: 'A record of every run, a few numbers per stage, and a loop that turns friction into fixes.',
    costs: 'The discipline to record, and time each week to read the record.',
    people: 'Friction is reported, not hidden. The retro looks at data, not at people.',
    when: 'The same friction comes back each week, and nobody knows which gates catch problems.',
  },
  {
    id: 5,
    name: 'Rules instead of reviews',
    where: 'ground',
    adds: 'Routine steps that approve themselves against conditions agreed in advance.',
    costs: 'Trust in the record. A rule that drifts lets a problem through quietly.',
    people: 'Letting go of control, step by step, on evidence rather than on hope.',
    when: 'People approve routine steps that never fail, and their reviews turn into rubber stamps.',
  },
  {
    id: 6,
    name: 'Cloud agents',
    where: 'cloud',
    adds: 'Agents in the cloud that run the flow on a ticket or a schedule and open a merge request for people to review.',
    costs: 'Sandboxes, secrets, spend limits and logs you can audit. The hardest level to undo.',
    people: 'Engineers own flows, not tasks. Roles, reviews and on-call change with them.',
    when: 'A flow has run on the ground many times, its routine steps approve themselves, and it still waits for someone to start it.',
  },
];

/** What the three ladders share: the conclusion of the page. */
export const TAKEAWAYS = [
  {
    title: 'Cloud agents are the last level, not the first',
    body: 'A flow nobody has run on the ground has nothing to run in the cloud. Start with one engineer and one agent.',
  },
  {
    title: 'Move a flow, not a team',
    body: 'Only a flow with a record moves up. The rest of the team’s work stays where it is until its own record is ready.',
  },
  {
    title: 'People change before the tools do',
    body: 'Every level asks for a new habit first: writing context down, signing off, reporting friction, letting go. Plan that change as carefully as the technical one.',
  },
  {
    title: 'Keep a way back',
    body: 'Any flow can come back to the ground when its record turns. A level you cannot leave is a level you added too early.',
  },
];
