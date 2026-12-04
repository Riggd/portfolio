import { CodeBlock } from '../app/CodeBlock';
import { Page, Section } from '../app/Page';
import { Tag } from '../app/Tag';
import { componentPath, findComponent } from '../data/registry';
import { rules } from '../data/rules';
import { href } from '../lib/router';

const toc = [
  { id: 'deprecated', title: 'Deprecated components' },
  { id: 'migration', title: 'Migration' },
  { id: 'policy', title: 'Policy' },
];

function ComponentLink({ name }: { name: string }) {
  const doc = findComponent(name);
  return doc ? (
    <a href={href(componentPath(doc))}>
      <code>{name}</code>
    </a>
  ) : (
    <code>{name}</code>
  );
}

export function Deprecations() {
  return (
    <Page
      path="/deprecations"
      eyebrow="Resources"
      title="Deprecations"
      toc={toc}
      lead={<p>Components on their way out, what replaces them and when they are removed. Read from <code>acme.rules.json</code>.</p>}
    >
      <Section id="deprecated" title="Deprecated components">
        <div className="table-wrap" role="region" aria-label="Deprecated components" tabIndex={0}>
          <table className="table">
            <caption className="visually-hidden">Deprecated components</caption>
            <thead>
              <tr>
                <th scope="col">Component</th>
                <th scope="col">Replacement</th>
                <th scope="col">Deprecated in</th>
                <th scope="col">Removed in</th>
                <th scope="col">Guidance</th>
              </tr>
            </thead>
            <tbody>
              {rules.deprecated.map((d) => {
                const guidance = rules.components[d.name]?.guidance;
                return (
                  <tr key={d.name}>
                    <th scope="row">
                      <ComponentLink name={d.name} /> <Tag tone="warning">Deprecated</Tag>
                    </th>
                    <td>
                      <ComponentLink name={d.replacement} />
                    </td>
                    <td>{d.since}</td>
                    <td>{d.removeIn}</td>
                    <td>{typeof guidance === 'string' ? guidance : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
      <Section id="migration" title="Migration">
        {rules.deprecated.map((d) => (
          <div key={d.name} className="migration">
            <h3>
              {d.name} to {d.replacement}
            </h3>
            {d.name === 'Card' && d.replacement === 'Surface' ? (
              <>
                <p>
                  <code>Surface</code> has no <code>title</code> prop. Move the title into the content and choose a tone and
                  padding explicitly.
                </p>
                <div className="migration__grid">
                  <CodeBlock language="tsx · before" code={`import { Card } from '@acme/ds';\n\n<Card title="Billing">\n  <p>Next invoice on May 1.</p>\n</Card>`} />
                  <CodeBlock
                    language="tsx · after"
                    code={`import { Stack, Surface } from '@acme/ds';\n\n<Surface tone="default" padding="space.5">\n  <Stack gap="space.2">\n    <strong>Billing</strong>\n    <p>Next invoice on May 1.</p>\n  </Stack>\n</Surface>`}
                  />
                </div>
              </>
            ) : (
              <p>
                Replace <code>{d.name}</code> with <code>{d.replacement}</code>.
              </p>
            )}
          </div>
        ))}
      </Section>
      <Section id="policy" title="Policy">
        <ul className="bullets">
          <li>A deprecated component stays exported until its removal version, so existing code keeps compiling.</li>
          <li>Using a deprecated component in new code is flagged as the <code>deprecated-component</code> error category.</li>
          <li>Deprecations and removals are recorded in the <a href={href('/changelog')}>changelog</a>.</li>
        </ul>
      </Section>
    </Page>
  );
}
