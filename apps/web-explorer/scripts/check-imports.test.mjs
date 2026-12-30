// AC-8 (DEV-20261229-JM01): a page's view folder imports only from itself, from its own
// section-level files, or from outside src/views/. Shared parts live in src/components/,
// src/charts/shared/, src/format.ts or src/data/, never in another page's folder, and those
// shared folders never import from src/views/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIEWS = path.join(APP, 'src', 'views');

const CODE = /\.(ts|tsx)$/;
const CSS = /\.css$/;

/** Module specifiers in TS/TSX: static imports, re-exports, side-effect and dynamic imports. */
const CODE_SPECIFIERS = [
  /\bfrom\s*['"]([^'"]+)['"]/g,
  /\bimport\s*['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
];
/** `@import 'x.css'`, `@import "x.css"` and `@import url(x.css)` in CSS. */
const CSS_SPECIFIERS = [/@import\s+(?:url\(\s*)?['"]?([^'")\s;]+)/g];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

/** Drops block comments and whole-line `//` comments so commented-out imports don't count. */
const stripComments = (text) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n');

function specifiers(file) {
  const patterns = CODE.test(file) ? CODE_SPECIFIERS : CSS.test(file) ? CSS_SPECIFIERS : [];
  const text = stripComments(fs.readFileSync(file, 'utf8'));
  return patterns.flatMap((re) => [...text.matchAll(re)].map((m) => m[1]));
}

/**
 * Who owns a path under src/views/:
 * - `views/<section>/<file>` → section level: `{ section, page: null }`
 * - `views/<section>/<page>/...` → page folder `<section>/<page>`
 * - `views/<section>/case/<x>/...` → page folder `<section>/case/<x>` (case studies nest one deeper)
 * Anything outside src/views/ (or directly in it) has no owner: `null`.
 */
export function ownerOf(absPath, views = VIEWS) {
  const rel = path.relative(views, absPath);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  const segs = rel.split(path.sep);
  if (segs.length < 2) return null;
  const section = segs[0];
  if (segs.length === 2) return { section, page: null };
  const page =
    segs[1] === 'case' && segs.length >= 4 ? `${section}/case/${segs[2]}` : `${section}/${segs[1]}`;
  return { section, page };
}

/**
 * The rule. A page folder may import from itself, from its own section's level files and from
 * outside views. A section-level file may import its own section's level files and page folders
 * (the section shell composes its pages), and anything outside views.
 */
export function importAllowed(from, to) {
  if (!to || !from) return true;
  const ownSectionLevel = to.page === null && to.section === from.section;
  if (from.page) return to.page === from.page || ownSectionLevel;
  return to.section === from.section;
}

export function violations(views = VIEWS) {
  if (!fs.existsSync(views)) return [];
  const found = [];
  for (const file of walk(views).filter((f) => CODE.test(f) || CSS.test(f))) {
    const from = ownerOf(file, views);
    for (const spec of specifiers(file)) {
      if (!spec.startsWith('.')) continue;
      const target = path.resolve(path.dirname(file), spec);
      if (!importAllowed(from, ownerOf(target, views)))
        found.push(`${path.relative(APP, file)} → ${path.relative(APP, target)} ('${spec}')`);
    }
  }
  return found;
}

/** Shared code that pages import; it may not reach back into src/views/. */
const SHARED_DIRS = [
  path.join(APP, 'src', 'components'),
  path.join(APP, 'src', 'charts', 'shared'),
];

/** Imports from the shared folders that resolve into src/views/. */
export function sharedViolations(dirs = SHARED_DIRS, views = VIEWS) {
  const found = [];
  for (const dir of dirs.filter((d) => fs.existsSync(d))) {
    for (const file of walk(dir).filter((f) => CODE.test(f) || CSS.test(f))) {
      for (const spec of specifiers(file)) {
        if (!spec.startsWith('.')) continue;
        const target = path.resolve(path.dirname(file), spec);
        const rel = path.relative(views, target);
        if (rel && !rel.startsWith('..') && !path.isAbsolute(rel))
          found.push(`${path.relative(APP, file)} → ${path.relative(APP, target)} ('${spec}')`);
      }
    }
  }
  return found;
}

test('check-imports: src/components and src/charts/shared never import from src/views', () => {
  const found = sharedViolations();
  assert.deepEqual(
    found,
    [],
    `${found.length} shared module(s) import a view; move what they need out of src/views/:\n${found.join('\n')}`
  );
});

test('check-imports: the owner and rule classify page folders, section files and outside paths', () => {
  const v = (rel) => path.join(VIEWS, ...rel.split('/'));
  const owner = (rel) => ownerOf(v(rel));
  assert.deepEqual(owner('landing/Landing.tsx'), { section: 'landing', page: null });
  assert.deepEqual(owner('concepts/adlc/Adlc.tsx'), {
    section: 'concepts',
    page: 'concepts/adlc',
  });
  assert.deepEqual(owner('cookbook/case/migration/parts.tsx'), {
    section: 'cookbook',
    page: 'cookbook/case/migration',
  });
  assert.deepEqual(owner('harness/knowledge-flow/scenarios/design.json'), {
    section: 'harness',
    page: 'harness/knowledge-flow',
  });
  assert.deepEqual(owner('agents/Agents.tsx'), { section: 'agents', page: null });
  assert.equal(ownerOf(path.join(APP, 'src', 'components', 'Footer.tsx')), null);
  assert.equal(ownerOf(path.join(APP, '.generated', 'dogfood-graph.json')), null);

  // A target that starts with `src/` is outside src/views/; the rest are under it.
  const target = (rel) =>
    rel.startsWith('src/') ? ownerOf(path.join(APP, ...rel.split('/'))) : owner(rel);
  const cases = [
    // Own page and own section level.
    ['concepts/adlc/AiNativeSdlc.tsx', 'concepts/adlc/data.ts', true],
    ['harness/operational-graph/OperationalGraph.tsx', 'harness/harness.css', true],
    // Outside src/views/: shared components, data and helpers.
    ['harness/operational-graph/OperationalGraph.tsx', 'src/components/CopyCommand.tsx', true],
    ['harness/HarnessHub.tsx', 'src/data/migration-case.ts', true],
    ['cookbook/case/adoption/AdoptionCase.tsx', 'src/format.ts', true],
    // A section shell composes its own pages.
    ['onboarding/OnboardingStep.tsx', 'onboarding/solution-design/Guide.tsx', true],
    ['landing/Landing.tsx', 'landing/scenarios.ts', true],
    // Another page folder, same section or not; another section's level files.
    [
      'concepts/what-is-an-ai-agent-harness/WhatIsHarness.tsx',
      'concepts/agentic-stack/AgenticStack.tsx',
      false,
    ],
    ['cookbook/case/adoption/AdoptionCase.tsx', 'cookbook/case/migration/parts.tsx', false],
    // A stylesheet shared across sections lives in src/components/, not in a section folder.
    ['cookbook/path-to-ai-software-factory/CloudAgents.tsx', 'harness/harness.css', false],
    [
      'cookbook/path-to-ai-software-factory/CloudAgents.tsx',
      'src/components/concept-shell.css',
      true,
    ],
    ['harness/operational-graph/og-scenarios.ts', 'landing/scenarios.ts', false],
    ['onboarding/OnboardingHub.tsx', 'cookbook/case/adoption/data.ts', false],
    ['harness/HarnessHub.tsx', 'cookbook/case/migration/parts.tsx', false],
  ];
  for (const [from, to, expected] of cases)
    assert.equal(importAllowed(owner(from), target(to)), expected, `${from} → ${to}`);
});

test('check-imports: no view imports from another page folder or another section', () => {
  const found = violations();
  assert.deepEqual(
    found,
    [],
    `${found.length} cross-page import(s) under src/views/; move the shared part to src/components/, src/charts/shared/, src/format.ts or src/data/:\n${found.join('\n')}`
  );
});
