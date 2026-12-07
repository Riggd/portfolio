#!/usr/bin/env node
// One command: Figma export -> DTCG diff -> claude -p classification -> repo update -> Style Dictionary build.
//   node scripts/sync.mjs [--figma <export.json>] [--replay] [--save-cache] [--no-apply] [--no-build] [--init] [--force]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { DEMO_DIR, ROOT, loadRepo, normalizeFigma, validateExport, ignoredVariables } from '../lib/tokens.mjs';
import { diffTokens, diffFingerprint } from '../lib/diff.mjs';
import { classifyLive } from '../lib/classify.mjs';
import { validateClassification } from '../lib/schema.mjs';
import { applyTokens, confirmedRenames, rewriteRefs, nextVersion, writeVersion, changelogEntry, writeChangelog, snapshot, restore, staleRefs, refFiles } from '../lib/apply.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const fail = (m) => { console.error(m); process.exit(1); };
const KNOWN = new Set(['figma', 'replay', 'save-cache', 'no-apply', 'no-build', 'init', 'force']);
for (const a of args.filter((x) => x.startsWith('--') && x !== '--')) if (!KNOWN.has(a.slice(2))) fail(`Unknown flag ${a}. Flags: ${[...KNOWN].map((k) => '--' + k).join(' ')}`);
const opt = (n, d) => {
  if (!args.includes(`--${n}`)) return d;
  const v = args[args.indexOf(`--${n}`) + 1];
  if (!v || v.startsWith('--')) fail(`--${n} needs a value`);
  return v;
};
const P = (...p) => path.join(DEMO_DIR, ...p);
const writeJson = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n');
const log = (m) => console.log(m);

const repo = loadRepo();
const statePath = P('sync-state.json');

if (flag('init')) {
  writeJson(statePath, repo.tokens);
  log(`sync-state.json written (${Object.keys(repo.tokens).length} tokens).`);
  process.exit(0);
}

if (!flag('no-apply')) {
  const dirty = spawnSync(
    'git',
    ['status', '--porcelain', '--', 'packages/acme/tokens', 'packages/acme/package.json', 'packages/acme/CHANGELOG.md', 'packages/acme/src', 'demos/2-token-sync/sync-state.json'],
    { cwd: ROOT, encoding: 'utf8' },
  );
  if (dirty.status === 0 && dirty.stdout.trim()) {
    fail(`Sync-target files have uncommitted changes. Commit or stash them first (or pass --no-apply):\n${dirty.stdout.trimEnd()}`);
  }
}

// A relative --figma path is tried against the current directory first, then the demo folder.
const figmaArg = opt('figma', 'figma/export.json');
const figmaPath = [path.resolve(figmaArg), path.resolve(DEMO_DIR, figmaArg)].find((p) => fs.existsSync(p));
if (!figmaPath) fail(`No Figma export at ${figmaArg} (tried the current directory and ${DEMO_DIR}). Export it with figma/export-snippet.js, or pass --figma fixtures/export-after.json.`);
let exported;
try { exported = JSON.parse(fs.readFileSync(figmaPath, 'utf8')); } catch (e) { fail(`${figmaPath}: not valid JSON (${e.message})`); }
const exportErrors = validateExport(exported, path.relative(process.cwd(), figmaPath) || figmaPath);
if (exportErrors.length) fail(`Invalid Figma export:\n  ${exportErrors.slice(0, 10).join('\n  ')}${exportErrors.length > 10 ? `\n  ... and ${exportErrors.length - 10} more` : ''}`);
const figma = normalizeFigma(exported);
const ignored = ignoredVariables(exported);
if (ignored.length) console.log(`   ignoring ${ignored.length} Figma variable${ignored.length === 1 ? '' : 's'} outside color, space and radius (e.g. ${ignored.slice(0, 3).join(', ')})`);
const base = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : repo.tokens;

const clearStaleOut = () => {
  for (const f of ['classification.json', 'touched.json', 'CHANGELOG.md', 'pr-body.md']) {
    fs.rmSync(P('out', f), { force: true });
  }
};

fs.mkdirSync(P('out'), { recursive: true });

// 1. Deterministic diff.
const diff = diffTokens({ base, code: repo.tokens, figma });
writeJson(P('out/diff.json'), diff);
const s = diff.summary;
log(`1. diff: +${s.added} added, -${s.removed} removed, ~${s.changed} changed, ${s.drift} drift (${diff.groupRenames.length} group rename candidate${diff.groupRenames.length === 1 ? '' : 's'})`);
if (!s.added && !s.removed && !s.changed && !s.drift) { clearStaleOut(); log('Figma and code are in sync. Nothing to do.'); process.exit(0); }

// 2. Judgment calls: live claude -p run, or replay of a cached run.
const diffHash = crypto.createHash('sha256').update(diffFingerprint(diff)).digest('hex').slice(0, 12);
let classification, meta;
if (flag('replay')) {
  const cached = JSON.parse(fs.readFileSync(P('cache/classification.json'), 'utf8'));
  if (cached.diffHash !== diffHash && !flag('force')) { console.error(`Cached classification is for a different diff (${cached.diffHash}, now ${diffHash}). Re-run live, or pass --force.`); process.exit(1); }
  ({ classification, meta } = cached);
  log(`2. classify: replayed from cache (${meta.model})`);
} else {
  log('2. classify: running claude -p ...');
  try { ({ classification, meta } = classifyLive(diff)); } catch (e) { fail(`Classification failed: ${e.message}`); }
}
writeJson(P('out/classification.json'), { diffHash, meta, classification });
for (const c of classification.changes) log(`   ${c.id} ${c.change_type.padEnd(13)} ${c.tokens.join(', ')}${c.to ? ' -> ' + c.to : ''}  breaking=${c.is_breaking} semver=${c.semver}${c.is_drift ? ' DRIFT' : ''}`);

const version = nextVersion(classification.overall_semver);
const entry = changelogEntry(version, classification);
fs.writeFileSync(P('out/CHANGELOG.md'), entry);
log(`3. changelog: ${version} (${classification.overall_semver}) -> out/CHANGELOG.md`);

if (flag('save-cache')) {
  fs.mkdirSync(P('cache'), { recursive: true });
  writeJson(P('cache/classification.json'), { diffHash, meta, classification });
  log('   saved cache/classification.json');
}
if (flag('no-apply')) { log('--no-apply: repo untouched.'); process.exit(0); }

// 3. Write into the repo. Any failure after this point (a thrown error, stale references, a failed build)
// rolls every touched file back, so the repo and sync-state.json never disagree.
const snap = snapshot();
const rollback = (why) => { restore(snap); clearStaleOut(); fail(`${why}\nRolled back: tokens, references, version and changelog are as before; sync-state.json was not touched.`); };
const renames = confirmedRenames(classification);
let touched;
try {
  applyTokens(repo.docs, diff);
  touched = rewriteRefs(renames);
  writeVersion(version);
  writeChangelog(entry);
} catch (e) {
  rollback(`Apply failed: ${e.message}`);
}
log(`4. applied: tokens written, ${renames.length} rename${renames.length === 1 ? '' : 's'} propagated to ${touched.length} file${touched.length === 1 ? '' : 's'}, version ${version}`);
const stale = staleRefs(renames);
if (stale.length) rollback(`Old names survive a confirmed rename:\n  ${stale.join('\n  ')}`);

// 4. Build. Fails loudly if a rename was left half-propagated.
if (!flag('no-build')) {
  const r = spawnSync('pnpm', ['--filter', '@acme/ds', 'run', 'tokens'], { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) rollback('Style Dictionary build failed.');
  log('5. build: Style Dictionary OK');
}

// New baseline: the repo as it is now, except drift, which keeps its old base so it keeps being flagged.
const after = loadRepo().tokens;
for (const n of Object.keys(diff.drift)) { if (base[n]) after[n] = base[n]; else delete after[n]; }
writeJson(statePath, after);

// What this run changed, so open-pr.mjs stages exactly that and nothing else.
const changedFiles = [...new Set([...['tokens/primitive.json', 'tokens/semantic.json', 'package.json', 'CHANGELOG.md', ...touched].map((f) => `packages/acme/${f}`), 'demos/2-token-sync/sync-state.json'])];
writeJson(P('out/touched.json'), changedFiles);
