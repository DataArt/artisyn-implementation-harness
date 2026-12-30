'use client';

import { useState } from 'react';
import { Slide, Callout } from '../../../components/primitives';
import dynamic from 'next/dynamic';
import type { HubFeedback, HubNode } from '../../../charts/InsideLoopMap';
import { Modal } from '../../../components/Modal';
import { EngineeringLoop } from '../../../components/EngineeringLoop';
import { useNavigation } from './TeamAdoptionPathNav';
import { asset } from '../../../site';
import type { TeamAdoptionPathSlug } from '../../../routes';

const InsideLoopMap = dynamic(
  () => import('../../../charts/InsideLoopMap').then((m) => m.InsideLoopMap),
  {
    ssr: false,
    loading: () => <div className="hubmap" aria-hidden="true" />,
  }
);

// Left-to-right dependency graph — InsideLoopMap computes the actual
// positions from dependsOn, so this is just the graph structure, not
// coordinates. Ported verbatim from the source deck's Inside The Loop slide.
// Each id has a matching route under /cookbook/team-adoption-path/{id}/ (its [slug] route) —
// the real detail slide goToId used to jump to in the source 10-slide deck.
const nodes: (HubNode & { id: TeamAdoptionPathSlug })[] = [
  { id: 'requirements', label: 'Mental Model Shift', sub: 'planning ↔ code' },
  {
    id: 'context',
    label: 'Context',
    sub: 'the asset, not the prompt',
    dependsOn: ['requirements'],
  },
  { id: 'harness', label: 'Harness', sub: 'a system, not an assistant', dependsOn: ['context'] },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    sub: 'the harness, pointed at IaC',
    dependsOn: ['harness'],
  },
  {
    id: 'tools',
    label: 'Tools',
    sub: 'grew out of the project itself',
    dependsOn: ['requirements'],
  },
  { id: 'retro', label: 'Retro', sub: 'what surprised us', dependsOn: ['tools'] },
  {
    id: 'onboarding',
    label: 'Onboarding',
    sub: 'a new hire every session',
    dependsOn: ['context'],
  },
  {
    id: 'code-review',
    label: 'Code Review',
    sub: 'knowledge transfer now',
    dependsOn: ['harness'],
  },
  {
    id: 'quality',
    label: 'Code Quality',
    sub: 'the criterion changed',
    dependsOn: ['code-review'],
  },
  {
    id: 'improvement',
    label: 'Improvement',
    sub: 'reflect → triage → skill',
    dependsOn: ['code-review', 'retro'],
  },
];

const feedback: HubFeedback[] = [
  { from: 'improvement', to: 'harness', label: 'a promoted skill changes the agent' },
];

/**
 * The map as text (NFR-A2), built from the same `nodes` and `feedback` the map draws. It is
 * rendered here, outside the `ssr: false` map import, so it is in the exported HTML (RF-001).
 */
const labelOf = (id: string) => nodes.find((node) => node.id === id)?.label ?? id;
const textConnections = [
  ...nodes.flatMap((node) =>
    (node.dependsOn ?? []).map((from) => ({
      key: `${from}-${node.id}`,
      text: `${labelOf(from)} → ${node.label}`,
    }))
  ),
  ...feedback.map((f) => ({
    key: `${f.from}-${f.to}-feedback`,
    text: `${labelOf(f.from)} → ${labelOf(f.to)} (feedback loop)${f.label ? `: ${f.label}` : ''}`,
  })),
];

function MapTextVersion() {
  return (
    <details className="diagram-text">
      <summary>Text version</summary>
      <p id="tap-text-topics" className="diagram-text__label">
        Topics
      </p>
      <ul aria-labelledby="tap-text-topics">
        {nodes.map((node) => (
          <li key={node.id}>
            <strong>{node.label}</strong>
            {node.sub ? `: ${node.sub}` : ''}
          </li>
        ))}
      </ul>
      <p id="tap-text-connections" className="diagram-text__label">
        Connections (each topic opens the way to the next)
      </p>
      <ul aria-labelledby="tap-text-connections">
        {textConnections.map((connection) => (
          <li key={connection.key}>{connection.text}</li>
        ))}
      </ul>
    </details>
  );
}

export default function TeamAdoptionPathHub() {
  const { goToId, visited } = useNavigation();
  const [showAnalogy, setShowAnalogy] = useState(false);
  return (
    <Slide
      title="Team Adoption Path: a map that keeps opening"
      lead="Ten real dependencies, not a checklist — each one opened the door to the next. Click into whichever one you want to open first."
    >
      <InsideLoopMap nodes={nodes} feedback={feedback} onSelect={goToId} visitedIds={visited} />
      <MapTextVersion />
      <Callout>
        The more you explore, the more opportunities and new doors appear —{' '}
        <b>the mental shift is the key to the first door</b>. Every step since has opened onto the
        next one, the same way a new room only shows up once you've walked into the one before it —
        see the{' '}
        <button type="button" className="inline-link" onClick={() => setShowAnalogy(true)}>
          exploration map
        </button>{' '}
        for the full picture.
        <div style={{ height: 16 }} />
        And this map isn't finished. There's still plenty of room for improvement, and a roadmap of
        ideas waiting for their turn to be explored.
      </Callout>
      <EngineeringLoop goToId={goToId} />
      {showAnalogy && (
        <Modal onClose={() => setShowAnalogy(false)}>
          <img
            src={asset('/images/exploration-map.png')}
            alt="A game-map exploration analogy: the unknown, explore, new doors, a bigger world, exploration creates opportunity"
          />
          <p className="modal__caption">
            <b>The more you open, the more new doors to enter appear.</b> The mental shift is the
            key to the first door.
          </p>
        </Modal>
      )}
    </Slide>
  );
}
