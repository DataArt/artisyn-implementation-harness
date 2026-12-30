import './rings.css';

/** The two meanings of "harness", from the inside out. */
const RINGS = [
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

/**
 * Model inside the agent harness inside the engineering harness, with a card per ring. The
 * agentic stack page and the What is an AI agent harness page both show it.
 */
export default function Rings() {
  return (
    <div className="as-rings-wrap">
      <figure className="as-rings" aria-hidden="true">
        <div className="as-ring is-engineering">
          <span className="as-ring-label">Engineering harness</span>
          <div className="as-ring is-agent">
            <span className="as-ring-label">Agent harness</span>
            <div className="as-ring is-model">
              <span className="as-ring-label">Model</span>
            </div>
          </div>
        </div>
      </figure>
      <ol className="as-ring-list">
        {[...RINGS].reverse().map((r) => (
          <li key={r.id} className={`is-${r.id}`}>
            <b>{r.name}</b>
            <span>{r.body}</span>
            <small>{r.examples}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}
