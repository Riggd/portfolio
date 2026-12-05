// Client-side search index: pages, components (name, summary, props) and tokens.
import { allNavItems } from './nav';
import { componentDocs, componentPath } from './registry';
import { allTokens, tokenId, tokenPage } from './tokens';

export type ResultKind = 'Page' | 'Component' | 'Prop' | 'Token';

export interface SearchEntry {
  id: string;
  kind: ResultKind;
  title: string;
  detail: string;
  path: string;
  section?: string;
  /** Lowercased text matched against the query. */
  haystack: string;
  /** Color swatch for color tokens. */
  swatch?: string;
  /** Small ranking boost (semantic tokens before component tokens). */
  boost?: number;
}

const entries: SearchEntry[] = [];

for (const item of allNavItems) {
  if (item.group === 'Components') continue;
  entries.push({
    id: 'page:' + item.path,
    kind: 'Page',
    title: item.title,
    detail: item.group,
    path: item.path,
    haystack: `${item.title} ${item.group} ${item.keywords ?? ''}`.toLowerCase(),
  });
}

for (const doc of componentDocs) {
  const path = componentPath(doc);
  entries.push({
    id: 'component:' + doc.name,
    kind: 'Component',
    title: doc.name,
    detail: doc.status === 'deprecated' ? `Deprecated. ${doc.summary}` : doc.summary,
    path,
    haystack: `${doc.name} ${doc.summary} ${doc.status} ${doc.props.map((p) => p.name).join(' ')}`.toLowerCase(),
  });
  for (const p of doc.props) {
    entries.push({
      id: `prop:${doc.name}.${p.name}`,
      kind: 'Prop',
      title: `${doc.name}.${p.name}`,
      detail: p.type,
      path,
      section: 'props',
      haystack: `${doc.name} ${p.name} ${p.type} ${p.description}`.toLowerCase(),
    });
  }
}

for (const t of allTokens) {
  entries.push({
    id: 'token:' + t.name,
    kind: 'Token',
    title: t.name,
    detail: `${t.cssVar}: ${t.value}`,
    path: tokenPage(t),
    section: tokenId(t.name),
    haystack: `${t.name} ${t.cssVar} ${t.value} ${t.tier} ${t.description ?? ''}`.toLowerCase(),
    swatch: t.type === 'color' ? t.value : undefined,
    boost: t.tier === 'semantic' ? 6 : t.tier === 'primitive' ? 3 : 0,
  });
}

const kindWeight: Record<ResultKind, number> = { Page: 40, Component: 30, Token: 10, Prop: 0 };

export function search(query: string, limit = 30): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of entries) {
    if (!terms.every((term) => e.haystack.includes(term))) continue;
    const title = e.title.toLowerCase();
    let score = kindWeight[e.kind] + (e.boost ?? 0);
    if (title === q) score += 100;
    else if (title.startsWith(q)) score += 60;
    else if (title.includes(q)) score += 30;
    score -= title.length / 100;
    scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.e);
}

/** Shown before the user types. */
export const suggestions: SearchEntry[] = entries.filter((e) => e.kind === 'Page' || e.kind === 'Component').slice(0, 8);
