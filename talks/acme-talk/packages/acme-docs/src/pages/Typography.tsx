import type { CSSProperties } from 'react';
import { CopyCode } from '../app/CopyButton';
import { Page, Section } from '../app/Page';
import { tokenId, tokensUnder, type Token } from '../data/tokens';

const toc = [
  { id: 'families', title: 'Font families' },
  { id: 'sizes', title: 'Type scale' },
  { id: 'weights', title: 'Weights' },
  { id: 'line-heights', title: 'Line heights' },
];

const leaf = (t: Token) => t.path[t.path.length - 1] ?? t.name;

function Row({ t, sample, style }: { t: Token; sample: string; style: CSSProperties }) {
  return (
    <li id={tokenId(t.name)} className="type-row token-row">
      <div className="type-row__meta">
        <CopyCode text={t.name} kind="token name" />
        <CopyCode text={`var(${t.cssVar})`} kind="CSS variable" />
        <code className="type-row__value">{t.value}</code>
      </div>
      <p className="type-row__sample" style={style}>
        {sample}
      </p>
    </li>
  );
}

export function Typography() {
  const families = tokensUnder('font.family');
  const sizes = tokensUnder('font.size');
  const weights = tokensUnder('font.weight');
  const lineHeights = tokensUnder('font.lineHeight');
  return (
    <Page
      path="/foundations/typography"
      eyebrow="Foundations"
      title="Typography"
      toc={toc}
      lead={
        <p>
          Font families, sizes, weights and line heights. Samples use the token’s own CSS variable. Inter falls back to
          the system UI font where it is not installed.
        </p>
      }
    >
      <Section id="families" title="Font families">
        <ul className="type-list">
          {families.map((t) => (
            <Row
              key={t.name}
              t={t}
              style={{ fontFamily: `var(${t.cssVar})`, fontSize: 'var(--font-size-xl)' }}
              sample={leaf(t) === 'mono' ? 'const gap = tokens.space[3];' : 'Design systems, in context.'}
            />
          ))}
        </ul>
      </Section>
      <Section id="sizes" title="Type scale">
        <ul className="type-list">
          {[...sizes].reverse().map((t) => (
            <Row
              key={t.name}
              t={t}
              style={{ fontSize: `var(${t.cssVar})`, lineHeight: 'var(--font-line-height-tight)' }}
              sample="The quick brown fox jumps over the lazy dog"
            />
          ))}
        </ul>
      </Section>
      <Section id="weights" title="Weights">
        <ul className="type-list">
          {weights.map((t) => (
            <Row
              key={t.name}
              t={t}
              style={{ fontWeight: `var(${t.cssVar})`, fontSize: 'var(--font-size-lg)' }}
              sample={`${leaf(t).charAt(0).toUpperCase()}${leaf(t).slice(1)}: Save changes`}
            />
          ))}
        </ul>
      </Section>
      <Section id="line-heights" title="Line heights">
        <ul className="type-list">
          {lineHeights.map((t) => (
            <Row
              key={t.name}
              t={t}
              style={{ lineHeight: `var(${t.cssVar})`, maxWidth: '44ch' }}
              sample={`${leaf(t) === 'tight' ? 'Tight line height suits headings and short labels' : 'Normal line height suits body copy'}. Acme sets type with tokens so it stays consistent from component to component and screen to screen.`}
            />
          ))}
        </ul>
      </Section>
    </Page>
  );
}
