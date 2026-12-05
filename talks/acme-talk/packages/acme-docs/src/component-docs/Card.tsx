import { Card, Stack, Surface } from '@acme/ds';
import type { ComponentDoc } from '../types';

export const doc: ComponentDoc = {
  name: 'Card',
  status: 'deprecated',
  replacement: 'Surface',
  summary:
    'Deprecated since 0.1.0 and removed in 1.0.0. Use Surface. Card is still exported so existing code compiles; it renders a Surface with an optional title.',
  usage: {
    when: ['Only in existing code that has not been migrated yet. Migrate it to Surface when you touch it.'],
    whenNot: ['Never in new code. Use Surface for grouped content.'],
  },
  examples: [
    {
      title: 'Legacy usage (do not copy)',
      description: 'Shown for recognition only. This is how Card appears in code that still needs migrating.',
      render: () => (
        <Card title="Team members">
          <span>8 people have access to this workspace.</span>
        </Card>
      ),
      code: `// Deprecated: do not use in new code.
import { Card } from '@acme/ds';

<Card title="Team members">
  <span>8 people have access to this workspace.</span>
</Card>`,
    },
    {
      title: 'Migration to Surface',
      description:
        'Replace Card with Surface (same default tone and padding) and move the title into the content, spaced with Stack instead of margins.',
      render: () => (
        <Surface>
          <Stack gap="space.2">
            <strong>Team members</strong>
            <span>8 people have access to this workspace.</span>
          </Stack>
        </Surface>
      ),
      code: `import { Stack, Surface } from '@acme/ds';

<Surface>
  <Stack gap="space.2">
    <strong>Team members</strong>
    <span>8 people have access to this workspace.</span>
  </Stack>
</Surface>`,
    },
  ],
  props: [
    { name: 'title', type: 'string', description: 'Optional heading. In Surface, render it as content instead.' },
    { name: 'children', type: 'ReactNode', required: true, description: 'Card content.' },
    {
      name: '...rest',
      type: "Omit<HTMLAttributes<HTMLDivElement>, 'title'>",
      description:
        'Native div attributes, forwarded to the underlying Surface. Card does not expose tone or padding; it always uses the Surface defaults (tone default, padding space.5).',
    },
  ],
  guidelines: [
    {
      do: 'Use Surface for grouped content.',
      dont: "Don't import or render Card in new code.",
    },
    {
      do: 'When migrating, put the former title inside the Surface and space it with Stack gap.',
      dont: "Don't recreate the Card title spacing with margins.",
    },
  ],
  tokens: [
    'surface.bg',
    'surface.border',
    'surface.radius',
    'surface.padding',
    'space.2',
    'font.weight.semibold',
  ],
  accessibility: [
    'Card renders a Surface <div>; its title is a <p>, not a heading, so it does not appear in the page outline.',
    'The migration keeps the same semantics (inline text, no heading). If the group is a page section, use a heading element for the title instead.',
  ],
};
