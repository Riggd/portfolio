import { CopyButton } from '../app/CopyButton';
import { Page, Section } from '../app/Page';
import { Tag } from '../app/Tag';
import { Swatch, TokenTable } from '../app/TokenTable';
import { rules } from '../data/rules';
import {
  allTokens,
  contrastRatio,
  groupBy,
  groupDescription,
  tokenId,
  tokensUnder,
  wcagLevel,
  type Token,
} from '../data/tokens';

const toc = [
  { id: 'primitive', title: 'Primitive palette' },
  { id: 'semantic', title: 'Semantic colors' },
  { id: 'contrast', title: 'Contrast' },
  { id: 'component', title: 'Component colors' },
];

const levelTone = { AAA: 'success', AA: 'success', 'AA large': 'warning', Fail: 'danger' } as const;
const label = (path: string) => path.split('.').slice(-1)[0] ?? path;
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Ratio({ fg, bg }: { fg: Token; bg: Token }) {
  const r = contrastRatio(fg.value, bg.value);
  if (r === null) return <span className="muted">n/a</span>;
  const level = wcagLevel(r);
  return (
    <span className="ratio">
      <span className="ratio__sample" style={{ color: fg.value, background: bg.value }} aria-hidden="true">
        Aa
      </span>
      <span className="ratio__meta">
        <span className="ratio__num">{r.toFixed(2)}:1</span>
        <Tag tone={levelTone[level]}>{level}</Tag>
      </span>
    </span>
  );
}

export function Color() {
  const primitive = allTokens.filter((t) => t.tier === 'primitive' && t.type === 'color');
  const semantic = allTokens.filter((t) => t.tier === 'semantic' && t.type === 'color');
  const component = allTokens.filter((t) => t.tier === 'component' && t.type === 'color');

  const textTokens = tokensUnder('color.text', 'semantic');
  const surfaces = tokensUnder('color.surface', 'semantic');
  // fg/bg pairs that live in the same semantic group (feedback, danger, action, brand).
  const parents = new Map<string, Token[]>();
  for (const t of semantic) {
    const parent = t.path.slice(0, -1).join('.');
    parents.set(parent, [...(parents.get(parent) ?? []), t]);
  }
  const pairs = [...parents.values()]
    .map((list) => ({ fg: list.find((t) => label(t.name) === 'fg'), bg: list.find((t) => label(t.name) === 'bg') }))
    .filter((p): p is { fg: Token; bg: Token } => !!p.fg && !!p.bg);
  const textRule = rules.tokens.rules.find((r) => r.id === 'token-text-secondary-surface');

  return (
    <Page
      path="/foundations/color"
      eyebrow="Foundations"
      title="Color"
      toc={toc}
      lead={
        <p>
          Acme color comes in three tiers. Primitives are the raw palette and are never used directly in product code.
          Semantic tokens name a purpose (text, surface, action, feedback). Component tokens bind a component part to a
          semantic token. Every value on this page is read from the token JSON.
        </p>
      }
    >
      <Section
        id="primitive"
        title="Primitive palette"
        lead={<p>Raw values. Reference them only from semantic tokens.</p>}
      >
        {groupBy(primitive, 1).map(([group, list]) => (
          <div key={group} className="palette">
            <h3 className="palette__name">{title(label(group))}</h3>
            <ul className="palette__row">
              {list.map((t) => (
                <li key={t.name} id={tokenId(t.name)} className="palette__chip token-row">
                  <span className="palette__swatch" style={{ background: t.value }} aria-hidden="true" />
                  <span className="palette__meta">
                    <span className="palette__step">{label(t.name)}</span>
                    <code className="palette__hex">{t.value}</code>
                  </span>
                  <CopyButton text={`var(${t.cssVar})`} label={`Copy CSS variable var(${t.cssVar})`} className="palette__copy" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Section>

      <Section
        id="semantic"
        title="Semantic colors"
        lead={<p>Pick by meaning, not by look. A token that happens to be the right color is still wrong if its purpose differs.</p>}
      >
        {groupBy(semantic, 1).map(([group, list]) => (
          <div key={group} className="token-group">
            <h3 id={`group-${group.replace(/\./g, '-')}`}>
              {title(label(group))} <code className="muted-code">{group}.*</code>
            </h3>
            {groupDescription(group) ? <p className="token-group__desc">{groupDescription(group)}</p> : null}
            <TokenTable caption={`${group} tokens`} tokens={list} sample={(t) => <Swatch color={t.value} />} />
          </div>
        ))}
      </Section>

      <Section
        id="contrast"
        title="Contrast"
        lead={
          <p>
            WCAG 2.2 contrast ratios, computed from the resolved token values. Body text needs 4.5:1 (AA), large text 3:1.
            Disabled text is exempt.
          </p>
        }
      >
        {textRule ? (
          <div className="callout callout--warning">
            <strong>Rule:</strong> {textRule.rule}
          </div>
        ) : null}
        <h3>Text on surfaces</h3>
        <div className="table-wrap" role="region" aria-label="Text on surface contrast" tabIndex={0}>
          <table className="table contrast-table">
            <caption className="visually-hidden">Contrast of text tokens on surface tokens</caption>
            <thead>
              <tr>
                <th scope="col">Text token</th>
                {surfaces.map((s) => (
                  <th scope="col" key={s.name}>
                    <span className="contrast-table__surface">
                      <Swatch color={s.value} />
                      {label(s.name)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {textTokens.map((t) => (
                <tr key={t.name}>
                  <th scope="row">
                    <code>{t.name}</code>
                  </th>
                  {surfaces.map((s) => (
                    <td key={s.name}>
                      <Ratio fg={t} bg={s} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pairs.length ? (
          <>
            <h3>Foreground and background pairs</h3>
            <div className="table-wrap" role="region" aria-label="Paired token contrast" tabIndex={0}>
              <table className="table contrast-table">
                <caption className="visually-hidden">Contrast of paired fg and bg tokens</caption>
                <thead>
                  <tr>
                    <th scope="col">Foreground</th>
                    <th scope="col">Background</th>
                    <th scope="col">Contrast</th>
                  </tr>
                </thead>
                <tbody>
                  {pairs.map(({ fg, bg }) => (
                    <tr key={fg.name}>
                      <td>
                        <code>{fg.name}</code>
                      </td>
                      <td>
                        <code>{bg.name}</code>
                      </td>
                      <td>
                        <Ratio fg={fg} bg={bg} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </Section>

      <Section
        id="component"
        title="Component colors"
        lead={<p>Component tokens alias semantic tokens. Change a semantic token and every component using it follows.</p>}
      >
        {groupBy(component, 0).map(([group, list]) => (
          <div key={group} className="token-group">
            <h3>
              {title(group)} <code className="muted-code">{group}.*</code>
            </h3>
            <TokenTable caption={`${group} color tokens`} tokens={list} sample={(t) => <Swatch color={t.value} />} />
          </div>
        ))}
      </Section>
    </Page>
  );
}
