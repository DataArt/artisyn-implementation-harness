# Copy for the four new concept pages (DEV-20261229-JM01, Steps 10–13)

Rules for all four: eyebrow `CONCEPT`; one H1; the first paragraph (right after the H1, in the hero lead) is the definition; vendor-neutral; Implementation Harness is named only in the closing links. Every quote below is verbatim from a source opened on 2026-12-30. External links: `target="_blank" rel="noopener noreferrer"` with the sr-only "(opens in a new tab)" note (use `components/ExtLink` where it fits). End each page with a "Sources" list (source title, author/org, date, link).

---

## Step 10 — `/concepts/harness-engineering/`

- routes.ts title: `Harness engineering: designing the system around a coding agent`
- description: `Harness engineering is the practice of designing everything around the model so a coding agent produces reliable work: instructions, context, tools, workflows and checks.`
- CONCEPTS label: `What is Harness Engineering?` · definition: `Harness engineering is the practice of designing everything around a model so that a coding agent produces reliable work.`
- H1: `What is Harness Engineering?`
- Lead (definition): `Harness engineering is the practice of designing everything around a model so that a coding agent produces reliable work: the instructions it reads, the context it can reach, the tools it may use, the workflow it follows and the checks that judge its output. The model stays the same; the harness decides how much of its ability turns into work you can trust.`

### Where the term came from

`The word took hold in early 2026. In February, OpenAI described how a team built a product with Codex agents writing the code, and summed up the shift in four words:` quote `"Humans steer. Agents execute."` `The team's job became to` quote `"design environments, specify intent, and build feedback loops that allow Codex agents to do reliable work"`. `In April, Birgitta Böckeler of Thoughtworks gave the term its working definition:` quote `"The term harness has emerged as a shorthand to mean everything in an AI agent except the model itself"`.

### What a harness engineer builds

Intro: `Böckeler sorts the parts of a harness into guides, which steer the agent before it acts, and sensors, which observe the result after it acts. Each can be computational (deterministic) or inferential (judged by another model).`
Table (caption "The parts of a harness"), columns Part / Acts / Examples:

- Instructions · before · `A short AGENTS.md or CLAUDE.md that works as a map, skills for recurring tasks`
- Context · before · `Architecture docs, decisions and conventions the agent can find when it needs them`
- Tools · during · `Shell, browser, test runners, the issue tracker, scoped by permission`
- Workflow · during · `Stages with gates: plan, implement, test, document, each with a sign-off`
- Checks · after · `Tests, linters, type checks, structural tests, review by a second agent`
  Then: `OpenAI's team put it plainly:` quote `"give Codex a map, not a 1,000-page instruction manual."`

### How it differs from writing prompts

`A prompt shapes one request. A harness shapes every request the agent makes on the project, and it keeps working when the person who wrote it is not there. Prompting asks for a good answer; harness engineering makes a good answer the likely outcome and a bad one easy to catch.` Link: `Prompt engineering vs context engineering vs harness engineering` → `/concepts/prompt-vs-context-vs-harness-engineering/` (internal).

### Signs a team needs it

List:

- `The agent repeats the same mistake after it was corrected.`
- `Every new session starts with the same long explanation of the project.`
- `Reviews catch problems a test or a linter could have caught first.`
- `Nobody can say which decisions the agent made and which a person approved.`
  Then: `Böckeler's aim for a good harness is a useful test:` quote `"A good harness should not necessarily aim to fully eliminate human input, but to direct it to where our input is most important."`

### Closing links (as-back)

- `What is an AI agent harness?` → `/harness/what-is-an-ai-agent-harness/`
- `AI agent harness features in Implementation Harness` → `/harness/`

### Sources

- `Harness engineering: leveraging Codex in an agent-first world` — Ryan Lopopolo, OpenAI, 11 February 2026 — https://openai.com/index/harness-engineering/
- `Harness engineering for coding agent users` — Birgitta Böckeler, Thoughtworks (martinfowler.com), 2 April 2026 — https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html

---

## Step 11 — `/concepts/prompt-vs-context-vs-harness-engineering/`

- title: `Prompt engineering vs context engineering vs harness engineering`
- description: `Context engineering vs prompt engineering, and where harness engineering fits: what each shapes, what it produces, who owns it and how it fails.`
- CONCEPTS label: `Prompt Engineering vs Context Engineering vs Harness Engineering` · definition: `Prompt engineering shapes one request, context engineering shapes what the model sees across a task, and harness engineering shapes the system the agent works in.`
- H1: `Prompt Engineering vs Context Engineering vs Harness Engineering`
- Lead: `Prompt engineering shapes one request. Context engineering shapes what the model sees across a whole task. Harness engineering shapes the system the agent works in. Each contains the one before it: a harness decides what context reaches the model, and context includes the prompt.`

### Three disciplines, side by side

Table (caption "Prompt, context and harness engineering compared"), header cells: (blank) / Prompt engineering / Context engineering / Harness engineering. Rows:

- Unit of work · One request · One task, across many turns · Every task on the project
- What you produce · Instructions, examples, output format · A curated set of tokens: retrieved docs, tool results, notes, history · Instructions, context sources, tools, workflow stages and checks
- Who owns it · The person asking · The agent or application builder · The engineering team
- How it fails · An unclear or ambiguous answer · The model loses the thread, misses a fact or drowns in noise · The agent repeats mistakes, skips steps or ships unchecked work

### What the sources say

Paragraph: `Anthropic's guide treats prompt engineering as one tool among several and warns that` quote `"Not every success criterion or failing eval is best solved by prompt engineering."` `Its applied AI team describes context engineering as` quote `"the natural progression of prompt engineering"` `and defines it as` quote `"the set of strategies for curating and maintaining the optimal set of tokens (information) during LLM inference"`. `For long-running work, Anthropic's harness design study reports that prompt engineering and harness design both lift results` quote `"but both eventually hit ceilings"`, `and that` quote `"every component in a harness encodes an assumption about what the model can't do on its own"`.

### One example, three ways

`Task: add rate limiting to an API endpoint.`
List:

- `Prompt engineering: write a clear request with the limit, the error response and an example test.`
- `Context engineering: make sure the agent sees the existing middleware, the decision that limits live at the gateway, and the error format the clients expect, and nothing it does not need.`
- `Harness engineering: the project already has a convention file that points to that decision, a plan stage that checks the change against the architecture, and a test stage that fails if the endpoint can be called past the limit.`

### When each is enough

- `A one-off question or a short script: a good prompt is enough.`
- `A task that spans files, tools or hours: you need context engineering.`
- `A team shipping with agents every day: you need a harness, because the same context and checks must hold for every task and every person.`
  Link: `What is Harness Engineering?` → `/concepts/harness-engineering/`.

### Closing links

- `What is Context Topology?` → `/concepts/context-topology/`
- `AI agent harness features in Implementation Harness` → `/harness/`

### Sources

- `Prompt engineering overview` — Anthropic (Claude documentation) — https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
- `Effective context engineering for AI agents` — Anthropic Applied AI team, 29 September 2025 — https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- `Harness design for long-running application development` — Prithvi Rajasekaran, Anthropic, 24 March 2026 — https://www.anthropic.com/research/harness-design-long-running-apps

---

## Step 12 — `/concepts/context-topology/`

- title: `Context topology: how project context is shaped and owned`
- description: `Context topology is the shape of the context an AI coding agent works in: which layers exist, who owns each, and which repositories form one project context.`
- CONCEPTS label: `What is Context Topology?` · definition: `Context topology is the shape of the context an agent works in: its layers, who owns each, and where the boundaries fall.`
- H1: `What is Context Topology?`
- Lead: `Context topology is the shape of the context an AI coding agent works in: which layers of knowledge exist, who owns each one, and which repositories form a single project context. Context engineering decides what goes into the model's window for a task; context topology decides where that knowledge lives and how the agent finds it.`

### The problem it solves

`The first instinct is to put everything into one instruction file. It grows with every correction until it costs tokens on every request and still misses what the agent needs. OpenAI's harness team reached the same conclusion:` quote `"give Codex a map, not a 1,000-page instruction manual."` `A topology is that map: a small entry point that tells the agent where each kind of knowledge lives, loaded only when the task needs it.`

### Four layers of context

Table (caption "Context layers, from strategic to operational"), columns Layer / The question it answers / Who owns it. Use the four layers from `src/views/cookbook/context-topology/data.ts` `CONTEXT_LAYERS` (name, question, owner) verbatim — Business, Technical, Integration, Project. Then: `The first three layers usually have an owner. The project context, what was decided and built this sprint, has no owner by default, so its boundary is the decision that matters most.`

### Shapes a topology takes

List the four topology `name` + `summary` values from `data.ts` (One workload, one monorepo · One repo, the product inside · Many repos, a product on top · Hundreds of repos, one workspace), one line each, in neutral wording (drop any product name from the summaries).
Small diagram: reuse nothing interactive; a simple static `<figure>` with an ordered list or the four layer names stacked is enough (no new CSS beyond `concept-shell.css`/`article.css` classes; an `ol` styled like `as-rules` is fine).

### How it relates to context engineering

`Anthropic defines context engineering as` quote `"the set of strategies for curating and maintaining the optimal set of tokens (information) during LLM inference"`, `and treats context as` quote `"a finite resource with diminishing marginal returns."` `Context topology is the structure those strategies work over. With a clear topology, retrieval stays small and correct; without one, every task starts with a search.`

### Closing links

- `Context topology in practice` → `/cookbook/context-topology/` (the worked example)
- `AI agent harness features in Implementation Harness` → `/harness/`

### Sources

- `Your AI Coding Agent Doesn't Need More Context — It Needs a Map` — Anton Merkulov, Medium — https://medium.com/@antonio.merkulov/your-ai-coding-agent-doesnt-need-more-context-it-needs-a-map-63dee5a960ad
- `Effective context engineering for AI agents` — Anthropic Applied AI team, 29 September 2025 — https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- `Harness engineering: leveraging Codex in an agent-first world` — Ryan Lopopolo, OpenAI, 11 February 2026 — https://openai.com/index/harness-engineering/

Also (Step 12): `views/cookbook/context-topology/ContextTopology.tsx` first paragraph gains a link `What is context topology?` → `/concepts/context-topology/`; its routes.ts title becomes `Context topology in practice: shape your repositories before you launch` (keyword "context topology example" in its keywords).

---

## Step 13 — `/concepts/human-ownership/`

- title: `Human ownership in agentic engineering: human-in-the-loop that holds`
- description: `Human-in-the-loop software development, made concrete: agents do the work, and a named person owns every decision and every result.`
- CONCEPTS label: `Human Ownership in Agentic Engineering` · definition: `Agents do the work; a named person owns every decision and every result, and the process makes that ownership visible.`
- H1: `Human Ownership in Agentic Engineering`
- Lead: `Human ownership means that agents do the work while a named person owns every decision and every result. It is human-in-the-loop software development made concrete: not a person watching a stream of agent output, but a person accountable for an outcome, with the gates and the evidence to back that accountability.`

### What stays human

List:

- `Intent: what to build, for whom, and what is out of scope.`
- `Approval: the decisions that change a contract, a cost or a risk.`
- `Accountability: the outcome in production, including what happens when it fails.`
  Then: `OpenAI's harness team describes the split in four words:` quote `"Humans steer. Agents execute."`

### Where the gates sit

`A lifecycle puts the human decisions where they change the most: signing off the intent before planning, the plan before implementation, a deviation from the architecture when implementation finds one, and the evidence before merge. Commands that cannot be undone, such as a deploy or a push, stay with a person.` Link: `Lifecycle sign-offs` → Web Docs `Engineering Guide/Lifecycles/01 Dev Lifecycle` (build the URL from `docsUrl` in `src/env.ts`, URL-encoding spaces), and `Guarded commands` → Web Docs `Engineering Guide/01 Conventions`.

### Ownership is not review

`Reviewing every line does not scale when agents write most of them. Ownership scales by changing what is checked: the unit of ownership is the outcome a person answers for, and the unit of verification is a change small enough to check with confidence. AI lets the first grow while the second shrinks.` Then quote (Böckeler): `"A good harness should not necessarily aim to fully eliminate human input, but to direct it to where our input is most important."`

### Anti-patterns

List:

- `Rubber-stamp approvals: a sign-off given without reading what it approves.`
- `Agents merging their own work: no point where a person accepts the result.`
- `Evidence that can disappear: a green build after a failing test was removed. Keep run history outside the agent's reach.`
- `Ownership by committee: when everyone approved, nobody owns the outcome.`

### Closing links

- `Rethinking the Unit of Work in the Age of AI` → `/blog/rethinking-the-unit-of-work-in-the-age-of-ai/`
- `AI agent harness features in Implementation Harness` → `/harness/`

### Sources

- `Rethinking the Unit of Work in the Age of AI` — Anton Merkulov, Medium, 28 December 2026 — https://medium.com/@antonio.merkulov/rethinking-the-unit-of-work-in-the-age-of-ai-2d3b393ca2ca
- `Harness engineering for coding agent users` — Birgitta Böckeler, Thoughtworks (martinfowler.com), 2 April 2026 — https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html
- `Harness engineering: leveraging Codex in an agent-first world` — Ryan Lopopolo, OpenAI, 11 February 2026 — https://openai.com/index/harness-engineering/
