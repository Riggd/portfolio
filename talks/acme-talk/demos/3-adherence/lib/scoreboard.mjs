// Renders cache/results.json as one self-contained HTML page: categories as rows, checkers as columns,
// recall in each cell, latency and cost underneath.
import { categories, answers } from './common.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pct = (x) => (x == null ? '—' : `${Math.round(x * 100)}%`);
const range = (s) => (s && s.n > 1 && s.min !== s.max ? `<span class="range">${pct(s.min)}–${pct(s.max)}</span>` : '');
const heat = (x) => (x == null ? 'na' : x >= 0.9 ? 'h4' : x >= 0.67 ? 'h3' : x >= 0.34 ? 'h2' : x > 0 ? 'h1' : 'h0');
const ms = (x) => (x == null ? '—' : x >= 1000 ? `${(x / 1000).toFixed(1)} s` : `${x < 10 ? x.toFixed(1) : Math.round(x)} ms`);
const usd = (x) => (x == null ? '—' : x === 0 ? '$0' : `$${x.toFixed(2)}`);

export function renderScoreboard(results) {
  const order = ['lint', 'sonnet', 'gemini'].filter((k) => results.checkers[k]);
  const cols = order.map((k) => ({ k, ...results.checkers[k], ran: results.checkers[k].runs.length > 0 }));
  const seededBy = Object.fromEntries(categories.map((c) => [c.id, answers.files.filter((a) => a.category === c.id).length]));
  const runsNote = (c) => (c.ran ? `${c.runs.length} run${c.runs.length === 1 ? '' : 's'}` : 'not run');

  const cell = (c, s, extra = '') =>
    c.ran ? `<td class="${heat(s?.mean)}"><span class="big">${pct(s?.mean)}</span>${range(s)}${extra}</td>` : '<td class="na">not run</td>';

  const catRows = categories
    .map((cat) => `<tr><th scope="row">${esc(cat.name)}<span class="sub">${seededBy[cat.id]} seeded · linter: ${esc(cat.linterDetectable)}</span></th>${cols
      .map((c) => cell(c, c.recall.byCategory[cat.id].recall, c.ran ? `<span class="prec">precision ${pct(c.recall.byCategory[cat.id].precision?.mean)}</span>` : ''))
      .join('')}</tr>`)
    .join('\n');

  const plain = (label, get, fmt, cls = '') =>
    `<tr class="${cls}"><th scope="row">${label}</th>${cols.map((c) => (c.ran ? `<td>${fmt(get(c))}</td>` : '<td class="na">—</td>')).join('')}</tr>`;
  const sp = (s, f = pct) => (s == null ? '—' : `${f(s.mean)}${s.n > 1 && s.min !== s.max ? ` <span class="range">${f(s.min)}–${f(s.max)}</span>` : ''}`);

  const gem = results.checkers.gemini;
  const gemTokens = gem?.runs?.map((r) => r.input_tokens_total).filter((x) => typeof x === 'number') ?? [];
  const gemMeanTokens = gemTokens.length ? Math.round(gemTokens.reduce((a, b) => a + b, 0) / gemTokens.length) : null;
  const gemEstCost = gemMeanTokens != null ? (gemMeanTokens / 1_000_000) * 0.1 : null;
  const costNote =
    gemEstCost != null
      ? `<p class="note">* Estimated from ${gemMeanTokens.toLocaleString()} measured input tokens/run × $0.10/1M published paid-tier rate (0 output tokens; free tier is $0).</p>`
      : '';
  const calib = gem?.calibration
    ? `<section><h2>Decision 1: confidence vs. accuracy</h2><p class="note">Every (file, category) yes/no answer across ${gem.runs.length} run(s).</p>
      <table class="calib"><thead><tr><th>Confidence</th><th>Answers</th><th>Accuracy</th></tr></thead><tbody>${gem.calibration
        .map((r) => `<tr><td>${r.range}</td><td>${r.n}</td><td>${pct(r.accuracy)}</td></tr>`).join('')}</tbody></table></section>`
    : '';

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Demo 3 · Adherence bench scoreboard</title>
<style>
  :root { --fg:#111827; --muted:#4b5563; --line:#e5e7eb; --bg:#fff; --h0:#fde2e1; --h1:#fdecd3; --h2:#fef6c7; --h3:#dcf2e2; --h4:#bfe8cb; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--fg); background: var(--bg); }
  main { max-width: 1100px; margin: 0 auto; padding: 32px 24px 48px; }
  h1 { font-size: 28px; margin: 0 0 4px; } h2 { font-size: 18px; margin: 32px 0 8px; }
  .lede { color: var(--muted); margin: 0 0 24px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 12px 14px; border-bottom: 1px solid var(--line); text-align: center; vertical-align: middle; }
  thead th { font-size: 15px; } thead th .sub { font-weight: 400; }
  th[scope=row] { text-align: left; font-weight: 600; }
  .sub, .prec, .range { display: block; font-size: 12px; color: var(--muted); font-weight: 400; }
  .big { font-size: 24px; font-weight: 700; font-variant-numeric: tabular-nums; }
  td.h0 { background: var(--h0); } td.h1 { background: var(--h1); } td.h2 { background: var(--h2); } td.h3 { background: var(--h3); } td.h4 { background: var(--h4); }
  td.na { color: var(--muted); font-style: italic; }
  tr.sep th, tr.sep td { border-top: 2px solid var(--fg); }
  .note { color: var(--muted); font-size: 14px; }
  .calib { max-width: 420px; }
  footer { margin-top: 32px; color: var(--muted); font-size: 13px; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.9em; }
</style></head>
<body><main>
<h1>Adherence bench</h1>
<p class="lede">${results.corpus.files} files, ${results.corpus.seeded} with exactly one seeded error, ${results.corpus.files - results.corpus.seeded} clean. Each row is an error category grouping rules from Acme DS's previously written guidance (<code>acme.rules.json</code>) so all three checkers are scored apples-to-apples. Recall per category; precision underneath. Ranges show the spread across runs.</p>
<table>
<thead><tr><th scope="col" style="text-align:left">Category</th>${cols.map((c) => `<th scope="col">${esc(c.label)}<span class="sub">${esc(c.model ?? 'deterministic')} · ${runsNote(c)}</span></th>`).join('')}</tr></thead>
<tbody>
${catRows}
${plain('Overall recall', (c) => c.recall.overall, sp, 'sep')}
${plain('Recall, subtle cases', (c) => c.recall.subtle, sp)}
${plain('False positives (clean files flagged)', (c) => c.recall.false_positive_rate, sp)}
${plain('Comprehension quiz (20 questions)', (c) => c.quiz, (s) => (s == null ? 'n/a' : sp(s)))}
${plain('p50 latency per file', (c) => c.recall.latency_ms_p50, (s) => sp(s, ms))}
${plain('Total cost per run', (c) => c, (c) => (c.recall.cost_usd_total != null ? sp(c.recall.cost_usd_total, usd) : c.k === 'gemini' && gemEstCost != null ? `~$${gemEstCost.toFixed(3)}*` : 'not reported'))}
</tbody></table>
${costNote}
${calib}
<footer>
<p>Mode: ${esc(results.mode)} · generated ${esc(results.generated_at)}. Ground truth: <code>corpus/answers.json</code>. Latency and cost are measured from our own calls; cost is shown only where the tool reports it.</p>
${results.errors?.length ? `<p>Notes: ${results.errors.map(esc).join('<br>')}</p>` : ''}
</footer>
</main></body></html>
`;
}
