// Checker 2: Claude Sonnet as an LLM judge, run as headless Claude Code (claude -p).
// Runs from an empty temp dir with no tools, so the judge sees only the prompt (never answers.json).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { rules, categories, CATEGORY_IDS, numbered, comprehension } from './common.mjs';

export const SONNET_MODEL = process.env.DEMO3_SONNET_MODEL || 'claude-sonnet-5-5';
const TIMEOUT_MS = Number(process.env.DEMO3_TIMEOUT_MS) || 240_000;
const HINT = 'Re-run with --replay to use cached results.';
const EMPTY_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'demo3-judge-'));

// Pinned prompts. Changing these invalidates cached runs: bump PROMPT_VERSION.
export const PROMPT_VERSION = 1;

const JUDGE_SYSTEM = [
  'You are a strict design-system reviewer for Acme DS, a React design system.',
  'You review one TSX file at a time against the Acme usage rules below and report every violation.',
  'Use only these 7 category ids for violations:',
  ...categories.map((c) => `- ${c.id}: ${c.question}`),
  '',
  'Report a violation only when the file breaks an Acme rule. Do not report code style, naming, accessibility or',
  'other issues outside these categories. A file may have no violations; then return an empty list.',
  'For each violation give the category id, the line number (from the numbered listing) and a one-sentence explanation.',
  '',
  'Acme usage rules (acme.rules.json):',
  JSON.stringify({ principles: rules.principles, tokens: rules.tokens, components: rules.components, deprecated: rules.deprecated }, null, 1),
].join('\n');

const JUDGE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['violations'],
  properties: {
    violations: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['category', 'line', 'explanation'],
        properties: { category: { type: 'string', enum: CATEGORY_IDS }, line: { type: 'integer' }, explanation: { type: 'string' } },
      },
    },
  },
};

const QUIZ_SYSTEM = [
  'You answer multiple-choice questions about Acme DS, a React design system, using only the usage rules below.',
  'Acme usage rules (acme.rules.json):',
  JSON.stringify({ principles: rules.principles, tokens: rules.tokens, components: rules.components, deprecated: rules.deprecated }, null, 1),
].join('\n');

const QUIZ_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['answers'],
  properties: {
    answers: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'answer'],
        properties: { id: { type: 'string' }, answer: { type: 'string', enum: ['a', 'b', 'c', 'd'] } },
      },
    },
  },
};

function claudeP(system, prompt, schema) {
  const args = ['-p', prompt, '--model', SONNET_MODEL, '--output-format', 'json', '--json-schema', JSON.stringify(schema),
    '--system-prompt', system, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence'];
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const child = spawn('claude', args, { cwd: EMPTY_DIR, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const timer = setTimeout(() => child.kill('SIGTERM'), TIMEOUT_MS);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => {
      clearTimeout(timer);
      reject(new Error(e.code === 'ENOENT' ? `The claude CLI was not found on PATH. Install it and log in. ${HINT}` : `Could not run claude: ${e.message}. ${HINT}`));
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      const wall_ms = Date.now() - t0;
      if (signal) return reject(new Error(`claude -p was stopped (${signal}) after ${wall_ms} ms. ${HINT}`));
      if (code !== 0) return reject(new Error(`claude -p failed (exit ${code}): ${(err || out).trim().slice(0, 800)}. ${HINT}`));
      let env;
      try { env = JSON.parse(out); } catch { return reject(new Error(`claude -p returned non-JSON output: ${out.slice(0, 200)}`)); }
      if (env.is_error) return reject(new Error(`claude -p reported an error: ${String(env.result).slice(0, 500)}`));
      let body = env.structured_output;
      if (!body) { try { body = JSON.parse(env.result); } catch { return reject(new Error(`claude -p result is not JSON: ${String(env.result).slice(0, 200)}`)); } }
      resolve({ body, meta: { model: SONNET_MODEL, models_used: Object.keys(env.modelUsage ?? {}), prompt_version: PROMPT_VERSION, duration_ms: env.duration_ms ?? wall_ms, cost_usd: env.total_cost_usd ?? null } });
    });
  });
}

export async function judgeFile(file, source) {
  const { body, meta } = await claudeP(JUDGE_SYSTEM, `Review ${file}:\n\n${numbered(source)}`, JUDGE_SCHEMA);
  const violations = (body.violations ?? []).filter((v) => CATEGORY_IDS.includes(v.category));
  return { violations, meta };
}

export async function quizSonnet() {
  const qs = comprehension.questions.map((q) => `${q.id}. ${q.question}\n${Object.entries(q.options).map(([k, v]) => `   ${k}) ${v}`).join('\n')}`).join('\n\n');
  const { body, meta } = await claudeP(QUIZ_SYSTEM, `Answer every question. Return one answer per id.\n\n${qs}`, QUIZ_SCHEMA);
  return { answers: Object.fromEntries((body.answers ?? []).map((a) => [a.id, { answer: a.answer }])), meta };
}
