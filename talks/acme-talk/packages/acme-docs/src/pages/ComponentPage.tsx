import { CopyCode } from '../app/CopyButton';
import { Example } from '../app/Example';
import { Page, Section } from '../app/Page';
import { Tag } from '../app/Tag';
import { Swatch } from '../app/TokenTable';
import { componentPath, findComponent } from '../data/registry';
import { deprecationFor } from '../data/rules';
import { tokenByName, tokenId, tokenPage } from '../data/tokens';
import { href } from '../lib/router';
import type { ComponentDoc } from '../types';

export function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const path = componentPath(doc);
  const deprecated = doc.status === 'deprecated';
  const dep = deprecationFor(doc.name);
  const replacement = doc.replacement ?? dep?.replacement;
  const replacementDoc = replacement ? findComponent(replacement) : undefined;
  const slug = doc.name.toLowerCase();

  const toc = [
    { id: 'usage', title: 'Usage' },
    doc.examples.length ? { id: 'examples', title: 'Examples' } : null,
    doc.props.length ? { id: 'props', title: 'Props' } : null,
    doc.guidelines.length ? { id: 'guidelines', title: 'Do and don’t' } : null,
    doc.tokens.length ? { id: 'tokens', title: 'Tokens' } : null,
    doc.accessibility.length ? { id: 'accessibility', title: 'Accessibility' } : null,
  ].filter((x): x is { id: string; title: string } => x !== null);

  return (
    <Page
      path={path}
      eyebrow="Components"
      title={doc.name}
      titleAside={deprecated ? <Tag tone="warning">Deprecated</Tag> : <Tag tone="success">Stable</Tag>}
      toc={toc}
      lead={
        <>
          {deprecated ? (
            <div className="callout callout--warning deprecation-banner" role="note">
              <strong>
                {doc.name} is deprecated{dep ? ` since ${dep.since}` : ''}
                {dep ? ` and will be removed in ${dep.removeIn}` : ''}.
              </strong>{' '}
              {replacement ? (
                <>
                  Use{' '}
                  {replacementDoc ? <a href={href(componentPath(replacementDoc))}>{replacement}</a> : <code>{replacement}</code>}{' '}
                  instead. See <a href={href('/deprecations')}>Deprecations</a> for migration steps.
                </>
              ) : null}
            </div>
          ) : null}
          <p>{doc.summary}</p>
          <p className="import-line">
            <CopyCode text={`import { ${doc.name} } from '@acme/ds';`} kind="import" />
          </p>
        </>
      }
    >
      <Section id="usage" title="Usage">
        <div className="usage-grid">
          <div className="usage-card usage-card--do">
            <h3>When to use</h3>
            <ul>
              {doc.usage.when.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
          <div className="usage-card usage-card--dont">
            <h3>When not to use</h3>
            <ul>
              {doc.usage.whenNot.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {doc.examples.length ? (
        <Section
          id="examples"
          title="Examples"
          lead={<p className="muted small">Previews render on Acme’s light surface in both docs themes: Acme tokens are light-only.</p>}
        >
          {doc.examples.map((ex) => (
            <Example key={ex.title} example={ex} idPrefix={`${slug}-example`} />
          ))}
        </Section>
      ) : null}

      {doc.props.length ? (
        <Section id="props" title="Props">
          <div className="table-wrap" role="region" aria-label={`${doc.name} props`} tabIndex={0}>
            <table className="table props-table">
              <caption className="visually-hidden">{doc.name} props</caption>
              <thead>
                <tr>
                  <th scope="col">Prop</th>
                  <th scope="col">Type</th>
                  <th scope="col">Default</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {doc.props.map((p) => (
                  <tr key={p.name}>
                    <th scope="row">
                      <code className="prop-name">{p.name}</code>
                      {p.required ? <span className="required">required</span> : null}
                    </th>
                    <td>
                      <code className="prop-type">{p.type}</code>
                    </td>
                    <td>{p.default ? <code>{p.default}</code> : <span className="muted">—</span>}</td>
                    <td>{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {doc.guidelines.length ? (
        <Section id="guidelines" title="Do and don’t">
          <div className="dodont-list">
            {doc.guidelines.map((g, i) => (
              <div key={i} className="dodont">
                <div className="dodont__card dodont__card--do">
                  <p className="dodont__label">
                    <span aria-hidden="true">✓</span> Do
                  </p>
                  <p>{g.do}</p>
                </div>
                <div className="dodont__card dodont__card--dont">
                  <p className="dodont__label">
                    <span aria-hidden="true">✕</span> Don’t
                  </p>
                  <p>{g.dont}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {doc.tokens.length ? (
        <Section id="tokens" title="Tokens" lead={<p>Tokens this component consumes. Select one to see it in Foundations.</p>}>
          <ul className="token-chips">
            {doc.tokens.map((name) => {
              const t = tokenByName.get(name);
              return (
                <li key={name} className="token-chip">
                  {t?.type === 'color' ? <Swatch color={t.value} /> : null}
                  {t ? (
                    <a href={href(tokenPage(t), tokenId(t.name))}>
                      <code>{name}</code>
                    </a>
                  ) : (
                    <code>{name}</code>
                  )}
                  {t ? <span className="token-chip__value">{t.value}</span> : null}
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}

      {doc.accessibility.length ? (
        <Section id="accessibility" title="Accessibility">
          <ul className="bullets">
            {doc.accessibility.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </Section>
      ) : null}
    </Page>
  );
}
