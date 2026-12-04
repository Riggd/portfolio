import { useLayoutEffect, useRef } from 'react';
import { CodeBlock } from '../app/CodeBlock';
import { Page, Section } from '../app/Page';
import { Tag } from '../app/Tag';
import { ArrowRightIcon } from '../app/icons';
import { componentDocs, componentPath } from '../data/registry';
import { rules } from '../data/rules';
import { allTokens } from '../data/tokens';
import { href } from '../lib/router';
import type { ComponentDoc } from '../types';

const toc = [
  { id: 'get-started', title: 'Get started' },
  { id: 'components', title: 'Components' },
  { id: 'explore', title: 'Explore' },
];

const install = `// package.json (Acme is a workspace package in this repo)
"dependencies": { "@acme/ds": "workspace:*" }`;

const usage = `import '@acme/ds/foundations.css';
import { Button, Stack, Surface } from '@acme/ds';

export function SaveBar() {
  return (
    <Surface tone="subtle" padding="space.4">
      <Stack direction="row" gap="space.2">
        <Button variant="secondary">Cancel</Button>
        <Button variant="primary">Save</Button>
      </Stack>
    </Surface>
  );
}`;

const tokenUsage = `import { tokens } from '@acme/ds';

// CSS variables, never raw values:
<p style={{ color: tokens.color.text.secondary }}>Last saved 2 min ago</p>
// or in CSS: color: var(--color-text-secondary);`;

/** Non-interactive thumbnail of a component's first example, scaled down to fit its card. */
function MiniPreview({ doc }: { doc: ComponentDoc }) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const f = frame.current;
    const el = inner.current;
    if (!f || !el) return;
    f.setAttribute('inert', '');
    const fit = () => {
      const pad = 24;
      const s = Math.min(0.85, (f.clientWidth - pad) / el.offsetWidth, (f.clientHeight - pad) / el.offsetHeight);
      el.style.transform = `translate(-50%, -50%) scale(${Math.max(s, 0.3)})`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(f);
    return () => ro.disconnect();
  }, []);
  const example = doc.examples[0];
  return (
    <div className="mini-preview" ref={frame} aria-hidden="true">
      <div className="mini-preview__inner" ref={inner}>
        {example ? example.render() : null}
      </div>
    </div>
  );
}

export function Overview() {
  const counts = {
    components: componentDocs.filter((d) => d.status === 'stable').length,
    tokens: allTokens.length,
    categories: rules.categories.length,
  };
  return (
    <Page
      path="/"
      eyebrow="Getting started"
      title="Acme DS"
      toc={toc}
      lead={
        <>
          <p>
            Acme DS is a small React design system: {componentDocs.length} components, three tiers of DTCG design tokens,
            and machine-readable usage rules. It is a mock system built for a conference talk on where AI fits in the
            design system lifecycle, so everything here is real enough to audit, sync and lint.
          </p>
          <dl className="stats">
            <div>
              <dt>Stable components</dt>
              <dd>{counts.components}</dd>
            </div>
            <div>
              <dt>Design tokens</dt>
              <dd>{counts.tokens}</dd>
            </div>
            <div>
              <dt>Error categories</dt>
              <dd>{counts.categories}</dd>
            </div>
          </dl>
        </>
      }
    >
      <Section id="get-started" title="Get started">
        <ol className="steps">
          <li>
            <h3>Add the package</h3>
            <CodeBlock language="json" code={install} />
          </li>
          <li>
            <h3>Import the foundations once, then compose components</h3>
            <p>
              <code>foundations.css</code> defines every token as a CSS variable and styles the components. Import it once at
              your app root.
            </p>
            <CodeBlock language="tsx" code={usage} />
          </li>
          <li>
            <h3>Style custom UI with tokens</h3>
            <p>
              When you need custom styles, use tokens by meaning. See <a href={href('/principles')}>Principles</a> for the
              rules.
            </p>
            <CodeBlock language="tsx" code={tokenUsage} />
          </li>
        </ol>
      </Section>

      <Section
        id="components"
        title="Components"
        lead={<p>Live previews render on Acme’s light surface: Acme tokens ship a light theme only.</p>}
      >
        <ul className="component-grid">
          {componentDocs.map((doc) => (
            <li key={doc.name} className="component-card">
              <MiniPreview doc={doc} />
              <div className="component-card__body">
                <h3>
                  <a href={href(componentPath(doc))} className="stretched-link">
                    {doc.name}
                  </a>
                  {doc.status === 'deprecated' ? <Tag tone="warning">Deprecated</Tag> : null}
                </h3>
                <p>{doc.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="explore" title="Explore">
        <ul className="link-cards">
          {[
            { path: '/principles', title: 'Principles', text: 'The five principles and the token rules every screen follows.' },
            { path: '/foundations/color', title: 'Color', text: 'Palette, semantic roles and contrast ratios.' },
            { path: '/foundations/spacing', title: 'Spacing', text: 'The 4 to 48 px scale. Anything else is off-scale.' },
            { path: '/foundations/typography', title: 'Typography', text: 'Font families, sizes, weights and line heights.' },
            { path: '/changelog', title: 'Changelog', text: 'What changed in each release.' },
            { path: '/deprecations', title: 'Deprecations', text: 'Deprecated components and how to migrate.' },
          ].map((l) => (
            <li key={l.path}>
              <a href={href(l.path)} className="link-card">
                <span className="link-card__title">
                  {l.title} <ArrowRightIcon />
                </span>
                <span className="link-card__text">{l.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  );
}
