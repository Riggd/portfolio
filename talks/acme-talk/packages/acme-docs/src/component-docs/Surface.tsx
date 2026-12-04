import { Badge, Button, Stack, Surface } from '@acme/ds';
import type { ComponentDoc } from '../types';

export const doc: ComponentDoc = {
  name: 'Surface',
  status: 'stable',
  summary:
    'Container for grouped content, with a token background, border and radius. Replaces the deprecated Card.',
  usage: {
    when: [
      'Grouping related content into a panel, section or tile.',
      'Anywhere you would have used Card: Surface is its replacement.',
      'subtle or tinted tone to set a group apart from the page background.',
    ],
    whenNot: [
      'Status, error or success messages: use Alert, not a Surface with custom colors.',
      'Spacing between siblings: use Stack gap.',
      'Removable or selectable items: use Chip.',
    ],
  },
  examples: [
    {
      title: 'Tones',
      description: 'On subtle and tinted, text uses color.text.primary.',
      render: () => (
        <Stack gap="space.3">
          <Surface tone="default">Default surface</Surface>
          <Surface tone="subtle">Subtle surface</Surface>
          <Surface tone="tinted">Tinted surface</Surface>
        </Stack>
      ),
      code: `<Stack gap="space.3">
  <Surface tone="default">Default surface</Surface>
  <Surface tone="subtle">Subtle surface</Surface>
  <Surface tone="tinted">Tinted surface</Surface>
</Stack>`,
    },
    {
      title: 'Padding',
      description: 'Padding takes a spacing token: space.4, space.5 (default) or space.6.',
      render: () => (
        <Stack gap="space.3">
          <Surface padding="space.4">space.4</Surface>
          <Surface padding="space.5">space.5</Surface>
          <Surface padding="space.6">space.6</Surface>
        </Stack>
      ),
      code: `<Stack gap="space.3">
  <Surface padding="space.4">space.4</Surface>
  <Surface padding="space.5">space.5</Surface>
  <Surface padding="space.6">space.6</Surface>
</Stack>`,
    },
    {
      title: 'Content panel',
      description: 'Secondary text is fine here because the surface is default.',
      render: () => (
        <Surface tone="default">
          <Stack gap="space.3" align="start">
            <Stack direction="row" gap="space.2" align="center">
              <strong>Q3 roadmap</strong>
              <Badge label="Draft" />
            </Stack>
            <span style={{ color: 'var(--color-text-secondary)' }}>Last edited by Priya, 2 hours ago</span>
            <Button variant="secondary" size="sm">
              Open
            </Button>
          </Stack>
        </Surface>
      ),
      code: `<Surface tone="default">
  <Stack gap="space.3" align="start">
    <Stack direction="row" gap="space.2" align="center">
      <strong>Q3 roadmap</strong>
      <Badge label="Draft" />
    </Stack>
    <span style={{ color: 'var(--color-text-secondary)' }}>Last edited by Priya, 2 hours ago</span>
    <Button variant="secondary" size="sm">
      Open
    </Button>
  </Stack>
</Surface>`,
    },
    {
      title: 'Text on a tinted surface',
      description: 'On tinted (and subtle) surfaces, all text uses color.text.primary, never color.text.secondary.',
      render: () => (
        <Surface tone="tinted" padding="space.4">
          <Stack gap="space.1">
            <strong>Plan usage</strong>
            <span style={{ color: 'var(--color-text-primary)' }}>7 of 10 seats used</span>
          </Stack>
        </Surface>
      ),
      code: `<Surface tone="tinted" padding="space.4">
  <Stack gap="space.1">
    <strong>Plan usage</strong>
    <span style={{ color: 'var(--color-text-primary)' }}>7 of 10 seats used</span>
  </Stack>
</Surface>`,
    },
    {
      title: 'Grouped settings sections',
      description: 'Stack spaces the Surfaces; each Surface pads its own content.',
      render: () => (
        <Stack gap="space.4">
          <Surface tone="default" padding="space.6">
            <Stack gap="space.2">
              <strong>Profile</strong>
              <span style={{ color: 'var(--color-text-secondary)' }}>Name, photo and contact details.</span>
            </Stack>
          </Surface>
          <Surface tone="subtle" padding="space.6">
            <Stack gap="space.2">
              <strong>Notifications</strong>
              <span>Choose which emails you get.</span>
            </Stack>
          </Surface>
        </Stack>
      ),
      code: `<Stack gap="space.4">
  <Surface tone="default" padding="space.6">
    <Stack gap="space.2">
      <strong>Profile</strong>
      <span style={{ color: 'var(--color-text-secondary)' }}>Name, photo and contact details.</span>
    </Stack>
  </Surface>
  <Surface tone="subtle" padding="space.6">
    <Stack gap="space.2">
      <strong>Notifications</strong>
      <span>Choose which emails you get.</span>
    </Stack>
  </Surface>
</Stack>`,
    },
  ],
  props: [
    {
      name: 'tone',
      type: "'default' | 'subtle' | 'tinted'",
      default: "'default'",
      description: 'Background tone. Use color.text.primary for text on subtle or tinted.',
    },
    {
      name: 'padding',
      type: "'space.4' | 'space.5' | 'space.6'",
      default: "'space.5'",
      description: 'Inner padding, as a spacing token.',
    },
    { name: 'children', type: 'ReactNode', required: true, description: 'Grouped content.' },
    {
      name: '...rest',
      type: 'HTMLAttributes<HTMLDivElement>',
      description: 'Native div attributes such as id, className, role and aria-*, forwarded to the root element.',
    },
  ],
  guidelines: [
    {
      do: 'Use Surface for grouped content.',
      dont: "Don't use the deprecated Card in new code.",
    },
    {
      do: 'Use color.text.primary for text inside tone="subtle" or tone="tinted".',
      dont: "Don't use color.text.secondary on subtle or tinted surfaces; it fails contrast there.",
    },
    {
      do: 'Use Alert for status, success, warning and error messages.',
      dont: "Don't build alert-like boxes from Surface plus custom colors; use Alert.",
    },
    {
      do: 'Set inner spacing with the padding prop and space children with Stack.',
      dont: "Don't override padding with raw or off-scale values.",
    },
  ],
  tokens: [
    'surface.bg',
    'surface.border',
    'surface.radius',
    'surface.padding',
    'surface.subtle.bg',
    'surface.tinted.bg',
    'space.4',
    'space.5',
    'space.6',
  ],
  accessibility: [
    'Surface renders a plain <div> with no role. Add a heading inside it, or role="region" with aria-labelledby, when it marks a meaningful section.',
    'color.text.secondary is only for text on the default tone. It fails 4.5:1 contrast on tinted; use color.text.primary on subtle and tinted.',
    'Tone is decorative. Don\'t use it to communicate status; use Alert or text.',
  ],
};
