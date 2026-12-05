import type { ReactNode } from 'react';
import { tokenId, type Token } from '../data/tokens';
import { CopyCode } from './CopyButton';

interface Props {
  tokens: Token[];
  caption: string;
  /** Visual sample for a token (swatch, bar, box). */
  sample?: (t: Token) => ReactNode;
}

/** Token name, CSS variable, resolved value, alias chain and description. */
export function TokenTable({ tokens, caption, sample }: Props) {
  return (
    <div className="table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="table token-table">
        <caption className="visually-hidden">{caption}</caption>
        <colgroup>
          {sample ? <col className="token-table__col-sample" /> : null}
          <col className="token-table__col-token" />
          <col className="token-table__col-value" />
          <col />
        </colgroup>
        <thead>
          <tr>
            {sample ? (
              <th scope="col">
                <span className="visually-hidden">Sample</span>
              </th>
            ) : null}
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((t) => (
            <tr key={t.name} id={tokenId(t.name)} className="token-row">
              {sample ? <td className="token-table__sample">{sample(t)}</td> : null}
              <td>
                <div className="token-names">
                  <CopyCode text={t.name} kind="token name" />
                  <CopyCode text={`var(${t.cssVar})`} kind="CSS variable" />
                </div>
              </td>
              <td className="token-table__value">
                <code>{t.value}</code>
                {t.chain.length ? (
                  <span className="alias">
                    <span className="visually-hidden">alias of </span>
                    <span aria-hidden="true">→ </span>
                    {t.chain.join(' → ')}
                  </span>
                ) : null}
              </td>
              <td className="token-table__desc">{t.description ?? <span className="muted">—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Swatch({ color, size = 'md' }: { color: string; size?: 'md' | 'lg' }) {
  return <span className={`swatch swatch--${size}`} style={{ background: color }} aria-hidden="true" />;
}
