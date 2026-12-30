/** Number and size helpers shared by pages; plain TypeScript, no React. */

/** Rounded tracked minutes as `1h 05m`, `32m`, or `under 1m` for 0. */
export const minutes = (m: number) =>
  m === 0
    ? 'under 1m'
    : m >= 60
      ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
      : `${m}m`;

/** `value` as a CSS percentage of `of`, e.g. for a bar width or a dot position. */
export const pct = (value: number, of: number) => `${(value / of) * 100}%`;

export const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);

/** Whole US dollars as `$307`. */
export const dollars = (n: number) => `$${Math.round(n)}`;
