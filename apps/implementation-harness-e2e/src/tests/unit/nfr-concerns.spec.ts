/** GH-28: structured Non-Functional Concerns with sourced defaults. Checks the
 * canonical NFR interfaces, the shared NFR Intent contract, the launch flow
 * (questions, install table, D.4/D.5 output), the consumer skills that read the
 * NFR folder, the WAF INTENT rules, the template versions and patch apply's NFR
 * population step, all by reading the
 * canonical files directly. AC-8 (graph type) lives in the package's og-test.
 * Pages wrap lines, so phrases are matched on whitespace-collapsed text.
 * Run via `nx run implementation-harness-e2e:unit`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { fixtures } from '../../../fixtures/_registry.ts';
import { PROVIDERS } from '../../utils/providers.ts';
import { buildScratchLaunchPrompt } from '../../scenarios/launch-prompt.ts';

const pkg = fileURLToPath(new URL('../../../../../skills/implementation-harness', import.meta.url));
const canonical = path.join(pkg, 'canonical');
const docsDir = path.join(canonical, 'docs/Engineering Guide/Documentation');
/** NFR interfaces mirror the project's NFR layout and ship in the package only. */
const interfacesDir = path.join(
  canonical,
  'docs/Target Architecture (HLD)/Non-Functional Concerns'
);
const launchDir = path.join(pkg, 'references/launch');

const GROUPS = {
  'Well Architected': [
    'Operational Excellence',
    'Security',
    'Reliability',
    'Performance Efficiency',
    'Cost Optimization',
    'Sustainability',
  ],
  Web: ['Accessibility', 'Performance', 'Agent Readiness', 'Design System'],
  Deployment: ['Environment and Secrets', 'Pipeline Security'],
} as const;
type Group = keyof typeof GROUPS;

const SECTIONS = [
  'Purpose',
  'Must answer',
  'Applies when',
  'Default targets',
  'Verification',
  'Tradeoffs',
] as const;

/** Cloud region identifiers (NFR-3), described by shape so no real identifier
 * appears here: an AWS-style code (area, optional `gov`, compass direction, digit,
 * joined by hyphens), a GCP-style code (continent, hyphen, direction fused with a
 * digit) and Azure-style names (a direction fused with a continent or a country,
 * with an optional digit). */
const REGION_PATTERNS = [
  /\b(us|eu|ap|ca|sa|me|af|il|mx|cn)-(gov-)?(east|west|north|south|central|northeast|southeast|northwest|southwest)-\d\b/,
  /\b(us|europe|asia|australia|northamerica|southamerica|me|africa)-(east|west|north|south|central|northeast|southeast|northwest|southwest)\d\b/,
  /\b(east|west|north|south|central|northcentral|southcentral|westcentral)(us|europe|asia)\d?\b/i,
  /\b(uk|japan|australia|korea|canada|brazil|france|germany|norway|switzerland|uae|india|southafrica|sweden|poland|italy|qatar|israel)(east|west|north|south|central)\d?\b/i,
];

const read = (file: string) => fs.readFileSync(file, 'utf8');
const collapse = (text: string) => text.replace(/\s+/g, ' ');
const interfacePath = (group: Group, concern: string) =>
  path.join(interfacesDir, group, `${concern}.md`);

/** Splits a Markdown page into `## `/`### ` sections keyed by lower-cased heading. */
function sections(source: string): Map<string, string> {
  const out = new Map<string, string>();
  let current: string | null = null;
  for (const line of source.split('\n')) {
    const heading = /^#{2,3}\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = heading[1].toLowerCase();
      out.set(current, '');
    } else if (current !== null) out.set(current, `${out.get(current)}${line}\n`);
  }
  return out;
}

/** The body of the first section whose heading starts with `name` (case-insensitive). */
function section(source: string, name: string): string | undefined {
  for (const [heading, body] of sections(source))
    if (heading.startsWith(name.toLowerCase())) return body;
  return undefined;
}

/** The interface contract every concern page shares (AC-1, AC-2). */
function expectInterface(source: string) {
  for (const name of SECTIONS) {
    const body = section(source, name);
    expect(body, `section "${name}"`).toBeDefined();
    expect(body?.trim(), `section "${name}" is empty`).not.toBe('');
  }
  expect(section(source, 'Default targets'), 'linked source in Default targets').toMatch(
    /\[[^\]]+\]\(https?:\/\/[^)\s]+\)/
  );
  for (const pattern of REGION_PATTERNS) expect(source).not.toMatch(pattern);
}

/** The table row whose first cell is exactly `key`. */
function tableRow(source: string, key: string): string | undefined {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return source.split('\n').find((line) => new RegExp(`^\\|\\s*${escaped}\\s*\\|`).test(line));
}

describe('AC-1: Well Architected interfaces', () => {
  it('holds exactly the six pillar interfaces', () => {
    const dir = path.join(interfacesDir, 'Well Architected');
    expect(fs.existsSync(dir), dir).toBe(true);
    const files = fs.readdirSync(dir).filter((file) => file.endsWith('.md'));
    expect(files.sort()).toEqual(GROUPS['Well Architected'].map((p) => `${p}.md`).sort());
  });

  for (const pillar of GROUPS['Well Architected'])
    it(`${pillar} has the six sections, a sourced default, no region and no cloud-only scope`, () => {
      const file = interfacePath('Well Architected', pillar);
      expect(fs.existsSync(file), file).toBe(true);
      const source = read(file);
      expectInterface(source);
      const applies = collapse(section(source, 'Applies when') ?? '');
      expect(applies).toMatch(
        /\b(every|all|any)\b[^.]*\b(projects?|systems?|workloads?)\b|always/i
      );
      expect(collapse(source)).not.toMatch(/\bcloud[- ]only\b|\bonly (on|in) (the )?cloud\b/i);
    });
});

describe('AC-2: Web and Deployment interfaces', () => {
  for (const group of ['Web', 'Deployment'] as const)
    for (const concern of GROUPS[group])
      it(`${group}/${concern} has the six sections, a sourced default and no region`, () => {
        const file = interfacePath(group, concern);
        expect(fs.existsSync(file), file).toBe(true);
        expectInterface(read(file));
      });

  it('Web Performance names LCP, INP, CLS and TBT', () => {
    const file = interfacePath('Web', 'Performance');
    expect(fs.existsSync(file), file).toBe(true);
    const source = read(file);
    for (const metric of ['LCP', 'INP', 'CLS', 'TBT'])
      expect(source).toMatch(new RegExp(`\\b${metric}\\b`));
  });
});

describe('AC-3: NFR Intent contract and launch D.4 default rule', () => {
  const intent = () => collapse(read(path.join(docsDir, '05 NFR Intent.md'))).replace(/%20/g, ' ');

  it('describes the three groups and indexes all twelve interfaces', () => {
    const page = intent();
    for (const [group, concerns] of Object.entries(GROUPS)) {
      expect(page).toContain(group);
      for (const concern of concerns)
        expect(page).toContain(
          `Target Architecture (HLD)/Non-Functional Concerns/${group}/${concern}.md`
        );
    }
  });

  it('says defaults are proposals the team confirms or edits before publishing', () => {
    const page = intent();
    expect(page).toMatch(/defaults?\b[^.]*\bproposals?\b/i);
    expect(page).toMatch(/\bconfirm/i);
    expect(page).toMatch(/\bedit/i);
  });

  it('does not frame WAF pillars as cloud-only', () => {
    const page = intent();
    expect(page).toMatch(/on-prem/i);
    expect(page).not.toMatch(/one document per selected Well-Architected/i);
  });

  it('launch D.4 no longer says "never adopt arbitrary default numbers"', () => {
    expect(collapse(read(path.join(launchDir, '01c-launch-docs.md')))).not.toMatch(
      /never adopt arbitrary default numbers/i
    );
  });
});

describe('AC-4: 02 Structure shows the grouped NFR layout', () => {
  it('shows index.md and the three group subfolders, without "one file per WAF pillar"', () => {
    const source = read(path.join(docsDir, '02 Structure.md'));
    const page = collapse(source);
    expect(page).toMatch(/Non-Functional Concerns\//);
    expect(page).toMatch(/\bindex\.md\b/);
    for (const group of ['Well Architected/', 'Web/', 'Deployment/']) expect(page).toContain(group);
    expect(page).not.toMatch(/one file per WAF pillar/i);
  });
});

describe('AC-5: launch questions Q11, Q11b and Q8', () => {
  const questions = () => read(path.join(launchDir, '02-launch-questions.md'));

  it('Q11 sets only the framework vocabulary; None means generic pillars, never a skip', () => {
    const row = collapse(tableRow(questions(), 'Q11') ?? '');
    expect(row).toMatch(/vocabulary/i);
    expect(row).toMatch(/None[^|]*generic/i);
    expect(row).not.toMatch(/governs[^|]*NFR output/i);
  });

  it('Q11b exists, detects a web front end and confirms Web and Deployment', () => {
    const row = tableRow(questions(), 'Q11b');
    expect(row, 'Q11b row').toBeDefined();
    const text = collapse(row ?? '');
    expect(text).toMatch(/web front[- ]?end/i);
    expect(text).toMatch(/\bWeb\b/);
    expect(text).toMatch(/\bDeployment\b/);
    expect(text).toMatch(/confirm/i);
  });

  it('asks Q11, then Q11b, then Q8', () => {
    expect(collapse(questions())).toMatch(
      /after Q11\b[^.|]*before Q8\b|Q11\s*(,|→|->|then)\s*(then\s*)?Q11b\s*(,|→|->|then)\s*(then\s*)?Q8\b/i
    );
  });

  it('Q8 proposes defaults from the package: interface paths', () => {
    const row = collapse(tableRow(questions(), 'Q8') ?? '');
    expect(row).toMatch(/default/i);
    expect(row).toMatch(/package:[^|]*Target Architecture \(HLD\)\/Non-Functional Concerns/);
  });
});

describe('AC-6: launch D.4/D.5 output and report row 10', () => {
  /** Only the "D.4/D.5 and E" section, so a phrase elsewhere on the page cannot pass. */
  const docs = () => {
    const body = section(read(path.join(launchDir, '01c-launch-docs.md')), 'D.4/D.5 and E');
    expect(body, 'D.4/D.5 and E section').toBeDefined();
    return collapse(body ?? '');
  };

  it('D.4 keeps file names generic; Q11 vocabulary goes only in titles and text', () => {
    const page = docs();
    expect(page).toMatch(/generic pillar name/i);
    expect(page).toMatch(/Q11[^.]*vocabulary[^.]*(only )?(in )?(the )?titles? and (body )?text/i);
    expect(page).not.toMatch(/named in Q11's vocabulary/i);
  });

  it('D.4 reuses the values confirmed in Q8 and presents only the unresolved ones', () => {
    const page = docs();
    expect(page).toMatch(/Q8/);
    expect(page).toMatch(/reuse/i);
    expect(page).toMatch(/only[^.]*(unresolved|still open)|(unresolved|still open)[^.]*only/i);
  });

  it('D.4 never carries interface links into a concern doc', () => {
    expect(docs()).toMatch(/never carry[^.]*interface links?/i);
  });

  it('D.4 always writes the six Well Architected pillar docs, with no Q11 = None gate', () => {
    const page = docs();
    expect(page).toMatch(/Well Architected\/<Pillar>\.md/);
    expect(page).not.toMatch(/Unless Q11\s*=\s*None/i);
  });

  it('D.4 writes each confirmed Web and Deployment concern from its interface', () => {
    const page = docs();
    expect(page).toMatch(/\bWeb\b/);
    expect(page).toMatch(/\bDeployment\b/);
    expect(page).toMatch(/confirmed/i);
    expect(page).toMatch(/interface/);
  });

  it('D.4 reads each interface from the package and writes a populated doc, never a copy', () => {
    const page = docs();
    expect(page).toContain(
      'package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/'
    );
    expect(page).toMatch(/never copy an interface/i);
  });

  it('D.4 writes a links-only index.md and presents defaults for confirmation first', () => {
    const page = docs();
    expect(page).toMatch(/Non-Functional Concerns\/index\.md/);
    expect(page).toMatch(/links[- ]only/i);
    expect(page).toMatch(/defaults?\b[^.]*\bconfirm|confirm[^.]*\bdefaults?\b/i);
  });

  it('row 10 names verified concern docs and the index, with no Q11 skip example', () => {
    const source = read(path.join(launchDir, '01-launch.md'));
    const row = collapse(tableRow(source, '10') ?? '');
    expect(row).toMatch(/concern doc/i);
    expect(row).toMatch(/index\.md/);
    const q11Skips = source.split('\n').filter((line) => /Q11/.test(line) && /skip/i.test(line));
    expect(q11Skips).toEqual([]);
  });
});

describe('AC-7: launch install table', () => {
  const install = () => read(path.join(launchDir, '01b-launch-install.md'));

  it('installs 05 NFR Intent.md with the condition "Always" and never installs the interfaces', () => {
    const source = install();
    expect(collapse(tableRow(source, '`Documentation/05 NFR Intent.md`') ?? '')).toMatch(
      /\|\s*Always\s*\|/
    );
    const rows = source.split('\n').filter((line) => /^\|.*Non-Functional Concerns\//.test(line));
    expect(rows, 'no install row copies the interfaces').toEqual([]);
    expect(collapse(source)).toMatch(/interfaces[^.]*never (installed|copied)/i);
  });

  it('installs war and where-we-are when Architecture is enabled, with no Q11 condition', () => {
    const source = install();
    expect(source).toMatch(/^\|\s*Architecture enabled\s*\|\s*war, where-we-are\s*\|/m);
    const gated = source
      .split('\n')
      .filter((line) => /Q11/.test(line) && /war|where-we-are/.test(line));
    expect(gated).toEqual([]);
  });
});

describe('AC-9: consumers read index.md, else the whole folder', () => {
  /** Every Markdown file under `dir`. Scripts and tests are skipped: AC-8's og-test
   * names the flat legacy path on purpose. */
  const markdown = (dir: string): string[] =>
    fs
      .readdirSync(dir, { withFileTypes: true, recursive: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
      .map((entry) => path.join(entry.parentPath, entry.name));

  it('no canonical or reference page names Non-Functional Concerns/Requirements.md', () => {
    const offenders = [...markdown(canonical), ...markdown(path.join(pkg, 'references'))]
      .filter((file) => read(file).includes('Non-Functional Concerns/Requirements.md'))
      .map((file) => path.relative(pkg, file));
    expect(offenders).toEqual([]);
  });

  const CONSUMERS = [
    'skills/war/references/01-design.md',
    'skills/war/references/02-implementation.md',
    'skills/war/templates/design-report.md',
    'skills/where-we-are/TEMPLATE.md',
    'skills/dev/references/06-document.md',
  ];
  for (const consumer of CONSUMERS)
    it(`${consumer} reads Non-Functional Concerns/index.md, else every file in the folder`, () => {
      const page = collapse(read(path.join(canonical, consumer)));
      expect(page).toMatch(/Non-Functional Concerns\/index\.md/);
      expect(page).toMatch(/every file in the folder/i);
    });

  it('the design frame template no longer names Requirements.md as the NFR source', () => {
    expect(read(path.join(canonical, 'skills/design/templates/frame.md'))).not.toMatch(
      /\bRequirements\.md\b/
    );
  });
});

describe('AC-10: changed canonical templates bump their minor version', () => {
  const EXPECTED = { war: '2.1.0', 'where-we-are': '1.1.0', dev: '4.2.0', design: '7.3.0' };
  for (const [skill, version] of Object.entries(EXPECTED))
    it(`${skill} TEMPLATE.md is ${version}`, () => {
      const source = read(path.join(canonical, 'skills', skill, 'TEMPLATE.md'));
      expect(/^\s+version:\s*(\S+)\s*$/m.exec(source)?.[1]).toBe(version);
    });
});

describe('AC-11: scripted agent-E2E launch answers', () => {
  it('the launch prompt answers Q11b and accepts the Well Architected defaults', () => {
    const prompt = collapse(
      buildScratchLaunchPrompt(
        PROVIDERS.claude,
        PROVIDERS.claude,
        fixtures.multiContainerProject,
        'REGION_PLACEHOLDER'
      )
    );
    expect(prompt).toContain('Q11b');
    expect(prompt).toMatch(/Q11b.*?\bno\b.*?\bWeb\b.*?\bDeployment\b/i);
    expect(prompt).toMatch(/accept[^.]*Well Architected defaults/i);
  });
});

describe('AC-14: WAF INTENT rules never drop WAF when Q11 is None', () => {
  const INTENTS = ['skills/war/INTENT.md', 'skills/design/INTENT.md', 'agents/architect/INTENT.md'];
  for (const intent of INTENTS)
    it(`${intent} fills the generic six pillars and lists six Azure pillars`, () => {
      const source = read(path.join(canonical, intent));
      const dropRules = source
        .split('\n')
        .filter(
          (line) =>
            /Q11[^|]*None/.test(line) &&
            /\b(omit|omitted|remove|removed|skip|skipped)\b/i.test(line)
        );
      expect(dropRules).toEqual([]);
      const page = collapse(source);
      expect(page).toMatch(/generic/i);
      expect(page).toMatch(/\b(six|6) (generic )?pillars\b/i);
      expect(page).not.toMatch(/Azure[^.|]{0,40}\b(5|five) pillars/i);
    });
});

describe('AC-15: war reports carry a Web and Deployment concerns section', () => {
  for (const template of ['design-report.md', 'implementation-report.md'])
    it(`war/templates/${template} has a "Web and Deployment concerns" findings section`, () => {
      const source = read(path.join(canonical, 'skills/war/templates', template));
      expect(source).toMatch(/^#{2,4}\s+Web and Deployment concerns/im);
    });

  for (const reference of ['01-design.md', '02-implementation.md'])
    it(`war/references/${reference} fills the section from the Web/ and Deployment/ docs`, () => {
      const page = collapse(read(path.join(canonical, 'skills/war/references', reference)));
      expect(page).toMatch(/Web and Deployment concerns/i);
      expect(page).toContain('Web/');
      expect(page).toContain('Deployment/');
    });

  it('the war pillar argument is unchanged', () => {
    const source = read(path.join(canonical, 'skills/war/TEMPLATE.md'));
    expect(source).toMatch(/remaining version\/pillar input/);
  });
});

describe('AC-16: dev and design reviewers are briefed with the NFR concern docs', () => {
  const BRIEFS = [
    'skills/dev/patterns/satellite-review.md',
    'skills/dev/references/03-plan.md',
    'skills/dev/references/05-test.md',
    'skills/design/patterns/design-architect-review.md',
    'skills/design/patterns/waf-review.md',
    'skills/design/references/03-frame.md',
  ];
  for (const brief of BRIEFS)
    it(`${brief} points the reviewer at the concern docs and their groups`, () => {
      const page = collapse(read(path.join(canonical, brief)));
      expect(page).toMatch(/Non-Functional Concerns\/index\.md/);
      expect(page).toMatch(/every file in the folder/i);
      expect(page).toMatch(/Well Architected always/i);
      expect(page).toMatch(/\bWeb\b[^.]*front end/i);
      expect(page).toMatch(/\bDeployment\b[^.]*(pipeline|secrets)/i);
    });
});

describe('AC-17: patch apply populates missing NFR concern docs', () => {
  const applySource = () => read(path.join(pkg, 'references/patch/05-patch-apply.md'));
  /** Only the "NFR concern docs" section, so a phrase elsewhere on the page cannot pass. */
  const apply = () => {
    const body = section(applySource(), 'NFR concern docs');
    expect(body, 'NFR concern docs section').toBeDefined();
    return collapse(body ?? '');
  };
  /** One numbered step of the section, from `n.` up to the next step. */
  const step = (n: number) => {
    const match = new RegExp(`(?:^|\\s)${n}\\. (.*?)(?=\\s${n + 1}\\. |$)`).exec(apply());
    expect(match, `step ${n}`).not.toBeNull();
    return match?.[1] ?? '';
  };

  it('has a fixed NFR concern docs step that reads the interfaces from the package', () => {
    const page = apply();
    expect(page).toContain(
      'package:canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/'
    );
    expect(page).toMatch(/never copy an interface/i);
  });

  it('writes each missing concern doc in the active version after the defaults are confirmed', () => {
    const page = apply();
    expect(page).toMatch(/active (HLD )?version/i);
    expect(page).toMatch(/missing/i);
    expect(page).toMatch(/Q11b/);
    expect(page).toMatch(/defaults?\b[^.]*\bconfirm|confirm[^.]*\bdefaults?\b/i);
    expect(page).toMatch(/Non-Functional Concerns\/index\.md/);
  });

  it('carries targets from flat NFR docs into the concern docs, then retires the flat files', () => {
    const page = apply();
    expect(page).toMatch(/flat/i);
    expect(page).toMatch(/carr(y|ies)[^.]*target/i);
    expect(page).toMatch(/retire/i);
    expect(page).toMatch(/nothing (is )?lost|every target/i);
  });

  it('removes interface copies an earlier apply installed at the HLD root', () => {
    expect(step(2)).toMatch(/HLD root[^.]*(remove|delete)|(remove|delete)[^.]*HLD root/i);
  });

  it('step 2 withdraws the copies’ mappings even when no copy exists, and records it', () => {
    const text = step(2);
    expect(text).toMatch(/registry rows?/i);
    expect(text).toMatch(/state\/index\.json/);
    expect(text).toMatch(/known[- ]absence/i);
    expect(text).toMatch(/even when no copy (exists|is on disk)/i);
    expect(text).toMatch(/operation record/i);
  });

  it('flat files are Markdown directly in the folder, minus index.md, log.md and 00 Overview.md', () => {
    const text = step(5);
    expect(text).toMatch(/directly in `?Non-Functional Concerns\/`?/i);
    for (const excluded of ['index.md', 'log.md', '00 Overview.md'])
      expect(text).toContain(excluded);
    expect(text).toMatch(/subfolder[^.]*never flat/i);
  });

  it('skips the step when there is no HLD README or no active version, without marking it complete', () => {
    const page = apply();
    expect(page).toMatch(/no `docs\/Target Architecture \(HLD\)\/README\.md`/);
    expect(page).toMatch(/no active version/i);
    expect(page).toMatch(/skip the step/i);
    expect(page).toMatch(/report why/i);
    expect(page).toMatch(/(do not|never) mark it complete/i);
  });

  it('follows section 3: shared deployment actions, partial status and scope', () => {
    const page = apply();
    expect(page).toMatch(/provider: "shared"/);
    expect(page).toMatch(/deployment actions?/i);
    expect(page).toMatch(/unfinished[^.]*partial/i);
    expect(page).toMatch(/record-version/);
    expect(page).toMatch(/unscoped current-source/i);
    expect(page).toMatch(/scope includes the docs/i);
    expect(page).toMatch(/declined[^.]*record/i);
  });

  it('step 4 matches generic file names', () => {
    expect(step(4)).toMatch(/generic (file )?names?/i);
  });

  it('never carries interface links into a concern doc and links NFR Intent from the doc’s depth', () => {
    const page = apply();
    expect(page).toMatch(/never carry[^.]*interface links?/i);
    expect(page).toMatch(/05 NFR Intent\.md[^.]*(own )?depth|depth[^.]*05 NFR Intent\.md/i);
  });

  it('step 7 widens the nfr-pillar structure row to nested Markdown', () => {
    const text = step(7);
    expect(text).toContain('nfr-pillar');
    expect(text).toContain('.harness/state/registry.md');
    expect(text).toContain('**/*.md');
  });

  it('step 8 fixes the root instruction file’s NFR pointer', () => {
    expect(step(8)).toMatch(/root instruction file[^.]*NFR pointer/i);
  });

  it('step 1 of apply keeps the interfaces package-only, never mapped or deployed', () => {
    const first = collapse(section(applySource(), '1 — Select') ?? '');
    expect(first).toContain('canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/**');
    expect(first).toMatch(/package-only[^.]*never (mapped|map)/i);
  });
});

describe('Patch contracts: the NFR interfaces are package-only', () => {
  const GLOB = 'canonical/docs/Target Architecture (HLD)/Non-Functional Concerns/**';
  for (const contract of ['06-patch-state.md', '07-patch-prepare.md'])
    it(`${contract} says the interfaces are never mapped or deployed`, () => {
      const page = collapse(read(path.join(pkg, 'references/patch', contract)));
      expect(page).toContain(GLOB);
      expect(page).toMatch(/never mapped or deployed/i);
    });

  it('06 lets canonical-only cover these package-only canonical docs', () => {
    const page = collapse(read(path.join(pkg, 'references/patch/06-patch-state.md')));
    expect(page).toMatch(/canonical-only[^.]*package-only canonical docs?/i);
  });
});

describe('Guides name the interfaces with their package path', () => {
  for (const guide of ['05 NFR Intent.md', '02 Structure.md'])
    it(`${guide} prefixes every interface code span with package:canonical/docs/`, () => {
      const source = read(path.join(docsDir, guide));
      const spans = source.match(
        /`[^`]*Target Architecture \(HLD\)\/Non-Functional Concerns\/[^`]*`/g
      );
      expect(spans, 'interface code spans').not.toBeNull();
      for (const span of spans ?? []) expect(span).toMatch(/^`package:canonical\/docs\//);
    });
});

describe('war grades each pillar against its concern doc', () => {
  for (const reference of ['01-design.md', '02-implementation.md'])
    it(`war/references/${reference} grades against Well Architected/<Pillar>.md targets`, () => {
      const page = collapse(read(path.join(canonical, 'skills/war/references', reference)));
      expect(page).toMatch(/Well Architected\/<Pillar>\.md/);
      expect(page).toMatch(/grade[^.]*pillar[^.]*targets|targets[^.]*grade/i);
    });
});

describe('Root instructions point at the NFR index', () => {
  it('the What: NFRs rule names Non-Functional Concerns/index.md', () => {
    const source = read(path.join(canonical, 'root-instructions/INTERFACE.md'));
    const rule = collapse(/\*\*What: NFRs\.\*\*[\s\S]*?(?=\n\n)/.exec(source)?.[0] ?? '');
    expect(rule).toContain('Non-Functional Concerns/index.md');
  });
});

describe('Structure: interfaces ship in the package only', () => {
  it('02 Structure does not show installed interfaces at the HLD root', () => {
    const page = collapse(read(path.join(docsDir, '02 Structure.md')));
    expect(page).not.toMatch(/NFR interfaces, installed by the harness/i);
  });
});
