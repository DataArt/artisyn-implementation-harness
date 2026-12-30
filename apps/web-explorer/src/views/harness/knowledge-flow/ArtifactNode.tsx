import type { Artifact, SceneNode } from './flow';

const CHILD_LABELS: Record<string, string> = {
  'hld-design': 'design (Frame, Research, Evaluate)',
  'hld-solution': 'solution (Architecture, Design, …)',
  notes: 'impl (intent, plan, report)',
  'hld-container': 'Container',
  component: 'Component(s)',
  requirements: 'Requirements',
};

export function DividerNode({ x, top, bottom }: { x: number; top: number; bottom: number }) {
  return <div className="pillar-divider" style={{ left: x, top, height: bottom - top }} />;
}

export function PillarLabelNode({ label, x, y }: { label: string; x: number; y: number }) {
  return (
    <div className="pillar-label" style={{ left: x, top: y }}>
      {label}
    </div>
  );
}

/**
 * One artifact on the canvas. The card itself is a plain container, not a control: its title
 * is the one button that selects the artifact, and each child document is a sibling chip
 * button (GH-69 AC-5: no control nested in another, and each name starts with its visible
 * text). The title button's `::after` stretches over the whole card (knowledgeFlow.css), so a
 * click anywhere on the card still selects it, while the chips sit above that overlay.
 */
export function ArtifactBlock({
  node,
  artifact,
  selected,
  focused,
  muted,
  selectedArtifact,
  focusedChips,
  onSelect,
}: {
  node: SceneNode;
  artifact: Artifact;
  selected: boolean;
  focused: boolean;
  muted: boolean;
  selectedArtifact: string;
  focusedChips: Set<string>;
  onSelect: (id: string) => void;
}) {
  const state = artifact.kind === 'state';
  const hasChildren = Boolean(artifact.children?.length);
  const hasSubtitle = artifact.kind === 'system' || artifact.kind === 'command';
  const subtitleId = `kf-subtitle-${node.id}`;

  const chips = artifact.children?.map((id) => (
    <button
      key={id}
      type="button"
      className={`doc-chip ${selectedArtifact === id || focusedChips.has(id) ? 'selected-chip' : ''}`}
      onClick={() => onSelect(id)}
    >
      {CHILD_LABELS[id] ?? id}
    </button>
  ));

  return (
    <div
      className={`artifact-node kind-${artifact.kind} ${state ? 'is-group' : ''} ${selected ? 'is-selected' : ''} ${focused ? 'is-focused' : ''} ${muted ? 'is-muted' : ''}`}
      style={{ left: node.x, top: node.y, width: node.w, height: node.h }}
    >
      {artifact.kind === 'gate' ? (
        <button
          type="button"
          className="node-title diamond-content"
          onClick={() => onSelect(node.id)}
        >
          <strong>{artifact.title}</strong>
        </button>
      ) : state ? (
        <>
          <button
            type="button"
            className="node-title group-title"
            onClick={() => onSelect(node.id)}
          >
            {artifact.title}
          </button>
          <div className="group-documents">{chips}</div>
        </>
      ) : (
        <>
          <button
            type="button"
            className="node-title flow-label"
            onClick={() => onSelect(node.id)}
            aria-describedby={hasSubtitle ? subtitleId : undefined}
          >
            {artifact.title}
          </button>
          {hasSubtitle && (
            <div id={subtitleId} className="node-subtitle">
              {artifact.subtitle}
            </div>
          )}
          {hasChildren && <div className="handoff-references">{chips}</div>}
        </>
      )}
    </div>
  );
}
