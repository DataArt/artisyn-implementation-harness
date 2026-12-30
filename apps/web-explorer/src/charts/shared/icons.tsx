/**
 * Small SVG role icons for node diagrams, drawn from the top-left point (x, y). Used by
 * OnboardingCompare and OnboardingChannels. ReviewChain draws its own, larger icons.
 * No client APIs, so server and client charts can both import it.
 */

export function PersonIcon({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <circle cx={x + 9} cy={y + 11} r={2.6} fill="none" stroke={color} strokeWidth={1.3} />
      <path
        d={`M ${x + 4} ${y + 20} C ${x + 4} ${y + 15.5}, ${x + 14} ${y + 15.5}, ${x + 14} ${y + 20}`}
        fill="none"
        stroke={color}
        strokeWidth={1.3}
      />
    </g>
  );
}

export function RobotIcon({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect
        x={x + 2}
        y={y + 7}
        width={12}
        height={9}
        rx={2.5}
        fill="none"
        stroke={color}
        strokeWidth={1.3}
      />
      <circle cx={x + 5.5} cy={y + 11.5} r={1} fill={color} />
      <circle cx={x + 10.5} cy={y + 11.5} r={1} fill={color} />
      <line x1={x + 8} y1={y + 7} x2={x + 8} y2={y + 4} stroke={color} strokeWidth={1.3} />
      <circle cx={x + 8} cy={y + 3.2} r={1} fill={color} />
    </g>
  );
}
