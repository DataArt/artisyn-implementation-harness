// The one-time 4.5.0 upgrade command, `scripts/migrate-edges.mjs`. Every fixture
// deploys the canonical graph tool into `docs/.og/` and the shipped `.ogignore`
// defaults, as the 4.5.0 patch bundle does, then builds a legacy SQLite graph.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { migrateEdges, verifyMigration } from './migrate-edges.mjs';
import { calculateGraph } from '../canonical/docs/.og/graph.mjs';
import { migrate, check, reindex } from '../canonical/docs/.og/cli.mjs';
import * as tsv from '../canonical/docs/.og/tsv.mjs';
import {
  EDGES_FILE,
  CACHE_FILE,
  LEGACY_DB_FILE,
  AUTHORITY_FILE,
  PRE_TSV_BACKUP_FILE,
} from '../canonical/docs/.og/constants.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const scriptPath = path.join(here, 'migrate-edges.mjs');
const canonicalOg = path.join(here, '..', 'canonical', 'docs', '.og');
const shippedIgnore = path.join(here, '..', 'canonical', 'docs', 'ogignore');
const LEGACY_MMD_FILE = 'docs/.og/graph.mmd';

/** The schema v1 tables, as 4.2–4.4 OG wrote them. */
const LEGACY_SCHEMA = `
CREATE TABLE docs (
  id TEXT PRIMARY KEY, tier TEXT, type TEXT, path TEXT UNIQUE NOT NULL, title TEXT,
  description TEXT, tags TEXT, created_at TEXT, modified_at TEXT, indexed_at TEXT
);
CREATE TABLE edges (
  from_id TEXT NOT NULL, to_id TEXT NOT NULL, edge_type TEXT NOT NULL,
  derived INTEGER NOT NULL, UNIQUE(from_id, to_id, edge_type)
);`;

function writeDoc(root, relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  return full;
}

/** Copy the canonical graph modules (never the tests) into the project, as the bundle does. */
function deployTool(dir) {
  const og = path.join(dir, 'docs', '.og');
  fs.mkdirSync(og, { recursive: true });
  for (const file of fs.readdirSync(canonicalOg))
    if (file.endsWith('.mjs') && !file.endsWith('.test.mjs'))
      fs.copyFileSync(path.join(canonicalOg, file), path.join(og, file));
}

async function withDir(fn) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'og-migrate-edges-')));
  try {
    return await fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function sha(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** Every file under `dir` except `.git/`, as `relPath → sha256`. */
function snapshot(dir) {
  const out = {};
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else out[path.relative(dir, full)] = sha(full);
    }
  };
  walk(dir);
  return out;
}

function git(dir, args) {
  const result = spawnSync('git', args, {
    cwd: dir,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'Fixture',
      GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
      GIT_COMMITTER_NAME: 'Fixture',
      GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
    },
  });
  assert.equal(result.status, 0, `git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
}

function commitAll(dir) {
  git(dir, ['init', '-q']);
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-q', '-m', 'fixture']);
}

const DEFAULT_AUTHORED = [
  ['aaaa0001', 'bbbb0001', 'references'],
  ['cccc0001', 'aaaa0001', 'story-to-product'],
];

/** The 4.4 scope as `.ogignore` lines: every index.md and log.md except `docs/index.md`. */
const LEGACY_SCOPE = 'docs/*/**/index.md\ndocs/**/log.md\n';

/** An OKF-complete project with three docs, the deployed tool, the shipped `.ogignore`
 * defaults, a legacy graph that matches the docs exactly and the legacy `graph.mmd`.
 * The legacy graph is built with the 4.4 scope; the shipped defaults are written
 * after it, as the patch bundle adds them. `home` adds a `docs/index.md` with an
 * id, which 4.4 indexed as an ordinary doc. */
async function legacyProject(dir, { authored = DEFAULT_AUTHORED, version = 1, home = false } = {}) {
  deployTool(dir);
  writeDoc(dir, 'docs/.ogignore', LEGACY_SCOPE);
  writeDoc(dir, 'docs/.og/og.config.json', '{"productDir": "docs/Harness"}\n');
  writeDoc(
    dir,
    'docs/Harness/A.md',
    '---\nid: aaaa0001\ntitle: A\ndescription: First\ntags: [marine]\ntype: Product Concept\n---\n\n# A\n'
  );
  writeDoc(
    dir,
    'docs/Harness/B.md',
    '---\nid: bbbb0001\ntitle: B\ndescription: Second\ntags: [marine]\ntype: Product Concept\n---\n\n# B\n'
  );
  writeDoc(
    dir,
    'docs/Engineering Guide/C.md',
    '---\nid: cccc0001\ntitle: C\ndescription: Third\ntags: [guide]\ntype: Guide\n---\n\n# C\n'
  );
  if (home)
    writeDoc(
      dir,
      'docs/index.md',
      '---\nid: home0001\ntitle: Home\ndescription: Home\ntags: [home]\ntype: Reference\n---\n\n# Home\n'
    );
  writeDoc(dir, EDGES_FILE, tsv.serializeEdges([]));
  await migrate({ dir, allowDirty: true });
  fs.rmSync(path.join(dir, EDGES_FILE));
  fs.rmSync(path.join(dir, CACHE_FILE), { force: true });
  const records = authored.map(([from_id, to_id, edge_type]) => ({ from_id, to_id, edge_type }));
  const graph = calculateGraph(dir, { authored: records });
  const dbPath = path.join(dir, LEGACY_DB_FILE);
  const db = new DatabaseSync(dbPath);
  try {
    db.exec(LEGACY_SCHEMA);
    db.exec(`PRAGMA user_version = ${version}`);
    const doc = db.prepare(
      'INSERT INTO docs (id, tier, type, path, title, description, tags, created_at, modified_at, indexed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const d of graph.docs)
      doc.run(
        d.id,
        d.tier,
        d.type,
        d.path,
        d.title,
        d.description,
        d.tags,
        d.created_at,
        d.modified_at,
        '2026-12-01T00:00:00.000Z'
      );
    const edge = db.prepare(
      'INSERT INTO edges (from_id, to_id, edge_type, derived) VALUES (?, ?, ?, ?)'
    );
    for (const e of graph.edges) edge.run(e.from_id, e.to_id, e.edge_type, e.derived);
  } finally {
    db.close();
  }
  writeDoc(dir, LEGACY_MMD_FILE, 'mindmap\n  root((docs))\n');
  fs.copyFileSync(shippedIgnore, path.join(dir, 'docs/.ogignore'));
  return dbPath;
}

/** Run a statement against the legacy DB. */
function legacyExec(dir, sql) {
  const db = new DatabaseSync(path.join(dir, LEGACY_DB_FILE));
  try {
    db.exec(sql);
  } finally {
    db.close();
  }
}

function runScript(dir, args) {
  return spawnSync(process.execPath, [scriptPath, ...args], { cwd: dir, encoding: 'utf8' });
}

const exists = (dir, rel) => fs.existsSync(path.join(dir, rel));

test('migrate-edges exports authored edges exactly, records authority, keeps a backup and removes the legacy files', async () => {
  await withDir(async (dir) => {
    const dbPath = await legacyProject(dir);
    const sourceSha = sha(dbPath);
    writeDoc(dir, CACHE_FILE, '{"stale": true}\n');
    const markdown = Object.fromEntries(
      Object.entries(snapshot(dir)).filter(([rel]) => rel.endsWith('.md'))
    );
    const report = await migrateEdges({ dir });
    assert.equal(report.status, 'migrated');
    assert.equal(report.counts.authored, 2);
    assert.deepEqual(report.removed, [LEGACY_DB_FILE, LEGACY_MMD_FILE]);
    assert.deepEqual(report.leavingScope, []);
    const text = fs.readFileSync(path.join(dir, EDGES_FILE), 'utf8');
    assert.deepEqual(
      tsv.parseEdges(text).edges.map((e) => [e.from_id, e.to_id, e.edge_type]),
      DEFAULT_AUTHORED
    );
    assert.equal(exists(dir, LEGACY_DB_FILE), false, 'legacy SQLite removed');
    assert.equal(exists(dir, LEGACY_MMD_FILE), false, 'graph.mmd removed');
    assert.equal(sha(path.join(dir, PRE_TSV_BACKUP_FILE)), sourceSha, 'backup equals source');
    assert.equal(
      fs.readFileSync(path.join(dir, CACHE_FILE), 'utf8'),
      '{"stale": true}\n',
      'cache kept'
    );
    const record = JSON.parse(fs.readFileSync(path.join(dir, AUTHORITY_FILE), 'utf8'));
    assert.equal(record.source.sha256, sourceSha);
    assert.equal(record.export.sha256, sha(path.join(dir, EDGES_FILE)));
    for (const [rel, hash] of Object.entries(markdown))
      assert.equal(sha(path.join(dir, rel)), hash);
    assert.equal((await verifyMigration({ dir })).ok, true);
    assert.equal((await check({ dir })).counts.edgeErrors, 0);
  });
});

test('in a Git repository the legacy files are untracked, then deleted; backup, cache and edges.tsv stay', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    commitAll(dir);
    writeDoc(dir, CACHE_FILE, '{}\n');
    const report = await migrateEdges({ dir });
    assert.deepEqual(report.removed, [LEGACY_DB_FILE, LEGACY_MMD_FILE]);
    assert.equal(git(dir, ['ls-files', '--', LEGACY_DB_FILE, LEGACY_MMD_FILE]), '');
    const status = git(dir, ['status', '--porcelain', '--', 'docs/.og']);
    assert.match(status, /^D {2}docs\/\.og\/docs-operational-graph\.sqlite$/m);
    assert.match(status, /^D {2}docs\/\.og\/graph\.mmd$/m);
    for (const rel of [PRE_TSV_BACKUP_FILE, CACHE_FILE, EDGES_FILE, AUTHORITY_FILE])
      assert.ok(exists(dir, rel), rel);
  });
});

test('a rerun after the switch verifies and changes nothing', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    commitAll(dir);
    await migrateEdges({ dir });
    const before = snapshot(dir);
    const index = git(dir, ['ls-files', '-s']);
    const again = await migrateEdges({ dir });
    assert.equal(again.status, 'already-migrated');
    assert.deepEqual(again.removed, []);
    assert.deepEqual(snapshot(dir), before);
    assert.equal(git(dir, ['ls-files', '-s']), index);
  });
});

test('a rerun finishes a removal interrupted before git rm, and changes nothing else', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    commitAll(dir);
    await migrateEdges({ dir });
    // The state of a run that stopped right after writing the authority record.
    git(dir, ['reset', '-q', '--', LEGACY_DB_FILE, LEGACY_MMD_FILE]);
    git(dir, ['checkout', '--', LEGACY_DB_FILE, LEGACY_MMD_FILE]);
    assert.ok(exists(dir, LEGACY_DB_FILE));
    const others = (snap) =>
      Object.fromEntries(
        Object.entries(snap).filter(([rel]) => rel !== LEGACY_DB_FILE && rel !== LEGACY_MMD_FILE)
      );
    const before = others(snapshot(dir));
    const again = await migrateEdges({ dir });
    assert.equal(again.status, 'already-migrated');
    assert.deepEqual(again.removed, [LEGACY_DB_FILE, LEGACY_MMD_FILE]);
    assert.equal(exists(dir, LEGACY_DB_FILE), false);
    assert.equal(exists(dir, LEGACY_MMD_FILE), false);
    assert.equal(git(dir, ['ls-files', '--', LEGACY_DB_FILE, LEGACY_MMD_FILE]), '');
    assert.deepEqual(snapshot(dir), before);
  });
});

test('a rerun finishes a removal interrupted after git rm, before the files were deleted', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    commitAll(dir);
    await migrateEdges({ dir });
    fs.copyFileSync(path.join(dir, PRE_TSV_BACKUP_FILE), path.join(dir, LEGACY_DB_FILE));
    writeDoc(dir, LEGACY_MMD_FILE, 'mindmap\n');
    const again = await migrateEdges({ dir });
    assert.equal(again.status, 'already-migrated');
    assert.deepEqual(again.removed, [LEGACY_DB_FILE, LEGACY_MMD_FILE]);
    assert.equal(exists(dir, LEGACY_DB_FILE), false);
    assert.equal(exists(dir, LEGACY_MMD_FILE), false);
  });
});

test('a rerun refuses and removes nothing when the legacy file is back with other bytes', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    await migrateEdges({ dir });
    writeDoc(dir, LEGACY_DB_FILE, 'a different graph');
    const before = snapshot(dir);
    await assert.rejects(() => migrateEdges({ dir }), /does not verify[\s\S]*differs/);
    assert.deepEqual(snapshot(dir), before);
    const verified = await verifyMigration({ dir });
    assert.equal(verified.ok, false);
    assert.match(verified.problems.join('\n'), /differs from the migrated source/);
  });
});

for (const [name, mutate, reason] of [
  [
    'OKF migration still pending',
    (dir) =>
      writeDoc(
        dir,
        'docs/Harness/Old.md',
        '---\nid: old00001\npurpose: legacy key\n---\n\n# Old\n'
      ),
    /OKF/,
  ],
  [
    'an invalid og.config.json',
    (dir) => writeDoc(dir, 'docs/.og/og.config.json', '{"productDir": "apps/x"}\n'),
    /config/,
  ],
  ['a legacy schema other than v1', (dir) => legacyExec(dir, 'PRAGMA user_version = 0'), /schema/],
  [
    'an authored edge whose endpoint no longer resolves',
    (dir) => fs.rmSync(path.join(dir, 'docs/Harness/B.md')),
    /bbbb0001/,
  ],
  [
    'a derived-edge mismatch',
    (dir) => legacyExec(dir, "INSERT INTO edges VALUES ('aaaa0001','cccc0001','keyword-match',1)"),
    /derived/i,
  ],
  [
    'a node mismatch (stale legacy graph)',
    (dir) =>
      writeDoc(
        dir,
        'docs/Harness/New.md',
        '---\nid: new00001\ntitle: New\ndescription: x\ntags: [x]\ntype: Product Concept\n---\n\n# New\n'
      ),
    /node/i,
  ],
  [
    'a divergent existing edges.tsv',
    (dir) =>
      writeDoc(
        dir,
        EDGES_FILE,
        tsv.serializeEdges([{ from_id: 'aaaa0001', to_id: 'cccc0001', edge_type: 'references' }])
      ),
    /divergent/,
  ],
  [
    'a docs/.og without the 4.5.0 tool',
    (dir) => fs.rmSync(path.join(dir, 'docs/.og/graph.mjs')),
    /Apply the 4\.5\.0 patch bundle first/,
  ],
]) {
  test(`migrate-edges refuses ${name} and writes nothing`, async () => {
    await withDir(async (dir) => {
      await legacyProject(dir);
      commitAll(dir);
      mutate(dir);
      const before = snapshot(dir);
      const index = git(dir, ['ls-files', '-s']);
      await assert.rejects(() => migrateEdges({ dir }), reason);
      assert.deepEqual(snapshot(dir), before, 'nothing written, not even the protected backup');
      assert.equal(git(dir, ['ls-files', '-s']), index, 'nothing untracked');
      assert.equal(exists(dir, PRE_TSV_BACKUP_FILE), false);
      assert.equal(exists(dir, AUTHORITY_FILE), false);
      assert.equal(exists(dir, CACHE_FILE), false);
      assert.ok(exists(dir, LEGACY_DB_FILE) && exists(dir, LEGACY_MMD_FILE));
    });
  });
}

test('after an interruption that installed an identical edges.tsv, a rerun finishes the switch', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    const records = DEFAULT_AUTHORED.map(([from_id, to_id, edge_type]) => ({
      from_id,
      to_id,
      edge_type,
    }));
    writeDoc(dir, EDGES_FILE, tsv.serializeEdges(records));
    const report = await migrateEdges({ dir });
    assert.equal(report.status, 'migrated');
    assert.ok(exists(dir, AUTHORITY_FILE));
    assert.equal(exists(dir, LEGACY_DB_FILE), false);
  });
});

test('--verify fails without authority and passes once migrated', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    const missing = await verifyMigration({ dir });
    assert.equal(missing.ok, false);
    assert.match(missing.problems.join('\n'), /authority/);
    await migrateEdges({ dir });
    assert.equal((await verifyMigration({ dir })).ok, true);
  });
});

test('the CLI exits 1 on refusal, then migrates from the project root with exit 0', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    writeDoc(
      dir,
      EDGES_FILE,
      tsv.serializeEdges([{ from_id: 'aaaa0001', to_id: 'cccc0001', edge_type: 'references' }])
    );
    const refused = runScript(dir, ['--dir', '.']);
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /divergent/);
    assert.ok(exists(dir, LEGACY_DB_FILE));
    fs.rmSync(path.join(dir, EDGES_FILE));
    const done = runScript(dir, ['--dir', '.']);
    assert.equal(done.status, 0, done.stderr);
    const report = JSON.parse(done.stdout);
    assert.equal(report.status, 'migrated');
    assert.deepEqual(report.removed, [LEGACY_DB_FILE, LEGACY_MMD_FILE]);
    const verified = runScript(dir, ['--dir', '.', '--verify']);
    assert.equal(verified.status, 0, verified.stderr);
  });
});

test('the CLI refuses without --dir', () => {
  const result = spawnSync(process.execPath, [scriptPath], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /--dir is required/);
});

test('a legacy-only mirrors row (the old reindex never removed them) is reported and dropped', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    legacyExec(dir, "INSERT INTO edges VALUES ('aaaa0001','lld-folder:Renamed','mirrors-gap',1)");
    const report = await migrateEdges({ dir });
    assert.equal(report.status, 'migrated');
    assert.deepEqual(report.droppedStaleMirrors, ['aaaa0001 lld-folder:Renamed mirrors-gap']);
    const record = JSON.parse(fs.readFileSync(path.join(dir, AUTHORITY_FILE), 'utf8'));
    assert.deepEqual(record.parity.droppedStaleMirrors, report.droppedStaleMirrors);
  });
});

test('a mirrors edge only the rebuild has still refuses the switch', async () => {
  await withDir(async (dir) => {
    writeDoc(
      dir,
      'docs/Target Architecture (HLD)/v1/Containers/Web.md',
      '---\nid: web00001\n---\n\n# Web\n'
    );
    await legacyProject(dir);
    legacyExec(dir, "DELETE FROM edges WHERE edge_type LIKE 'mirrors-%'");
    await assert.rejects(
      () => migrateEdges({ dir }),
      /rebuilt only: web00001 lld-folder:Web mirrors-gap/
    );
    assert.equal(exists(dir, AUTHORITY_FILE), false);
    assert.ok(exists(dir, LEGACY_DB_FILE));
  });
});

test('a docs/index.md node that the shipped defaults now exclude keeps its edges in the export; reindex prunes and lists them', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir, {
      home: true,
      authored: [...DEFAULT_AUTHORED, ['cccc0001', 'home0001', 'references']],
    });
    const report = await migrateEdges({ dir });
    assert.equal(report.status, 'migrated');
    assert.equal(report.counts.authored, 3, 'the export is exact');
    assert.deepEqual(report.leavingScope, [
      { edge: 'references', fromId: 'cccc0001', toId: 'home0001', leftPath: 'docs/index.md' },
    ]);
    assert.match(report.next, /reindex-graph/);
    const record = JSON.parse(fs.readFileSync(path.join(dir, AUTHORITY_FILE), 'utf8'));
    assert.deepEqual(record.parity.leavingScope, report.leavingScope);
    const indexed = await reindex({ dir });
    assert.deepEqual(
      indexed.orphanedAuthored.map(({ edge, fromId, toId }) => ({ edge, fromId, toId })),
      [{ edge: 'references', fromId: 'cccc0001', toId: 'home0001' }]
    );
    assert.equal((await check({ dir })).counts.edgeErrors, 0);
  });
});

test('a refused audit leaves no backup, so a rerun after rebuilding the legacy graph is not blocked', async () => {
  await withDir(async (dir) => {
    const dbPath = await legacyProject(dir);
    writeDoc(
      dir,
      'docs/Harness/New.md',
      '---\nid: new00001\ntitle: New\ndescription: x\ntags: [x]\ntype: Product Concept\n---\n\n# New\n'
    );
    await assert.rejects(
      () => migrateEdges({ dir }),
      (error) => {
        assert.match(error.message, /Node parity failed/);
        assert.match(
          error.message,
          /git archive <commit>:\.\/docs\/\.og/,
          'recovery runs the 4.4 tooling from Git'
        );
        assert.match(
          error.message,
          /rerun node <implementation-harness package>\/scripts\/migrate-edges\.mjs --dir \./
        );
        return true;
      }
    );
    assert.equal(exists(dir, PRE_TSV_BACKUP_FILE), false, 'no backup from a refused run');

    // What the 4.4 build does: the legacy graph now lists the new doc too.
    const node = calculateGraph(dir, {
      authored: DEFAULT_AUTHORED.map(([from_id, to_id, edge_type]) => ({
        from_id,
        to_id,
        edge_type,
      })),
      allowLegacy: true,
    }).docs.find((d) => d.id === 'new00001');
    const db = new DatabaseSync(dbPath);
    try {
      db.prepare(
        'INSERT INTO docs (id, tier, type, path, title, description, tags, created_at, modified_at, indexed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        node.id,
        node.tier,
        node.type,
        node.path,
        node.title,
        node.description,
        node.tags,
        node.created_at,
        node.modified_at,
        'x'
      );
    } finally {
      db.close();
    }
    const rebuiltSha = sha(dbPath);
    const report = await migrateEdges({ dir });
    assert.equal(report.status, 'migrated');
    assert.equal(
      sha(path.join(dir, PRE_TSV_BACKUP_FILE)),
      rebuiltSha,
      'backup is the rebuilt source'
    );
  });
});

test('an existing backup that differs from the legacy source still refuses, after the audit, with nothing switched', async () => {
  await withDir(async (dir) => {
    await legacyProject(dir);
    fs.writeFileSync(path.join(dir, PRE_TSV_BACKUP_FILE), 'an older copy');
    await assert.rejects(() => migrateEdges({ dir }), /exists and differs/);
    assert.equal(fs.readFileSync(path.join(dir, PRE_TSV_BACKUP_FILE), 'utf8'), 'an older copy');
    assert.equal(exists(dir, EDGES_FILE), false);
    assert.equal(exists(dir, AUTHORITY_FILE), false);
    assert.equal(exists(dir, 'docs/.og/.edges.lock'), false);
    assert.ok(exists(dir, LEGACY_DB_FILE), 'no removal without a switch');
  });
});
