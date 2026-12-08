#!/usr/bin/env node
// Demo 3 adherence bench: linter vs Sonnet judge vs Gemini Decision 1 over the 30-file seeded corpus.
//   node scripts/bench.mjs [--replay] [--only lint,sonnet,gemini] [--skip gemini] [--resume]
//                          [--sonnet-runs 3] [--gemini-runs 2] [--concurrency 4] [--no-quiz] [--dry-run]
// Live mode calls the models and caches every output under cache/. --replay reads only the cache.
// Always writes cache/results.json and cache/scoreboard.html.
import fs from 'node:fs';
import path from 'node:path';
import { CACHE_DIR, DEMO_DIR, CATEGORY_IDS, answers, corpusFiles, readJson, writeJson, pool, p50 } from '../lib/common.mjs';
import { lintFile, LINT_RULES } from '../lib/lint.mjs';
import { judgeFile, quizSonnet, SONNET_MODEL, PROMPT_VERSION } from '../lib/claude.mjs';
import { buildFileRequest, buildQuizRequest, callDecision, parseAnswers, GEMINI_MODEL } from '../lib/gemini.mjs';
import { scoreRun, scoreQuiz, spread, calibration, agreement } from '../lib/score.mjs';
import { renderScoreboard } from '../lib/scoreboard.mjs';

const envFile = path.resolve(DEMO_DIR, '../../.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const args = process.argv.slice(2);
const KNOWN = ['replay', 'only', 'skip', 'resume', 'sonnet-runs', 'gemini-runs', 'concurrency', 'no-quiz', 'dry-run'];
for (const a of args.filter((x) => x.startsWith('--') && x !== '--')) if (!KNOWN.includes(a.slice(2))) fail(`Unknown flag ${a}. Flags: ${KNOWN.map((k) => '--' + k).join(' ')}`);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
function fail(m) { console.error(m); process.exit(1); }

const ALL = ['lint', 'sonnet', 'gemini'];
const list = (v) => (v ? v.split(',').map((s) => s.trim()) : null);
const only = list(opt('only')) ?? ALL;
const skip = list(opt('skip')) ?? [];
for (const c of [...only, ...skip]) if (!ALL.includes(c)) fail(`Unknown checker "${c}". Checkers: ${ALL.join(', ')}`);
const want = (c) => only.includes(c) && !skip.includes(c);
const REPLAY = flag('replay');
const RESUME = flag('resume');
const QUIZ = !flag('no-quiz');
const SONNET_RUNS = Number(opt('sonnet-runs', 3));
const GEMINI_RUNS = Number(opt('gemini-runs', 2));
const CONC = Number(opt('concurrency', 4));

const files = corpusFiles();
const C = (...p) => path.join(CACHE_DIR, ...p);
const fileKey = (f) => f.replace(/\.tsx$/, '.json');
const runDirs = (checker) =>
  fs.existsSync(C(checker)) ? fs.readdirSync(C(checker)).filter((d) => /^run-\d+$/.test(d)).sort((a, b) => +a.slice(4) - +b.slice(4)) : [];
const log = (m) => console.log(m);

if (flag('dry-run')) {
  log(JSON.stringify(buildFileRequest(files[0].file, files[0].source), null, 2).slice(0, 4000));
  log('\n(dry run: nothing sent. Compare this body with the Decisions API reference before the first live Gemini run.)');
  process.exit(0);
}

const errors = [];
const results = { generated_at: new Date().toISOString(), mode: REPLAY ? 'replay' : 'live', corpus: { files: files.length, seeded: answers.files.filter((a) => a.seeded).length }, categories: CATEGORY_IDS, checkers: {} };

// 1. Linter: deterministic, always run fresh (also cached for reference).
if (want('lint')) {
  const perFile = Object.fromEntries(files.map(({ file, source }) => [file, lintFile(file, source)]));
  writeJson(C('lint', 'results.json'), perFile);
  const s = scoreRun(perFile);
  results.checkers.lint = { label: 'Linter (ESLint)', rules: LINT_RULES, runs: [s], recall: spreadAll([s]), quiz: null };
  log(`lint     recall ${pct(s.overall.recall)}  FP ${pct(s.overall.false_positive_rate)}`);
}

// 2. Sonnet judge via claude -p.
if (want('sonnet')) {
  if (!REPLAY) {
    for (let r = 1; r <= SONNET_RUNS; r++) {
      const dir = C('sonnet', `run-${r}`);
      if (!RESUME) fs.rmSync(dir, { recursive: true, force: true });
      writeJson(path.join(dir, 'run.json'), { model: SONNET_MODEL, prompt_version: PROMPT_VERSION, started_at: new Date().toISOString() });
      let done = 0;
      await pool(files, CONC, async ({ file, source }) => {
        const out = path.join(dir, 'files', fileKey(file));
        if (RESUME && fs.existsSync(out)) return;
        try { writeJson(out, await judgeFile(file, source)); } catch (e) { errors.push(`sonnet run-${r} ${file}: ${e.message}`); }
        process.stdout.write(`\rsonnet   run ${r}/${SONNET_RUNS}: ${++done}/${files.length}`);
      });
      process.stdout.write('\n');
      if (QUIZ && !(RESUME && fs.existsSync(path.join(dir, 'quiz.json')))) {
        try { writeJson(path.join(dir, 'quiz.json'), await quizSonnet()); } catch (e) { errors.push(`sonnet run-${r} quiz: ${e.message}`); }
      }
    }
  }
  const runs = runDirs('sonnet').map((d) => loadRun('sonnet', d, (j) => j));
  results.checkers.sonnet = summarize('Claude Sonnet judge', SONNET_MODEL, runs);
}

// 3. Gemini Decision 1 (per-file with import-scoped rules for maximum accuracy & confidence).
if (want('gemini')) {
  if (!REPLAY) {
    if (!process.env.GEMINI_API_KEY) {
      errors.push('gemini: GEMINI_API_KEY not set; using cached runs if any.');
    } else {
      for (let r = 1; r <= GEMINI_RUNS; r++) {
        const dir = C('gemini', `run-${r}`);
        if (!RESUME) fs.rmSync(dir, { recursive: true, force: true });
        writeJson(path.join(dir, 'run.json'), { model: GEMINI_MODEL, started_at: new Date().toISOString() });
        let done = 0;
        await pool(files, CONC, async ({ file, source }) => {
          const out = path.join(dir, 'files', fileKey(file));
          if (RESUME && fs.existsSync(out)) return;
          try { writeJson(out, await callDecision(buildFileRequest(file, source))); } catch (e) { errors.push(`gemini run-${r} ${file}: ${e.message}`); }
          process.stdout.write(`\rgemini   run ${r}/${GEMINI_RUNS}: ${++done}/${files.length}`);
        });
        process.stdout.write('\n');
        if (QUIZ && !(RESUME && fs.existsSync(path.join(dir, 'quiz.json')))) {
          try { writeJson(path.join(dir, 'quiz.json'), await callDecision(buildQuizRequest())); } catch (e) { errors.push(`gemini run-${r} quiz: ${e.message}`); }
        }
      }
    }
  }
  const parsedRuns = [];
  const runs = runDirs('gemini').map((d) =>
    loadRun('gemini', d, (j, kind) => {
      if (kind === 'quiz') return { answers: parseAnswers(j.raw, Object.keys(buildQuizRequest().questions)), meta: j.meta };
      const parsed = parseAnswers(j.raw, CATEGORY_IDS);
      return { parsed, violations: CATEGORY_IDS.filter((c) => parsed[c].yes).map((c) => ({ category: c, line: null, explanation: `confidence ${parsed[c].confidence}` })), meta: j.meta };
    }, parsedRuns),
  );
  results.checkers.gemini = summarize('Gemini Decision 1', GEMINI_MODEL, runs);
  if (results.checkers.gemini.runs.length) results.checkers.gemini.calibration = calibration(parsedRuns);
}

function loadRun(checker, d, parse, parsedSink) {
  const dir = C(checker, d);
  const perFile = {};
  const parsed = {};
  for (const { file } of files) {
    const p = path.join(dir, 'files', fileKey(file));
    if (!fs.existsSync(p)) continue;
    try {
      const v = parse(readJson(p), 'file');
      perFile[file] = v;
      if (v.parsed) parsed[file] = v.parsed;
    } catch (e) { errors.push(`${checker} ${d} ${file}: ${e.message}`); }
  }
  parsedSink?.push(parsed);
  let quiz = null;
  const q = path.join(dir, 'quiz.json');
  if (fs.existsSync(q)) {
    try { const v = parse(readJson(q), 'quiz'); quiz = { ...scoreQuiz(v.answers), latency_ms: v.meta?.duration_ms ?? null, cost_usd: v.meta?.cost_usd ?? null }; } catch (e) { errors.push(`${checker} ${d} quiz: ${e.message}`); }
  }
  const meta = fs.existsSync(path.join(dir, 'run.json')) ? readJson(path.join(dir, 'run.json')) : {};
  return { id: d, meta, perFile, complete: Object.keys(perFile).length === files.length, quiz };
}

function summarize(label, model, runs) {
  const complete = runs.filter((r) => r.complete);
  for (const r of runs.filter((r) => !r.complete)) errors.push(`${label} ${r.id}: incomplete (${Object.keys(r.perFile).length}/${files.length} files), left out of scores. Re-run with --resume.`);
  const scored = complete.map((r) => ({ id: r.id, started_at: r.meta.started_at ?? null, ...scoreRun(r.perFile), quiz: r.quiz }));
  const out = { label, model, runs: scored, recall: spreadAll(scored),
    quiz: spread(scored, (s) => s.quiz?.accuracy) };
  if (complete.length >= 2) out.agreement_run1_run2 = agreement(complete[0].perFile, complete[1].perFile);
  if (scored.length) log(`${label.padEnd(20)} ${scored.length} run(s)  recall ${pct(out.recall.overall.mean)}  FP ${pct(out.recall.false_positive_rate.mean)}  quiz ${pct(out.quiz?.mean)}`);
  else log(`${label.padEnd(20)} no complete cached runs`);
  return out;
}

function spreadAll(scored) {
  return {
    overall: spread(scored, (s) => s.overall.recall),
    subtle: spread(scored, (s) => s.overall.recall_subtle),
    obvious: spread(scored, (s) => s.overall.recall_obvious),
    false_positive_rate: spread(scored, (s) => s.overall.false_positive_rate),
    latency_ms_p50: spread(scored, (s) => s.latency_ms_p50),
    cost_usd_total: spread(scored, (s) => s.cost_usd_total),
    byCategory: Object.fromEntries(CATEGORY_IDS.map((c) => [c, {
      recall: spread(scored, (s) => s.byCategory[c].recall),
      precision: spread(scored, (s) => s.byCategory[c].precision),
      f1: spread(scored, (s) => s.byCategory[c].f1),
    }])),
  };
}

function pct(x) { return x == null ? '—' : `${Math.round(x * 100)}%`; }

results.errors = errors;
writeJson(C('results.json'), results);
fs.writeFileSync(C('scoreboard.html'), renderScoreboard(results));
log(`\nwrote ${path.relative(process.cwd(), C('results.json'))} and ${path.relative(process.cwd(), C('scoreboard.html'))}`);
if (errors.length) { console.error(`\n${errors.length} problem(s):\n  ${errors.slice(0, 15).join('\n  ')}`); }
if (errors.some((e) => !e.startsWith('gemini: GEMINI_API_KEY'))) process.exitCode = 1;
