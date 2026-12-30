import { ui, series } from '../theme';
import { PersonIcon, RobotIcon } from './shared/icons';
import { Diag } from './shared/shapes';

/**
 * Where project conventions live, before and after. Left: conventions living
 * in two people's heads, retold by hand to every new person. Right: the same
 * conventions written down once, in skills — a new person reads that
 * directly instead of waiting for someone to explain it.
 */
const W = 900;
const H = 316;
const COL_W = 424;
const RX = W - COL_W;

const NODE_W = 150;
const NODE_H = 46;

function PersonAgentNode({ x, y, w }: { x: number; y: number; w: number }) {
  const half = w / 2;
  return (
    <g>
      <defs>
        <clipPath id="onboarding-compare-pa-clip">
          <rect x={x} y={y} width={w} height={NODE_H} rx={8} />
        </clipPath>
      </defs>
      <g clipPath="url(#onboarding-compare-pa-clip)">
        <rect x={x} y={y} width={half} height={NODE_H} fill="#131B26" />
        <rect x={x + half} y={y} width={half} height={NODE_H} fill="#1A2433" />
      </g>
      <rect
        x={x}
        y={y}
        width={w}
        height={NODE_H}
        rx={8}
        fill="none"
        stroke="#718399"
        strokeWidth={1.4}
      />
      <line x1={x + half} x2={x + half} y1={y} y2={y + NODE_H} stroke="#718399" strokeWidth={1.2} />
      <PersonIcon x={x + 8} y={y + 4} color={series[1]} />
      <RobotIcon x={x + half + 8} y={y + 4} color={series[0]} />
      <text
        x={x + half / 2}
        y={y + 20}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={700}
        fill={ui.textPrimary}
      >
        New person
      </text>
      <text
        x={x + half + half / 2}
        y={y + 20}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={700}
        fill={ui.textPrimary}
      >
        Agent
      </text>
      <text x={x + w / 2} y={y + 36} textAnchor="middle" fontSize={11} fill={ui.textSecondary}>
        up to speed, instantly
      </text>
    </g>
  );
}

function Node({
  x,
  y,
  w = NODE_W,
  title,
  sub,
  tone = 'plain',
}: {
  x: number;
  y: number;
  w?: number;
  title: string;
  sub?: string;
  tone?: 'plain' | 'human' | 'store' | 'agent';
}) {
  // Site-wide roles: an agent is blue, a person orange; a store stays neutral.
  const fill =
    tone === 'store'
      ? '#131B26'
      : tone === 'agent'
        ? '#1A2433'
        : tone === 'human'
          ? '#241C0E'
          : '#0F151D';
  const stroke =
    tone === 'store'
      ? ui.textMuted
      : tone === 'agent'
        ? '#a8c8ee'
        : tone === 'human'
          ? '#f0bfa4'
          : '#718399';
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={NODE_H}
        rx={8}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.4}
      />
      {tone === 'human' && <PersonIcon x={x + 8} y={y + 4} color={series[1]} />}
      <text
        x={x + w / 2}
        y={sub ? y + 20 : y + 28}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={700}
        fill={ui.textPrimary}
      >
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + 36} textAnchor="middle" fontSize={11} fill={ui.textSecondary}>
          {sub}
        </text>
      )}
    </g>
  );
}

export function OnboardingCompare() {
  const rowA = 54;
  const rowB = 148;
  const rowC = 242;

  const lSenior1 = 26;
  const lSenior2 = 210;
  const lNew = 118;

  const rSenior1 = RX + 30;
  const rSenior2 = RX + 190;
  const rStore = RX + 96;
  const rOutW = NODE_W + 72;
  const rOut = rStore;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
      <line x1={RX - 26} x2={RX - 26} y1={16} y2={H - 24} stroke="#27313D" strokeWidth={1.5} />

      <text x={0} y={26} fontSize={13} fontWeight={800} fill={ui.textMuted}>
        How onboarding used to work
      </text>
      <Node x={lSenior1} y={rowA} title="Senior" sub="conventions in their head" tone="human" />
      <Node x={lSenior2} y={rowA} title="Senior" sub="conventions in their head" tone="human" />
      <Diag
        x1={lSenior1 + NODE_W / 2}
        y1={rowA + NODE_H}
        x2={lNew + NODE_W / 2}
        y2={rowC}
        color={ui.textMuted}
      />
      <Diag
        x1={lSenior2 + NODE_W / 2}
        y1={rowA + NODE_H}
        x2={lNew + NODE_W / 2}
        y2={rowC}
        color={ui.textMuted}
      />
      <rect x={lNew - 24} y={rowB + 6} width={NODE_W + 48} height={38} rx={6} fill="#131B26" />
      <text
        x={lNew + NODE_W / 2}
        y={rowB + 22}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={700}
        fill={ui.textMuted}
      >
        told by hand
      </text>
      <text
        x={lNew + NODE_W / 2}
        y={rowB + 38}
        textAnchor="middle"
        fontSize={11.5}
        fill={ui.textMuted}
      >
        again for every new person
      </text>
      <Node x={lNew} y={rowC} title="New person" sub="learns it over weeks" tone="human" />

      <text x={RX} y={26} fontSize={13} fontWeight={800} fill={ui.textPrimary}>
        How it works now
      </text>
      <Node x={rSenior1} y={rowA} title="Senior" sub="something worth keeping" tone="human" />
      <Node x={rSenior2} y={rowA} title="Senior" sub="something worth keeping" tone="human" />
      <Diag
        x1={rSenior1 + NODE_W / 2}
        y1={rowA + NODE_H}
        x2={rStore + (NODE_W + 72) / 2}
        y2={rowB}
        color={series[0]}
      />
      <Diag
        x1={rSenior2 + NODE_W / 2}
        y1={rowA + NODE_H}
        x2={rStore + (NODE_W + 72) / 2}
        y2={rowB}
        color={series[0]}
      />
      <Node
        x={rStore}
        y={rowB}
        w={NODE_W + 72}
        title="skills/ in the repository"
        sub="written once, reviewed like code"
        tone="store"
      />
      <Diag
        x1={rStore + (NODE_W + 72) / 2}
        y1={rowB + NODE_H}
        x2={rOut + rOutW / 2}
        y2={rowC}
        color={series[0]}
      />
      <PersonAgentNode x={rOut} y={rowC} w={rOutW} />
    </svg>
  );
}
