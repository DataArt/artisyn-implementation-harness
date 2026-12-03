// Fails loudly if apps/web-docs's hand-duplicated TIER_COLORS or
// GRADUATION_EDGE_TYPES (Graph Explorer's Cytoscape stylesheet) drift from the
// canonical TIER_NAMES or EDGE_TYPES in docs/.og/constants.mjs. The web build intentionally doesn't import the
// canonical module at runtime (TD-7 in DESIGN-20261102-Q5MU's report), so the
// TIER_COLORS side is a text match — regenerate this script if
// cytoscapeStyle.ts's shape changes enough to break the regex below.
import fs from 'node:fs';
import path from 'node:path';
import { TIER_NAMES, EDGE_TYPES } from '../../docs/.og/constants.mjs';

const canonicalTiers = new Set(TIER_NAMES);

const stylePath = path.resolve(
  import.meta.dirname,
  '../../apps/web-docs/.vitepress/theme/GraphExplorer/cytoscapeStyle.ts'
);
const styleSource = fs.readFileSync(stylePath, 'utf8');
const match = styleSource.match(/TIER_COLORS:\s*Record<string,\s*string>\s*=\s*\{([\s\S]*?)\}/);
if (!match) {
  console.error(`check-tier-sync: could not find TIER_COLORS in ${stylePath}`);
  process.exit(1);
}
const uiTiers = new Set([...match[1].matchAll(/^\s*(\w+):/gm)].map((m) => m[1]));

const missingFromUi = [...canonicalTiers].filter((t) => !uiTiers.has(t));
const extraInUi = [...uiTiers].filter((t) => !canonicalTiers.has(t));

if (missingFromUi.length || extraInUi.length) {
  console.error(
    "check-tier-sync: GraphExplorer/cytoscapeStyle.ts's TIER_COLORS has drifted from docs/.og/constants.mjs's tier taxonomy."
  );
  if (missingFromUi.length)
    console.error(`  Missing from TIER_COLORS: ${missingFromUi.join(', ')}`);
  if (extraInUi.length) console.error(`  No longer a real tier: ${extraInUi.join(', ')}`);
  console.error(
    '  Update apps/web-docs/.vitepress/theme/GraphExplorer/cytoscapeStyle.ts to match.'
  );
  process.exit(1);
}

const graduation = styleSource.match(/GRADUATION_EDGE_TYPES[^=]*=\s*\[([\s\S]*?)\]/);
if (!graduation) {
  console.error(`check-tier-sync: could not find GRADUATION_EDGE_TYPES in ${stylePath}`);
  process.exit(1);
}
const uiTypes = [...graduation[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
const canonicalTypes = [...EDGE_TYPES].sort();
if (uiTypes.join() !== canonicalTypes.join()) {
  console.error(
    "check-tier-sync: GraphExplorer/cytoscapeStyle.ts's GRADUATION_EDGE_TYPES has drifted from docs/.og/constants.mjs's EDGE_TYPES."
  );
  console.error(`  UI: ${uiTypes.join(', ')}`);
  console.error(`  Canonical: ${canonicalTypes.join(', ')}`);
  process.exit(1);
}

console.log('check-tier-sync: TIER_COLORS and GRADUATION_EDGE_TYPES match the canonical taxonomy.');
