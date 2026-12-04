import { Page, Section } from '../app/Page';
import { TokenTable } from '../app/TokenTable';
import { allTokens, tokensUnder, type Token } from '../data/tokens';

const toc = [
  { id: 'scale', title: 'Scale' },
  { id: 'component', title: 'Component radius' },
  { id: 'elevation', title: 'Elevation' },
];

const Box = ({ t }: { t: Token }) => <span className="radius-box" style={{ borderRadius: t.value }} aria-hidden="true" />;

export function Radius() {
  const scale = tokensUnder('radius', 'primitive');
  const component = allTokens.filter((t) => t.tier === 'component' && /radius$/i.test(t.name));
  return (
    <Page
      path="/foundations/radius"
      eyebrow="Foundations"
      title="Radius"
      toc={toc}
      lead={<p>Corner radius tokens. Components reference them through their own component tokens.</p>}
    >
      <Section id="scale" title="Scale">
        <TokenTable caption="Radius scale" tokens={scale} sample={(t) => <Box t={t} />} />
      </Section>
      <Section id="component" title="Component radius">
        <TokenTable caption="Component radius tokens" tokens={component} sample={(t) => <Box t={t} />} />
      </Section>
      <Section id="elevation" title="Elevation">
        <p>
          Acme has no elevation or shadow tokens yet. Separate layers with <code>color.border.default</code> and surface
          tones (<code>color.surface.subtle</code>, <code>color.surface.tinted</code>) instead of custom shadows.
        </p>
      </Section>
    </Page>
  );
}
