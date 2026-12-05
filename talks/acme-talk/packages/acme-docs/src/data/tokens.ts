// Token model for the Foundations pages and search. Built from the DTCG JSON, not hardcoded:
// flattens the three tiers, resolves {alias} references, and derives CSS variable names
// the same way Style Dictionary's css transform group does (kebab-cased path).
import primitiveJson from '@acme-src/tokens/primitive.json';
import semanticJson from '@acme-src/tokens/semantic.json';
import componentJson from '@acme-src/tokens/component.json';

export type Tier = 'primitive' | 'semantic' | 'component';

export interface Token {
  /** Dot path, e.g. "color.text.secondary". */
  name: string;
  path: string[];
  tier: Tier;
  /** DTCG $type (inherited from the nearest group when not set on the token). */
  type: string;
  /** Fully resolved value, e.g. "#6b7280". */
  value: string;
  /** Alias chain, nearest first, e.g. ["color.neutral.500"]. Empty for literal values. */
  chain: string[];
  cssVar: string;
  description?: string;
}

type Json = { [key: string]: unknown };
interface RawToken {
  path: string[];
  tier: Tier;
  type: string;
  raw: unknown;
  description?: string;
}

const groupDescriptions = new Map<string, string>();

function walk(node: Json, path: string[], inheritedType: string | undefined, tier: Tier, out: RawToken[]) {
  const type = typeof node.$type === 'string' ? node.$type : inheritedType;
  if (path.length && typeof node.$description === 'string') groupDescriptions.set(path.join('.'), node.$description);
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || !child || typeof child !== 'object' || Array.isArray(child)) continue;
    const c = child as Json;
    const p = [...path, key];
    if ('$value' in c) {
      out.push({
        path: p,
        tier,
        type: typeof c.$type === 'string' ? c.$type : (type ?? 'unknown'),
        raw: c.$value,
        description: typeof c.$description === 'string' ? c.$description : undefined,
      });
    } else {
      walk(c, p, type, tier, out);
    }
  }
}

const raw: RawToken[] = [];
walk(primitiveJson as Json, [], undefined, 'primitive', raw);
walk(semanticJson as Json, [], undefined, 'semantic', raw);
walk(componentJson as Json, [], undefined, 'component', raw);

const rawByName = new Map(raw.map((t) => [t.path.join('.'), t]));
const ALIAS = /^\{([^}]+)\}$/;

function literal(v: unknown): string {
  if (Array.isArray(v)) return v.map((x) => (/\s/.test(String(x)) ? `'${x}'` : String(x))).join(', ');
  const s = String(v);
  return /^#[0-9a-f]{3,8}$/i.test(s) ? s.toLowerCase() : s;
}

function resolve(name: string, seen: string[] = []): { value: string; chain: string[] } {
  const t = rawByName.get(name);
  if (!t || seen.includes(name)) return { value: `{${name}}`, chain: [] };
  const m = typeof t.raw === 'string' ? ALIAS.exec(t.raw) : null;
  if (!m || !m[1]) return { value: literal(t.raw), chain: [] };
  const next = resolve(m[1], [...seen, name]);
  return { value: next.value, chain: [m[1], ...next.chain] };
}

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export const allTokens: Token[] = raw.map((t) => {
  const name = t.path.join('.');
  const { value, chain } = resolve(name);
  return {
    name,
    path: t.path,
    tier: t.tier,
    type: t.type,
    value,
    chain,
    cssVar: `--${t.path.map(kebab).join('-')}`,
    description: t.description,
  };
});

export const tokenByName = new Map(allTokens.map((t) => [t.name, t]));

export function groupDescription(path: string): string | undefined {
  return groupDescriptions.get(path);
}

/** Tokens whose name starts with `prefix.` (or equals it). */
export function tokensUnder(prefix: string, tier?: Tier): Token[] {
  return allTokens.filter((t) => (t.name === prefix || t.name.startsWith(prefix + '.')) && (!tier || t.tier === tier));
}

/** Group tokens by the path segment at `depth` (0-based). Keeps source order. */
export function groupBy(tokens: Token[], depth: number): [string, Token[]][] {
  const groups = new Map<string, Token[]>();
  for (const t of tokens) {
    const key = t.path.slice(0, depth + 1).join('.');
    const list = groups.get(key) ?? [];
    list.push(t);
    groups.set(key, list);
  }
  return [...groups.entries()];
}

/** Stable DOM id for a token row, used by search and deep links. */
export const tokenId = (name: string) => 'token-' + name.replace(/\./g, '-');

/** Which Foundations page documents a token. */
export function tokenPage(t: Token): string {
  if (t.type === 'color') return '/foundations/color';
  const head = t.path[0];
  if (head === 'font') return '/foundations/typography';
  if (head === 'radius' || t.path[t.path.length - 1] === 'radius') return '/foundations/radius';
  return '/foundations/spacing';
}

// WCAG 2.x contrast.
function channel(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function luminance(hex: string): number | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m || !m[1]) return null;
  const n = parseInt(m[1], 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}
export function contrastRatio(fg: string, bg: string): number | null {
  const a = luminance(fg);
  const b = luminance(bg);
  if (a === null || b === null) return null;
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}
export type WcagLevel = 'AAA' | 'AA' | 'AA large' | 'Fail';
export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA large';
  return 'Fail';
}
