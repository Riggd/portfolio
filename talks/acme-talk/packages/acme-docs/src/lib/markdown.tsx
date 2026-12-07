// Tiny markdown renderer for CHANGELOG.md: headings, paragraphs, lists, code fences,
// inline code, links, bold and italics. No dependencies; no raw HTML passthrough.
import type { ReactNode } from 'react';
import { slugify } from './slug';

export type Block =
  | { type: 'heading'; level: number; text: string; id: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'code'; lang: string; code: string };

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  const used = new Map<string, number>();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i] ?? '')) body.push(lines[i++] ?? '');
      i++;
      blocks.push({ type: 'code', lang: fence[1] ?? '', code: body.join('\n') });
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h && h[1] && h[2] !== undefined) {
      const base = slugify(h[2]) || 'section';
      const n = used.get(base) ?? 0;
      used.set(base, n + 1);
      blocks.push({ type: 'heading', level: h[1].length, text: h[2].trim(), id: n ? `${base}-${n}` : base });
      i++;
      continue;
    }
    const li = /^\s*([-*+]|\d+\.)\s+(.*)$/.exec(line);
    if (li && li[1]) {
      const ordered = /\d/.test(li[1]);
      const items: string[] = [];
      while (i < lines.length) {
        const m = /^\s*([-*+]|\d+\.)\s+(.*)$/.exec(lines[i] ?? '');
        if (m && m[2] !== undefined) {
          items.push(m[2]);
          i++;
        } else if ((lines[i] ?? '').trim() && /^\s{2,}/.test(lines[i] ?? '') && items.length) {
          items[items.length - 1] += ' ' + (lines[i] ?? '').trim();
          i++;
        } else break;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }
    if (!line.trim()) {
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length) {
      const l = lines[i] ?? '';
      if (!l.trim() || /^(#{1,6}\s|```|\s*([-*+]|\d+\.)\s)/.test(l)) break;
      para.push(l.trim());
      i++;
    }
    blocks.push({ type: 'paragraph', text: para.join(' ') });
  }
  return blocks;
}

const INLINE = /(`[^`]+`)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|_([^_]+)_/g;

function safeUrl(url: string): string | undefined {
  return /^(https?:|mailto:|#|\/|\.)/i.test(url) ? url : undefined;
}

export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(INLINE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    if (m[1]) out.push(<code key={k++}>{m[1].slice(1, -1)}</code>);
    else if (m[2] !== undefined && m[3]) {
      const url = safeUrl(m[3]);
      const external = url ? /^https?:/i.test(url) : false;
      out.push(
        url ? (
          <a key={k++} href={url} {...(external ? { rel: 'noopener noreferrer' } : {})}>
            {renderInline(m[2])}
          </a>
        ) : (
          m[2]
        ),
      );
    } else if (m[4]) out.push(<strong key={k++}>{renderInline(m[4])}</strong>);
    else if (m[5] || m[6]) out.push(<em key={k++}>{m[5] ?? m[6]}</em>);
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Render parsed blocks. Headings keep their markdown level and get slug ids for the TOC. */
export function Markdown({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'heading': {
            const Tag = `h${Math.min(b.level, 6)}` as 'h2';
            return (
              <Tag key={i} id={b.id} tabIndex={-1}>
                {renderInline(b.text)}
              </Tag>
            );
          }
          case 'paragraph':
            return <p key={i}>{renderInline(b.text)}</p>;
          case 'list': {
            const L = b.ordered ? 'ol' : 'ul';
            return (
              <L key={i}>
                {b.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </L>
            );
          }
          case 'code':
            return (
              <pre key={i} tabIndex={0}>
                <code>{b.code}</code>
              </pre>
            );
        }
      })}
    </div>
  );
}
