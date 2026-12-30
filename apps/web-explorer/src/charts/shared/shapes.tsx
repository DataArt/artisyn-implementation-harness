/**
 * Connector pieces shared by the charts. No client APIs, so server and client charts can both
 * import them.
 */

/** A solid arrowhead pointing down, its tip at (x, y). Used by LoopDiagram and HarnessExplorer. */
export function DownArrow({ x, y, color }: { x: number; y: number; color: string }) {
  return <path d={`M ${x - 4.5} ${y - 8} L ${x + 4.5} ${y - 8} L ${x} ${y} Z`} fill={color} />;
}

/**
 * A dashed S-curve from (x1, y1) to (x2, y2) with an arrowhead at the end. The head's base sits
 * 8px back from the tip, on the side the line arrives from. Used by OnboardingCompare and
 * OnboardingChannels.
 */
export function Diag({
  x1,
  y1,
  x2,
  y2,
  color,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}) {
  const my = (y1 + y2) / 2;
  const dir = y2 >= y1 ? 1 : -1;
  const baseY = y2 - 8 * dir;
  return (
    <g>
      <path
        d={`M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${baseY}`}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeDasharray="5 4"
      />
      <path d={`M ${x2 - 4.5} ${baseY} L ${x2} ${y2} L ${x2 + 4.5} ${baseY} Z`} fill={color} />
    </g>
  );
}
