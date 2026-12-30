import { seriesDark } from '../../../../theme';
import { COST, TIME } from '../../../../data/migration-case';
import { sum } from '../../../../format';

export type Lane = 'agent' | 'developer' | 'other';

/** Who the tracked time belonged to, in the order the bars stack. */
export const LANES: { key: Lane; label: string; short: string; color: string }[] = [
  { key: 'agent', label: 'Agent working', short: 'Agent', color: seriesDark[0] },
  {
    key: 'developer',
    label: 'Developer reading, deciding, signing off',
    short: 'Developer',
    color: seriesDark[1],
  },
  { key: 'other', label: 'CI runs and tooling', short: 'CI & tooling', color: seriesDark[2] },
];

const lifecycles = Object.values(TIME);

export const laneTotal = (lane: Lane) => sum(lifecycles.map((t) => t[lane]));
export const lifecycleTime = (id: keyof typeof TIME) => sum(Object.values(TIME[id]));
export const lifecycleCost = (id: keyof typeof COST) => sum(COST[id]);

export const TOTAL_TIME = sum(LANES.map((l) => laneTotal(l.key)));
export const TOTAL_COST = sum(Object.values(COST).map(sum));
/** Hands-on time of a person: the developer lane only. */
export const HUMAN_TIME = laneTotal('developer');
