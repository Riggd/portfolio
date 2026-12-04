// Shared paths and data for Demo 3. Categories come only from packages/acme/acme.rules.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEMO_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ACME_DIR = path.resolve(DEMO_DIR, '../../packages/acme');
export const CORPUS_DIR = path.join(DEMO_DIR, 'corpus');
export const FILES_DIR = path.join(CORPUS_DIR, 'files');
export const CACHE_DIR = path.join(DEMO_DIR, 'cache');

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const writeJson = (p, o) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
};

export const RULES_PATH = path.join(ACME_DIR, 'acme.rules.json');
export const rules = readJson(RULES_PATH);
export const categories = rules.categories;
export const CATEGORY_IDS = categories.map((c) => c.id);

export const answers = readJson(path.join(CORPUS_DIR, 'answers.json'));
export const comprehension = readJson(path.join(CORPUS_DIR, 'comprehension.json'));

export const corpusFiles = () =>
  answers.files.map((a) => ({ file: a.file, source: fs.readFileSync(path.join(FILES_DIR, a.file), 'utf8') }));

/** Code with 1-based line numbers, so model checkers can point at lines. */
export const numbered = (src) =>
  src.split('\n').map((l, i) => `${String(i + 1).padStart(3, ' ')}| ${l}`).join('\n');

export const p50 = (xs) => {
  const v = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

/** Run async fn over items with at most `n` in flight. Keeps input order. */
export async function pool(items, n, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}
