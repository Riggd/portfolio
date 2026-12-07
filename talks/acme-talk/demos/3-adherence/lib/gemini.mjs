// Checker 3: Gemini Decision 1, the one checker that isn't an agent. One request per file carries 7 yes/no
// questions (one per category, from acme.rules.json). Raw responses are cached; parsing happens at score time,
// so a parser fix never needs another API call.
//
// UNVERIFIED: the request and response shapes below were written without access to the official Decisions API
// reference (it was not reachable from the build environment). Before the first live run:
//   1. pnpm bench --only gemini --dry-run   (prints one request body, sends nothing)
//   2. Compare it with the Decisions API docs on ai.google.dev; fix buildRequest/parseAnswers if they differ.
// The endpoint can be overridden with GEMINI_DECISION_ENDPOINT without editing code.
import { categories, comprehension, rules, numbered } from './common.mjs';

export const GEMINI_MODEL = process.env.GEMINI_DECISION_MODEL || 'gemini-decision-1';
const ENDPOINT = () =>
  process.env.GEMINI_DECISION_ENDPOINT || `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:decide`;
const TIMEOUT_MS = Number(process.env.DEMO3_TIMEOUT_MS) || 120_000;

const RULES_TEXT = JSON.stringify({ principles: rules.principles, tokens: rules.tokens, components: rules.components, deprecated: rules.deprecated });

export function buildFileRequest(file, source) {
  return {
    input: [{ text: `Acme DS usage rules:\n${RULES_TEXT}\n\nFile ${file}:\n${numbered(source)}` }],
    questions: Object.fromEntries(categories.map((c) => [c.id, { type: 'yes_no', question: c.question }])),
  };
}

export function buildQuizRequest() {
  return {
    input: [{ text: `Acme DS usage rules:\n${RULES_TEXT}` }],
    questions: Object.fromEntries(comprehension.questions.map((q) => [q.id, { type: 'choice', question: q.question, options: q.options }])),
  };
}

/**
 * Normalise a raw response to { [questionId]: { yes?: boolean, answer?: string, probability, confidence } }.
 * Accepts answers as a map or an array, under `answers` or `decisions`. Throws with the raw shape if nothing matches.
 */
export function parseAnswers(raw, ids) {
  const src = raw?.answers ?? raw?.decisions ?? raw;
  const list = Array.isArray(src) ? src : Object.entries(src ?? {}).map(([id, v]) => ({ id, ...v }));
  const out = {};
  for (const a of list) {
    const id = a.id ?? a.questionId ?? a.question_id;
    if (!ids.includes(id)) continue;
    if (typeof a.answer === 'string' && !['yes', 'no'].includes(a.answer.toLowerCase())) {
      const probability = a.probability ?? a.probabilities?.[a.answer] ?? null;
      out[id] = { answer: a.answer, probability, confidence: a.confidence ?? probability };
    } else {
      const p = typeof a.probability === 'number' ? a.probability : typeof a.answer === 'boolean' ? (a.answer ? 1 : 0) : a.answer?.toLowerCase?.() === 'yes' ? 1 : 0;
      out[id] = { yes: p >= 0.5, probability: p, confidence: a.confidence ?? Math.max(p, 1 - p) };
    }
  }
  const missing = ids.filter((id) => !(id in out));
  if (missing.length) throw new Error(`Decision 1 response has no answer for ${missing.join(', ')}. Raw: ${JSON.stringify(raw).slice(0, 400)}`);
  return out;
}

export async function callDecision(body) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set (see .env.example). Run with --replay, or --skip gemini.');
  const t0 = Date.now();
  const res = await fetch(ENDPOINT(), {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const duration_ms = Date.now() - t0;
  const text = await res.text();
  if (!res.ok) throw new Error(`Decision 1 HTTP ${res.status}: ${text.slice(0, 500)}`);
  const raw = JSON.parse(text);
  // Cost is recorded only if the API reports it; vendor price lists are not results.
  return { raw, meta: { model: GEMINI_MODEL, duration_ms, cost_usd: raw?.usageMetadata?.costUsd ?? null, usage: raw?.usageMetadata ?? null } };
}
