/**
 * Content for the Solution Design Protocol guide. Stage behaviour follows the canonical design
 * skill (skills/implementation-harness/canonical/skills/design/references/); the authentication
 * example is illustrative, as in the source article.
 */

export const ARTICLE_URL =
  'https://medium.com/@antonio.merkulov/learning-to-develop-with-ai-the-solution-design-protocol-ccd5eb139c21';

export type Movement = { id: string; name: string };

export const MOVEMENTS: Movement[] = [
  { id: 'establish', name: 'Establish what we know' },
  { id: 'decide', name: 'Decide and specify' },
  { id: 'approve', name: 'Approve and publish' },
];

export type Stage = {
  id: string;
  name: string;
  movement: Movement['id'];
  /** What the stage leaves behind. */
  artifact: string;
  agent: string[];
  you: string;
};

export const STAGES: Stage[] = [
  {
    id: 'context-gathering',
    name: 'Context Gathering',
    movement: 'establish',
    artifact: 'design/Report.md',
    agent: [
      'Reads the ticket, its requirements and the architecture docs',
      'Records the evidence it found',
      'Decides whether the design is project-level or product-level',
    ],
    you: 'Make sure it is looking at the right problem in the right system.',
  },
  {
    id: 'ceremony',
    name: 'Ceremony',
    movement: 'establish',
    artifact: 'Ticket status · branch',
    agent: ['Moves the ticket on the tracker', 'Prepares the branch the way your team does'],
    you: 'Check the workspace follows your team’s conventions.',
  },
  {
    id: 'frame',
    name: 'Frame',
    movement: 'decide',
    artifact: 'design/00 Frame.md',
    agent: [
      'Writes the problem, success criteria, boundaries and constraints',
      'Proposes criteria you missed, labelled [proposed]',
      'Splits the design when it holds several independent decisions',
    ],
    you: 'Challenge the problem statement and accept or reject each proposed criterion.',
  },
  {
    id: 'research',
    name: 'Research',
    movement: 'decide',
    artifact: 'design/01 Research.md',
    agent: [
      'Finds 3 to 5 distinct options, with industry references',
      'Includes a minimal-change option and an industry-standard one',
      'Tags open questions as Viability or Evaluation-input',
      'Makes no recommendation',
    ],
    you: 'Check the options really differ and assumptions are not dressed up as facts.',
  },
  {
    id: 'evaluate',
    name: 'Evaluate',
    movement: 'decide',
    artifact: 'design/02 Evaluate.md',
    agent: [
      'Scores every option against the agreed criteria',
      'Rates Well-Architected pillars, integration complexity and vendor lock-in',
      'Recommends one option and names the assumption that would overturn it',
    ],
    you: 'Own the decision and the trade-offs that come with it.',
  },
  {
    id: 'solution',
    name: 'Solution',
    movement: 'decide',
    artifact: 'solution/ Architecture · Design · Stack · Efforts',
    agent: [
      'Writes only the artifacts this design needs',
      'Calls an extra architect review when boundaries or contracts change',
      'Runs the Well-Architected and quality gates',
      'Drafts the work breakdown with an empty Estimate column',
    ],
    you: 'Fill in the estimates and confirm the solution can be built as written.',
  },
  {
    id: 'review-gate',
    name: 'Review Gate',
    movement: 'approve',
    artifact: 'Draft MR · session paused',
    agent: ['Suggests the MR title and body', 'Records the approver and pauses the session'],
    you: 'Open the MR. A named reviewer approves outside the AI conversation.',
  },
  {
    id: 'address-feedback',
    name: 'Address Feedback',
    movement: 'approve',
    artifact: 'Approved, reworked or declined',
    agent: [
      'Reads the review outcome',
      'Sends each concern back to the stage that has to change',
      'Loops until the design is approved or declined',
    ],
    you: 'Make sure approval means real agreement, not a formality.',
  },
  {
    id: 'publish',
    name: 'Publish',
    movement: 'approve',
    artifact: 'Permanent architecture docs',
    agent: [
      'The architect agent finds every doc the solution affects',
      'The docs writer updates them and the architect checks consistency',
    ],
    you: 'Review the doc changes like any other diff.',
  },
  {
    id: 'completion',
    name: 'Completion',
    movement: 'approve',
    artifact: 'Archived design · implementation tickets',
    agent: [
      'Finalises the report and archives the design as approved or declined',
      'Syncs the tracker',
      'Drafts one implementation ticket per work item',
    ],
    you: 'Decide whether the tickets get published.',
  },
];

export const USE_DESIGN_WHEN = [
  'Several architectural approaches are possible',
  'A new system, component or integration comes in',
  'Security, reliability, performance or cost shift noticeably',
  'The change spans teams or several iterations',
  'The team is unsure how to build it',
  'The decision will be hard to undo',
];

export const SKIP_DESIGN_WHEN = [
  'Changing a button colour',
  'Fixing a well-understood bug',
  'A change inside existing boundaries',
];

/** The questions an agent-first run skips; from the article's opening story. */
export const SKIPPED_QUESTIONS = [
  'What problem are we solving?',
  'What identity infrastructure already exists?',
  'Which alternatives did we consider?',
  'Who runs it, and what does it cost?',
  'How do current users migrate?',
];

/** The same questions, answered before the design-first run writes code. */
export const ANSWERED_QUESTIONS = [
  'Problem framed and agreed',
  'Existing identity reviewed',
  'Four options compared',
  'Operations and cost weighed',
  'Migration planned',
];

export type Mark = 'good' | 'warn' | 'bad';

export type Option = { name: string; tag?: string };

/** Illustrative: authentication for enterprise customers. */
export const OPTIONS: Option[] = [
  { name: 'Extend existing auth', tag: 'Minimal change' },
  { name: 'Managed identity service', tag: 'Industry standard' },
  { name: 'Self-hosted identity provider' },
  { name: 'Enterprise identity platform' },
];

export type Criterion = {
  name: string;
  /** A ❌ on a must-have criterion rules the option out. */
  must?: boolean;
  marks: Mark[];
};

export const CRITERIA: Criterion[] = [
  { name: 'Existing users keep working', marks: ['good', 'good', 'warn', 'warn'] },
  {
    name: 'Federates with enterprise identity providers',
    must: true,
    marks: ['bad', 'good', 'good', 'good'],
  },
  { name: 'Operational effort', marks: ['warn', 'good', 'bad', 'good'] },
  { name: 'Vendor lock-in', marks: ['good', 'warn', 'good', 'warn'] },
];

/** The assumption the reader can flip: managed service only fails once residency is required. */
export const RESIDENCY = {
  name: 'Data stays in the customer’s region',
  required: ['good', 'bad', 'good', 'good'] as Mark[],
  optional: ['good', 'good', 'good', 'good'] as Mark[],
};

export const VIABILITY_QUESTION = 'Does security policy allow an external identity provider?';
export const EVALUATION_QUESTION = 'How many monthly active users do we expect?';

/** Address Feedback sends each kind of concern back to the stage that must change. */
export const FEEDBACK_ROUTES = [
  { concern: 'Scope is wrong', stage: 'Frame' },
  { concern: 'An option is missing', stage: 'Research' },
  { concern: 'The recommendation is wrong', stage: 'Evaluate' },
  { concern: 'The architecture is wrong', stage: 'Solution' },
];

export const DESIGN_FOLDER = ['Report.md', '00 Frame.md', '01 Research.md', '02 Evaluate.md'];
export const DESIGN_NOISE = ['5 options', 'rejected ideas', 'open questions', 'pros and cons'];
export const SOLUTION_FOLDER = ['Architecture.md', 'Design.md', 'Stack.md', 'Efforts.md'];

/** Illustrative work breakdown, as the agent hands it over: the estimates are left blank. */
export const WORK_ITEMS = [
  'Identity integration',
  'Backend authorization',
  'Frontend authentication',
  'Operational configuration',
];

/** What to ask of each artifact, in the order they arrive. */
export const REVIEW_QUESTIONS = [
  { file: '00 Frame.md', question: 'Are we solving the right problem?' },
  { file: '01 Research.md', question: 'Are the options and evidence enough?' },
  { file: '02 Evaluate.md', question: 'Do the recommendation and trade-offs hold?' },
  { file: 'solution/', question: 'Can a team build this as written?' },
  { file: 'Report.md', question: 'What is still open?' },
];

/** Where a correction lands, from cheapest to most expensive. Conceptual, not measured. */
export const CORRECTION_COST = [
  'Frame',
  'Research',
  'Evaluate',
  'Solution',
  'Review',
  'Build',
  'Production',
];

export const TAKEAWAYS = [
  {
    title: 'Faster code raises the stakes',
    body: 'The quicker you can build a decision, the more it matters that the decision is right.',
  },
  {
    title: 'Explore before you judge',
    body: 'Research lists options and Evaluate picks one, so an early favourite can’t steer the evidence.',
  },
  {
    title: 'Make the recommendation falsifiable',
    body: 'Name the assumption that would overturn it, so the team knows when to revisit it.',
  },
  {
    title: 'Keep the debate out of the spec',
    body: 'design/ holds the history and solution/ holds only what was decided.',
  },
  {
    title: 'Delegate the work, keep the responsibility',
    body: 'AI drafts, compares and documents. People frame, decide, estimate and approve.',
  },
];
