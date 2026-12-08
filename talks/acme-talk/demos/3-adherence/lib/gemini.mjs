// Checker 3: Gemini Decision 1, the one checker that isn't an agent. One request per file carries 7 yes/no
// (`noul`) questions (one per category, from acme.rules.json). To keep input tokens low without cross-file
// interference, each file request receives a 1-line component catalog plus detailed rules only for the
// components referenced in that file; the 1-shot quiz receives the full rules JSON.
//
// Targets the Gemini Decisions API (`POST /v1beta/decisions`, model `gemini-decision-1`).
// The endpoint can be overridden with GEMINI_DECISION_ENDPOINT without editing code.
import { categories, comprehension, rules } from './common.mjs';

export const GEMINI_MODEL = process.env.GEMINI_DECISION_MODEL || 'gemini-decision-1';
const ENDPOINT = () =>
  process.env.GEMINI_DECISION_ENDPOINT || 'https://generativelanguage.googleapis.com/v1beta/decisions';
const TIMEOUT_MS = Number(process.env.DEMO3_TIMEOUT_MS) || 120_000;

const FULL_RULES_JSON = JSON.stringify({
  principles: rules.principles,
  tokens: rules.tokens,
  components: rules.components,
  deprecated: rules.deprecated,
});

const COMPONENT_NAMES = Object.keys(rules.components);
const COMPONENT_CATALOG = COMPONENT_NAMES.map((name) => {
  const c = rules.components[name];
  if (c.deprecated) return `${name} (DEPRECATED -> ${c.replacement})`;
  const summary = typeof c.guidance === 'string' ? c.guidance.split('.')[0] : 'Action button (primary/secondary/destructive/ghost)';
  return `${name}: ${summary}`;
}).join('; ');

const TOKEN_RULES_COMPACT = [
  `Spacing scale: ${rules.tokens.spacingScale.join(', ')}`,
  ...rules.tokens.rules.map((t) => `- ${t.rule}`),
].join('\n');

function formatComponentDetail(name) {
  const c = rules.components[name];
  const g = typeof c.guidance === 'string'
    ? c.guidance
    : Object.entries(c.guidance).map(([k, v]) => `${k}: ${v}`).join(' ');
  const dont = c.dont?.length ? ` Don't: ${c.dont.join(' ')}` : '';
  const dep = c.deprecated ? ` [DEPRECATED -> ${c.replacement}]` : '';
  return `- ${name}${dep}: ${g}${dont}`;
}

export function buildScopedRules(source) {
  const used = COMPONENT_NAMES.filter((name) => new RegExp(`\\b${name}\\b`).test(source));
  const lines = [
    `Acme DS components: ${COMPONENT_CATALOG}`,
    TOKEN_RULES_COMPACT,
  ];
  if (used.length) {
    lines.push('Rules for components used in this file:', ...used.map(formatComponentDetail));
  }
  return lines.join('\n');
}

export function buildFileRequest(file, source) {
  return {
    model: GEMINI_MODEL,
    input: `${buildScopedRules(source)}\n\nFile ${file}:\n${source}`,
    questions: Object.fromEntries(categories.map((c) => [c.id, { type: 'noul', instructions: c.question }])),
  };
}

export function buildQuizRequest() {
  return {
    model: GEMINI_MODEL,
    input: `Acme DS usage rules:\n${FULL_RULES_JSON}`,
    questions: Object.fromEntries(comprehension.questions.map((q) => [q.id, { type: 'choice', instructions: q.question, criteria: q.options }])),
  };
}

/**
 * Normalise a raw Decisions API response to { [questionId]: { yes?: boolean, answer?: string, probability, confidence } }.
 * Supports the official `answers` map (`noul` / `choice`) as well as fallback array/legacy shapes.
 */
export function parseAnswers(raw, ids) {
  const src = raw?.answers ?? raw?.decisions ?? raw;
  const list = Array.isArray(src) ? src : Object.entries(src ?? {}).map(([id, v]) => ({ id, ...v }));
  const out = {};
  for (const a of list) {
    const id = a.id ?? a.questionId ?? a.question_id;
    if (!ids.includes(id)) continue;
    const choice = typeof a.choice === 'string' ? a.choice : (typeof a.answer === 'string' && !['yes', 'no'].includes(a.answer.toLowerCase()) ? a.answer : null);
    if (a.type === 'choice' || choice !== null) {
      const probability = a.probabilities?.[choice] ?? a.probability ?? null;
      out[id] = { answer: choice, probability, confidence: a.confidence ?? probability };
    } else {
      const p =
        typeof a.noul === 'number'
          ? a.noul
          : typeof a.probability === 'number'
            ? a.probability
            : typeof a.answer === 'boolean'
              ? (a.answer ? 1 : 0)
              : a.answer?.toLowerCase?.() === 'yes'
                ? 1
                : 0;
      out[id] = { yes: p >= 0.5, probability: p, confidence: a.confidence ?? Math.max(p, 1 - p) };
    }
  }
  const missing = ids.filter((id) => !(id in out));
  if (missing.length) throw new Error(`Decision 1 response has no answer for ${missing.join(', ')}. Raw: ${JSON.stringify(raw).slice(0, 400)}`);
  return out;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function callDecision(body) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set (see .env.example). Run with --replay, or --skip gemini.');
  for (let attempt = 0; attempt < 6; attempt++) {
    const t0 = Date.now();
    const res = await fetch(ENDPOINT(), {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const duration_ms = Date.now() - t0;
    const text = await res.text();
    if (res.status === 429 && attempt < 5) {
      const m = text.match(/retry in (\d+(?:\.\d+)?)s/i);
      const waitMs = Math.ceil((m ? Number(m[1]) : 5 * (attempt + 1)) * 1000) + 500;
      await sleep(waitMs);
      continue;
    }
    if (!res.ok) throw new Error(`Decision 1 HTTP ${res.status}: ${text.slice(0, 500)}`);
    const raw = JSON.parse(text);
    const usage = raw?.usage ?? raw?.usageMetadata ?? null;
    // Cost is recorded only if the API reports it; vendor price lists are not results.
    return { raw, meta: { model: raw?.model ?? GEMINI_MODEL, duration_ms, cost_usd: usage?.cost_usd ?? usage?.costUsd ?? null, usage } };
  }
}
