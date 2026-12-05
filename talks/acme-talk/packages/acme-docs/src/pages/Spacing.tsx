import { Page, Section } from '../app/Page';
import { TokenTable } from '../app/TokenTable';
import { rules } from '../data/rules';
import { allTokens, groupDescription, tokensUnder, type Token } from '../data/tokens';

const toc = [
  { id: 'scale', title: 'Scale' },
  { id: 'usage', title: 'Usage' },
  { id: 'component', title: 'Component spacing' },
];

const px = (t: Token) => parseFloat(t.value) || 0;

function Bar({ t }: { t: Token }) {
  return (
    <span className="space-bar" aria-hidden="true">
      <span className="space-bar__fill" style={{ width: px(t) }} />
    </span>
  );
}

export function Spacing() {
  const scale = tokensUnder('space', 'primitive');
  const component = allTokens.filter((t) => t.tier === 'component' && t.type === 'dimension' && !/radius$/i.test(t.name));
  const rule = rules.tokens.rules.find((r) => r.id === 'token-spacing-scale');
  return (
    <Page
      path="/foundations/spacing"
      eyebrow="Foundations"
      title="Spacing"
      toc={toc}
      lead={<p>{groupDescription('space') ?? 'The spacing scale.'}</p>}
    >
      <Section id="scale" title="Scale">
        <TokenTable caption="Spacing scale" tokens={scale} sample={(t) => <Bar t={t} />} />
      </Section>
      <Section id="usage" title="Usage">
        {rule ? <div className="callout">{rule.rule}</div> : null}
        <ul className="bullets">
          <li>
            Space siblings with <code>Stack gap</code> rather than margins on children.
          </li>
          <li>
            Container padding comes from <code>Surface padding</code> (<code>space.4</code> to <code>space.6</code>).
          </li>
          <li>
            Values such as <code>13px</code> or <code>20px</code> are off-scale and are flagged as{' '}
            <code>off-scale-spacing</code>.
          </li>
        </ul>
      </Section>
      <Section id="component" title="Component spacing" lead={<p>Padding tokens that components use internally.</p>}>
        <TokenTable caption="Component spacing tokens" tokens={component} sample={(t) => <Bar t={t} />} />
      </Section>
    </Page>
  );
}
