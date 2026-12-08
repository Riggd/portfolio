// Scores checker output against corpus/answers.json, following corpus/ERRORS.md "Scoring".
import { answers, CATEGORY_IDS, comprehension, p50 } from './common.mjs';

const r3 = (x) => (x == null || Number.isNaN(x) ? null : Math.round(x * 1000) / 1000);

/** perFile: { [file]: { violations: [{category}], meta } } for one run of one checker. */
export function scoreRun(perFile) {
  const flags = Object.fromEntries(answers.files.map((a) => [a.file, new Set((perFile[a.file]?.violations ?? []).map((v) => v.category))]));
  const byCategory = {};
  for (const c of CATEGORY_IDS) {
    const truth = answers.files.filter((a) => a.category === c);
    const flagged = answers.files.filter((a) => flags[a.file].has(c));
    const tp = truth.filter((a) => flags[a.file].has(c)).length;
    const recall = truth.length ? tp / truth.length : null;
    const precision = flagged.length ? tp / flagged.length : null;
    const f1 = recall != null && precision != null && recall + precision > 0 ? (2 * recall * precision) / (recall + precision) : recall === 0 ? 0 : null;
    byCategory[c] = { seeded: truth.length, tp, flags: flagged.length, recall: r3(recall), precision: r3(precision), f1: r3(f1),
      missed: truth.filter((a) => !flags[a.file].has(c)).map((a) => a.file), false_flags: flagged.filter((a) => a.category !== c).map((a) => a.file) };
  }
  const clean = answers.files.filter((a) => !a.seeded);
  const seeded = answers.files.filter((a) => a.seeded);
  const subtle = seeded.filter((a) => a.subtle);
  const caught = (list) => list.filter((a) => flags[a.file].has(a.category)).length;
  const metas = Object.values(perFile).map((r) => r.meta ?? {});
  const costs = metas.map((m) => m.cost_usd).filter((x) => typeof x === 'number');
  const inputTokens = metas.map((m) => m.usage?.total_input_tokens).filter((x) => typeof x === 'number');
  return {
    byCategory,
    overall: {
      recall: r3(caught(seeded) / seeded.length),
      recall_subtle: r3(caught(subtle) / subtle.length),
      recall_obvious: r3(caught(seeded.filter((a) => !a.subtle)) / (seeded.length - subtle.length)),
      false_positive_rate: r3(clean.filter((a) => flags[a.file].size > 0).length / clean.length),
      false_positive_files: clean.filter((a) => flags[a.file].size > 0).map((a) => a.file),
    },
    latency_ms_p50: r3(p50(metas.map((m) => m.duration_ms))),
    cost_usd_total: costs.length === metas.length && costs.length ? r3(costs.reduce((a, b) => a + b, 0)) : null,
    input_tokens_total: inputTokens.length === metas.length && inputTokens.length ? inputTokens.reduce((a, b) => a + b, 0) : null,
    files: Object.keys(perFile).length,
  };
}

export function scoreQuiz(answersById) {
  const qs = comprehension.questions;
  const correct = qs.filter((q) => answersById?.[q.id]?.answer === q.answer);
  return { correct: correct.length, total: qs.length, accuracy: r3(correct.length / qs.length), wrong: qs.filter((q) => !correct.includes(q)).map((q) => q.id) };
}

/** Mean and range across runs for a numeric getter. */
export function spread(runs, get) {
  const v = runs.map(get).filter((x) => typeof x === 'number');
  if (!v.length) return null;
  return { mean: r3(v.reduce((a, b) => a + b, 0) / v.length), min: r3(Math.min(...v)), max: r3(Math.max(...v)), n: v.length };
}

/** Decision 1 calibration: every (file, category) yes/no answer, bucketed by confidence. */
export function calibration(parsedRuns) {
  const bins = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0001];
  const rows = bins.slice(0, -1).map((lo, i) => ({ range: `${lo.toFixed(1)}–${Math.min(bins[i + 1], 1).toFixed(1)}`, n: 0, correct: 0 }));
  for (const run of parsedRuns)
    for (const a of answers.files)
      for (const c of CATEGORY_IDS) {
        const ans = run[a.file]?.[c];
        if (!ans || typeof ans.confidence !== 'number') continue;
        const truth = a.category === c;
        const i = Math.max(0, bins.findIndex((b, j) => ans.confidence >= b && ans.confidence < bins[j + 1]));
        rows[i].n++;
        if (ans.yes === truth) rows[i].correct++;
      }
  return rows.map((r) => ({ ...r, accuracy: r.n ? r3(r.correct / r.n) : null }));
}

/** Share of (file, category) verdicts that agree between two runs. */
export function agreement(a, b) {
  let same = 0;
  let n = 0;
  for (const f of answers.files) {
    const x = new Set((a[f.file]?.violations ?? []).map((v) => v.category));
    const y = new Set((b[f.file]?.violations ?? []).map((v) => v.category));
    for (const c of CATEGORY_IDS) (n++, x.has(c) === y.has(c) && same++);
  }
  return r3(same / n);
}
